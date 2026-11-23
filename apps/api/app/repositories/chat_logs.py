"""Encrypted evaluation events. No disk spool, user IDs, or plaintext diagnostics."""
import hashlib
import json
import logging
import os
import re
import ssl
from datetime import datetime, timezone
from functools import lru_cache
from pathlib import Path
from threading import Lock
from types import SimpleNamespace
from uuid import uuid4

import httpx
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import rsa
from google.oauth2 import service_account
from joserfc import jwe
from joserfc.jwk import RSAKey
from app.core.config import settings  # Loads the server-only .env first.

audit = logging.getLogger('ai_sensei.chat_logs')
audit.setLevel(logging.INFO)
audit.propagate = False
if not audit.handlers:
    audit.addHandler(logging.StreamHandler())
ALGORITHMS = ['RSA-OAEP-256', 'A256GCM']
TOKEN_URL = 'https://oauth2.googleapis.com/token'
MAX_EVENT_BYTES = 128 * 1024


def mask_text(value):
    # Best-effort local redaction, not a claim of irreversible anonymization.
    value = re.sub(r'[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}', '[メール削除]', value)
    value = re.sub(r'(?<!\d)(?:\+81[- ]?|0)\d{1,4}[- ]?\d{1,4}[- ]?\d{3,4}(?!\d)', '[電話番号削除]', value)
    value = re.sub(r'(?i)(?:bearer\s+\S+|sk-[A-Za-z0-9_-]{12,})', '[秘密情報削除]', value)
    value = re.sub(r'(?:私|わたし|僕|ぼく)の名前は[^\s、。\n]{1,40}', '[名前申告削除]', value)
    return value


def redact(value):
    if isinstance(value, str):
        return mask_text(value)
    if isinstance(value, list):
        return [redact(v) for v in value]
    if isinstance(value, dict):
        return {k: redact(v) for k, v in value.items()}
    return value


def make_event(body, result, evaluation_id, turn, instructions):
    """Explicit allowlist: never serialize Request, cookies, owner or Conversation."""
    scope = body.scope()
    policy = Path(__file__).parents[1] / 'ai/prompts/learning-dialogue.md'
    from app.ai.chat_media import CHAT_FORMAT_INSTRUCTIONS
    prompt_material = instructions + policy.read_text(encoding='utf-8') + CHAT_FORMAT_INSTRUCTIONS
    return {
        'schema_version': 1, 'event_id': str(uuid4()), 'evaluation_conversation_id': evaluation_id,
        'turn': turn, 'date_utc': datetime.now(timezone.utc).date().isoformat(),
        'location': {'grade_id': scope[0], 'subject_id': scope[1], 'topic': scope[2],
                     'course_version': scope[3], 'unit_id': scope[4], 'unit': body.unit,
                     'stage': body.stage, 'section_id': None},
        'question': body.message, 'answer': result.answer, 'diagrams': result.diagrams,
        'references': result.references, 'search_status': result.search_status,
        'model': settings.model, 'mode': settings.mode,
        'app_revision': os.getenv('RENDER_GIT_COMMIT', '')[:64] or None,
        'prompt_context_sha256': hashlib.sha256(prompt_material.encode()).hexdigest(),
        'redaction_version': 'local-patterns-v1',
        'practice_context': {'values': body.values, 'leveled': body.leveled}
            if body.topic == 'statistics' and body.stage == 'practice' and body.unit not in (6, 7) else None,
    }


