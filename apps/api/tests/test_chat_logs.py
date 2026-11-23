import base64
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch
from uuid import uuid4

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import httpx
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import rsa
from fastapi import Request, Response, HTTPException
from joserfc import jwe
from joserfc.jwk import RSAKey
from app.repositories import chat_logs as logs
from app.repositories.conversations import ConversationStore
from app.ai.chat_media import ChatResult
from app.api import teacher


class ChatLogTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
        cls.private = cls.key.private_bytes(serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8, serialization.NoEncryption())
        cls.public = cls.key.public_key().public_bytes(serialization.Encoding.PEM, serialization.PublicFormat.SubjectPublicKeyInfo)
        cls.info = {'type': 'service_account', 'private_key': cls.private.decode(), 'private_key_id': 'fake-key',
                    'client_email': 'writer@test.iam.gserviceaccount.com', 'token_uri': logs.TOKEN_URL}

    def writer(self):
        return logs.LogWriter('ai-sensei-log', self.public, 'key-2026-11', self.info)

    def event(self):
        return logs.make_event(teacher.Question(unit=1, message='私の名前は山田です。a@example.com 090-1234-5678。分数は？'),
                               ChatResult('説明', [], [], 'not_needed'), str(uuid4()), 1, '公開教材')

    def decode(self, value):
        return json.loads(jwe.decrypt_compact(value, RSAKey.import_key(self.private), algorithms=logs.ALGORITHMS).plaintext)

    def test_encryption_redaction_and_randomness(self):
        writer, event = self.writer(), self.event()
        first, second = writer.encrypt(event), writer.encrypt(event)
        self.assertNotEqual(first, second)
        data = self.decode(first)
        self.assertEqual(data['location']['stage'], 'reading')
        self.assertEqual(data['location']['grade_id'], 'grade6')
        self.assertIsNone(data['location']['section_id'])
        for secret in ('山田', 'a@example.com', '090-1234-5678'):
            self.assertNotIn(secret, data['question'])
            self.assertNotIn(secret.encode(), first)
        self.assertNotIn('owner', data)
        self.assertNotIn('conversation_id', data)
        self.assertNotIn('history', data)

    def test_tamper_and_wrong_key_rejected(self):
        encrypted = self.writer().encrypt(self.event()).decode()
        pieces = encrypted.split('.')
        tag = bytearray(base64.urlsafe_b64decode(pieces[-1] + '==')); tag[0] ^= 1
        pieces[-1] = base64.urlsafe_b64encode(tag).decode().rstrip('=')
        with self.assertRaises(Exception): self.decode('.'.join(pieces))
        with self.assertRaises(Exception):
            jwe.decrypt_compact(encrypted, RSAKey.generate_key(2048), algorithms=logs.ALGORITHMS)

    def test_config_rejects_private_key_and_untrusted_token_endpoint(self):
        with self.assertRaises(ValueError):
            logs.LogWriter('ai-sensei-log', self.private, 'key', self.info)
        with self.assertRaises(ValueError):
            logs.LogWriter('ai-sensei-log', self.public, 'key', {**self.info, 'token_uri': 'https://example.org/'})
        with patch.dict(os.environ, {'GCS_LOG_BUCKET_NAME': 'ai-sensei-log', 'LOG_PUBLIC_KEY_PATH': '', 'LOG_KEY_ID': 'key'}):
            logs.get_writer.cache_clear()
            with self.assertRaisesRegex(RuntimeError, 'Chat log configuration invalid'):
                logs.get_writer()
        logs.get_writer.cache_clear()

    def test_gcs_upload_only_ciphertext_create_only_and_token_cached(self):
        writer, event = self.writer(), self.event()
        ciphertext = writer.encrypt(event)
        requests = []
        def handler(req):
            requests.append(req)
            if str(req.url) == logs.TOKEN_URL:
                return httpx.Response(200, json={'access_token': 'fake-token', 'expires_in': 3600, 'token_type': 'Bearer'})
            self.assertEqual(req.url.host, 'storage.googleapis.com')
            self.assertEqual(req.url.params['ifGenerationMatch'], '0')
            self.assertEqual(req.url.params['name'], event['event_id'] + '.jwe')
            self.assertEqual(req.content, ciphertext)
            self.assertEqual(req.headers['authorization'], 'Bearer fake-token')
            return httpx.Response(200, json={'name': event['event_id'] + '.jwe'})
        with httpx.Client(transport=httpx.MockTransport(handler)) as client:
            self.assertEqual(writer.upload(client, event['event_id'], ciphertext), 'saved')
            self.assertEqual(writer.upload(client, event['event_id'], ciphertext), 'saved')
        self.assertEqual(sum(str(r.url) == logs.TOKEN_URL for r in requests), 1)
        self.assertTrue(all(r.method == 'POST' for r in requests))

    def test_bounded_retry_same_event_and_no_overwrite(self):
        writer, event = self.writer(), self.event()
        calls = []
        def handler(req):
            if str(req.url) == logs.TOKEN_URL:
                return httpx.Response(200, json={'access_token': 'fake-token', 'expires_in': 3600})
            calls.append(req)
            return httpx.Response(503 if len(calls) == 1 else 412)
        with httpx.Client(transport=httpx.MockTransport(handler)) as client:
            self.assertEqual(writer.upload(client, event['event_id'], writer.encrypt(event)), 'already_exists')
        self.assertEqual(len(calls), 2)
        self.assertEqual(calls[0].content, calls[1].content)
        self.assertEqual(calls[0].url, calls[1].url)

    def test_failure_never_logs_provider_details(self):
        with patch.object(logs, 'get_writer', side_effect=RuntimeError('secret-key and learner question')), self.assertLogs(logs.audit, level='ERROR') as recorded:
            self.assertEqual(logs.save_chat_event(None, None, '', 1, ''), 'failed')
        self.assertEqual(len(recorded.output), 1)
        self.assertNotIn('secret-key', recorded.output[0])
        self.assertNotIn('learner question', recorded.output[0])

    def test_auth_failure_is_not_retried_or_uploaded(self):
        calls = []
        def handler(req):
            calls.append(req)
            return httpx.Response(503, text='private upstream diagnostic')
        writer = self.writer()
        with httpx.Client(transport=httpx.MockTransport(handler)) as client:
            with self.assertRaisesRegex(RuntimeError, '^auth_failed$'):
                writer.upload(client, str(uuid4()), b'encrypted')
        self.assertEqual(len(calls), 1)

    def test_partial_configuration_rejected_and_unconfigured_disabled(self):
        with patch.dict(os.environ, {'GCS_LOG_BUCKET_NAME': '', 'LOG_PUBLIC_KEY_PATH': '', 'LOG_KEY_ID': ''}):
            logs.get_writer.cache_clear()
            self.assertIsNone(logs.get_writer())
        logs.get_writer.cache_clear()

    def test_denied_upload_does_not_read_or_retry(self):
        writer = self.writer()
        calls = []
        def handler(req):
            if str(req.url) == logs.TOKEN_URL:
                return httpx.Response(200, json={'access_token': 'fake-token', 'expires_in': 3600})
            calls.append(req)
            return httpx.Response(403, text='private denial detail')
        with httpx.Client(transport=httpx.MockTransport(handler)) as client:
            self.assertEqual(writer.upload(client, str(uuid4()), b'encrypted'), 'upload_denied')
        self.assertEqual(len(calls), 1)

    def test_only_committed_exchange_logged_no_user_ids(self):
        store, owner = ConversationStore(), str(uuid4())
        req = Request({'type': 'http', 'headers': [(b'cookie', f'teacher_session={owner}'.encode())]})
        teacher.calls.clear()
        with patch.object(teacher, 'store', store), patch.object(teacher, 'generate', return_value=ChatResult('回答')), patch.object(teacher, 'save_chat_event', return_value='failed') as save:
            response = teacher.chat(teacher.Question(unit=1, message='質問'), req, Response())
            self.assertEqual(response['answer'], '回答')
            self.assertNotIn('evaluation_id', response)
            args = save.call_args.args
            self.assertNotIn(owner, str(args))
            self.assertNotEqual(args[2], response['conversation_id'])
            self.assertEqual(args[3], 1)
            save.reset_mock()
            def reset(*args, **kwargs):
                store.reset(owner)
                return ChatResult('後着回答')
            with patch.object(teacher, 'generate', side_effect=reset):
                with self.assertRaises(HTTPException):
                    teacher.chat(teacher.Question(unit=1, message='質問', conversation_id=response['conversation_id']), req, Response())
            save.assert_not_called()

    @unittest.skipUnless(shutil.which('node'), 'Node.js required for cross-language decryption')
    def test_node_decryption_encrypted_private_key_and_no_overwrite(self):
        root = Path(__file__).resolve().parents[3]
        with tempfile.TemporaryDirectory() as folder:
            key_path, input_path, output_path = [Path(folder) / n for n in ('private.pem', 'log.jwe', 'out.json')]
            key_path.write_bytes(self.key.private_bytes(serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8,
                                                       serialization.BestAvailableEncryption(b'test-only-passphrase')))
            input_path.write_bytes(self.writer().encrypt(self.event()))
            args = ['node', str(root / 'scripts/decrypt-chat-log.mjs'), str(key_path), str(input_path), str(output_path)]
            env = {**os.environ, 'LOG_PRIVATE_KEY_PASSPHRASE': 'test-only-passphrase'}
            run = subprocess.run(args, env=env, capture_output=True, timeout=15)
            self.assertEqual(run.returncode, 0, run.stderr)
            self.assertEqual(run.stdout, b'')
            original = output_path.read_bytes()
            self.assertEqual(json.loads(original)['answer'], '説明')
            repeat = subprocess.run(args, env=env, capture_output=True, timeout=15)
            self.assertNotEqual(repeat.returncode, 0)
            self.assertEqual(output_path.read_bytes(), original)
            pieces = input_path.read_text().split('.')
            body = bytearray(base64.urlsafe_b64decode(pieces[3] + '===')); body[0] ^= 1
            pieces[3] = base64.urlsafe_b64encode(body).decode().rstrip('=')
            input_path.write_text('.'.join(pieces))
            args[-1] = str(Path(folder) / 'tampered-output.json')
            tampered = subprocess.run(args, env=env, capture_output=True, timeout=15)
            self.assertNotEqual(tampered.returncode, 0)
            self.assertFalse(Path(args[-1]).exists())