class LogWriter:
    def __init__(self, bucket, public_pem, key_id, credentials_info):
        if not re.fullmatch(r'[a-z0-9][a-z0-9._-]{1,220}[a-z0-9]', bucket):
            raise ValueError('invalid bucket')
        if not re.fullmatch(r'[A-Za-z0-9_-]{1,80}', key_id):
            raise ValueError('invalid key id')
        public_key = serialization.load_pem_public_key(public_pem)
        if not isinstance(public_key, rsa.RSAPublicKey) or public_key.key_size < 2048:
            raise ValueError('RSA public key of at least 2048 bits required')
        if credentials_info.get('type') != 'service_account' or credentials_info.get('token_uri') != TOKEN_URL:
            raise ValueError('service account JSON required')
        self.credentials = service_account.Credentials.from_service_account_info(
            credentials_info, scopes=['https://www.googleapis.com/auth/devstorage.read_write'])
        self.public_key = RSAKey.import_key(public_pem)
        self.key_id = key_id
        self.bucket = bucket
        self.token_lock = Lock()

    def encrypt(self, event):
        data = json.dumps(redact(event), ensure_ascii=False, allow_nan=False, separators=(',', ':')).encode()
        if len(data) > MAX_EVENT_BYTES:
            raise ValueError('event too large')
        return jwe.encrypt_compact(
            {'alg': 'RSA-OAEP-256', 'enc': 'A256GCM', 'kid': self.key_id, 'cty': 'application/json'},
            data, self.public_key, algorithms=ALGORITHMS).encode('ascii')

    def upload(self, client, event_id, ciphertext):
        # This transport aborts on the first auth failure; Google cannot retry it indefinitely.
        def token_request(url, method='POST', body=None, headers=None, **kwargs):
            if url != TOKEN_URL:
                raise RuntimeError('auth_endpoint')
            response = client.request(method, url, content=body, headers=headers)
            if response.status_code != 200:
                raise RuntimeError('auth_failed')
            return SimpleNamespace(status=200, data=response.content, headers=response.headers)

        with self.token_lock:
            if not self.credentials.valid:
                self.credentials.refresh(token_request)
            token = self.credentials.token
        url = f'https://storage.googleapis.com/upload/storage/v1/b/{self.bucket}/o'
        params = {'uploadType': 'media', 'name': f'{event_id}.jwe', 'ifGenerationMatch': '0', 'fields': 'name,generation'}
        for attempt in range(2):
            try:
                response = client.post(url, params=params, content=ciphertext,
                                       headers={'Authorization': f'Bearer {token}', 'Content-Type': 'application/jose'})
            except httpx.TransportError:
                if attempt == 0:
                    continue
                return 'upload_failed'
            if response.status_code in (200, 201):
                return 'saved'
            if response.status_code == 412:
                # Existing ID after an ambiguous upload; no read permission/content verification.
                return 'already_exists'
            if response.status_code == 401:
                with self.token_lock:
                    self.credentials.token = None
                return 'upload_denied'
            if response.status_code == 429 or response.status_code >= 500:
                if attempt == 0:
                    continue
            return 'upload_denied' if response.status_code == 403 else 'upload_failed'

    def save(self, event):
        # Plaintext is never a request body to storage or a filesystem fallback.
        ciphertext = self.encrypt(event)
        tls = ssl.create_default_context()
        with httpx.Client(timeout=httpx.Timeout(2, connect=1), verify=tls, follow_redirects=False) as client:
            return self.upload(client, event['event_id'], ciphertext)


@lru_cache(maxsize=1)
def get_writer():
    values = [os.getenv(k, '').strip() for k in ('GCS_LOG_BUCKET_NAME', 'LOG_PUBLIC_KEY_PATH', 'LOG_KEY_ID')]
    if not any(values):
        return None
    try:
        if not all(values):
            raise ValueError('incomplete settings')
        credential_path = os.environ['GOOGLE_APPLICATION_CREDENTIALS']
        return LogWriter(values[0], Path(values[1]).read_bytes(), values[2],
                         json.loads(Path(credential_path).read_text(encoding='utf-8-sig')))
    except Exception:
        # Do not propagate filenames, secret JSON, key data or provider exception bodies.
        raise RuntimeError('Chat log configuration invalid: check the four logging settings and RSA public PEM/service-account JSON.') from None


def save_chat_event(body, result, evaluation_id, turn, instructions):
    try:
        writer = get_writer()
        if writer is None:
            return 'disabled'
        event = make_event(body, result, evaluation_id, turn, instructions)
        status = writer.save(event)
    except Exception:
        status = 'failed'
    # No event IDs/timestamps correlated with access logs, content or exception repr.
    if status == 'saved':
        audit.info('chat_log_saved')
    elif status == 'already_exists':
        audit.warning('chat_log_already_exists')
    else:
        audit.error('chat_log_save_failed')
    return status
