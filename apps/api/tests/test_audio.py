import base64
import io
import json
from pathlib import Path
import struct
import sys
from time import time
from types import SimpleNamespace
import unittest
from unittest.mock import patch, Mock
from uuid import uuid4
import wave

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from fastapi import HTTPException, Request, Response
from fastapi.testclient import TestClient
from pydantic import ValidationError
from app.api import teacher, audio, auth
from app.ai import audio as provider
from app.core.auth_config import auth_settings
from app.main import app
from app.repositories.conversations import ConversationStore, TTL


def wav(seconds=1, amplitude=1000):
    output = io.BytesIO()
    with wave.open(output, 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(24000)
        f.writeframes(struct.pack('<h', amplitude) * int(24000 * seconds))
    return output.getvalue()


class AudioTests(unittest.TestCase):
    def setUp(self):
        self.store = ConversationStore()
        self.owner = str(uuid4())
        self.request = Request({'type':'http','headers':[(b'cookie', ('teacher_session='+self.owner).encode())]})
        for target, key, value in [(teacher,'store',self.store), (auth,'store',self.store), (audio,'settings',SimpleNamespace(mode='openai',api_key='fake')), (auth_settings,'enabled',False)]:
            p = patch.object(target,key,value); p.start(); self.addCleanup(p.stop)
        teacher.calls.clear(); audio.usage.clear()
        self.scope = teacher.ScopeRequest(unit=1)
        self.cid, self.conversation = self.store.get(self.owner,self.scope.legacy_unit(),None,scope=self.scope.scope())
        self.rid = str(uuid4()); self.conversation.answers[self.rid] = '2/3は3分の2です。'
        self.client = TestClient(app)
        self.client.cookies.set(teacher.COOKIE,self.owner)

    def speech_body(self, **changes):
        return audio.SpeechRequest(unit=1,conversation_id=self.cid,response_id=self.rid,request_id=uuid4(),**changes)

    def test_wave_duration_silence_and_truncation(self):
        self.assertEqual(audio.validate_wave(wav()),1)
        for data in (wav(61),wav(.1),wav(amplitude=0),b'not wav',wav()[:-100]):
            with self.assertRaises(HTTPException): audio.validate_wave(data)

    def test_speech_only_receives_owned_answer(self):
        with patch.object(provider,'speak',return_value=wav()) as speak:
            result=audio.speech(self.speech_body(),self.request)
        self.assertEqual(result.media_type,'audio/wav')
        self.assertEqual(speak.call_args.args[0],self.conversation.answers[self.rid])
        self.assertEqual(self.conversation.history,[])

    def test_foreign_owner_topic_version_and_response_rejected(self):
        with patch.object(provider,'speak') as speak:
            foreign=Request({'type':'http','headers':[(b'cookie',('teacher_session='+str(uuid4())).encode())]})
            for request, body in [(foreign,self.speech_body()),(self.request,self.speech_body(topic='ratio'))]:
                with self.assertRaises(HTTPException): audio.speech(body,request)
            body=self.speech_body(); body.response_id=uuid4()
            with self.assertRaises(HTTPException): audio.speech(body,self.request)
            self.conversation.scope=(*self.conversation.scope[:3],'old-version','1')
            with self.assertRaises(HTTPException): audio.speech(self.speech_body(),self.request)
            speak.assert_not_called()

    def test_unpublished_grade_and_subject_and_extra_data_rejected(self):
        for fields in ({'grade_id':'grade5'},{'subject_id':'science'},{'history':[]},{'learner_context':{}},{'user_id':'other'}):
            with self.assertRaises(ValidationError): teacher.Question(message='質問',unit=1,**fields)

    def test_store_boundaries_include_grade_subject(self):
        scope=self.scope.scope()
        for changed in [('grade5',*scope[1:]),(scope[0],'science',*scope[2:])]:
            with self.assertRaises(HTTPException): self.store.get(self.owner,self.scope.legacy_unit(),self.cid,scope=changed)

    def test_reset_during_audio_discards_result_and_cancels_provider(self):
        def render(text,event):
            teacher.reset(teacher.ResetRequest(conversation_id=self.cid,context=self.scope),self.request)
            self.assertTrue(event.is_set())
            return wav()
        with patch.object(provider,'speak',side_effect=render):
            with self.assertRaises(HTTPException) as error: audio.speech(self.speech_body(),self.request)
        self.assertEqual(error.exception.status_code,404)

    def test_expiration_and_duplicate_do_not_call_provider(self):
        body=self.speech_body()
        with patch.object(provider,'speak',return_value=wav()) as speak:
            audio.speech(body,self.request)
            with self.assertRaises(HTTPException): audio.speech(body,self.request)
            self.conversation.updated-=TTL+1
            with self.assertRaises(HTTPException): audio.speech(self.speech_body(),self.request)
            self.assertEqual(speak.call_count,1)

    def test_transcription_is_not_committed_as_chat(self):
        params={'unit':1,'conversation_id':self.cid,'request_id':str(uuid4())}
        with patch.object(provider,'transcribe',return_value='3分の2です') as transcribe:
            response=self.client.post('/api/v1/audio/transcribe',params=params,content=wav(),headers={'Content-Type':'audio/wav'})
        self.assertEqual(response.status_code,200,response.text)
        self.assertEqual(response.json(),{'text':'3分の2です'})
        self.assertEqual(self.conversation.history,[])
        self.assertEqual(transcribe.call_args.args[0],wav())

    def test_transcription_auth_size_and_no_leaking_errors(self):
        params={'unit':1,'conversation_id':self.cid,'request_id':str(uuid4())}
        with patch.object(provider,'transcribe',side_effect=RuntimeError('secret provider text')):
            response=self.client.post('/api/v1/audio/transcribe',params=params,content=wav(),headers={'Content-Type':'audio/wav'})
        self.assertEqual(response.status_code,503)
        self.assertNotIn('secret',response.text)
        with patch.object(provider,'transcribe') as transcribe:
            params['request_id']=str(uuid4())
            response=self.client.post('/api/v1/audio/transcribe',params=params,content=b'x'*(provider.MAX_AUDIO_BYTES+1),headers={'Content-Type':'audio/wav'})
            self.assertEqual(response.status_code,413)
            transcribe.assert_not_called()
        with patch.object(auth_settings,'enabled',True):
            for path in ('/api/v1/audio/transcribe','/api/v1/audio/speech','/api/v1/chat/open'):
                response=self.client.post(path,headers={'Origin':auth_settings.origin})
                self.assertEqual(response.status_code,401)

    def test_chat_reset_during_generation_does_not_commit(self):
        def generate(*args, **kwargs):
            self.store.reset(self.owner)
            return '遅れた回答'
        with patch.object(teacher,'generate',side_effect=generate), patch.object(teacher,'settings',SimpleNamespace(mode='openai',api_key='fake',model='fake')):
            with self.assertRaises(HTTPException):
                teacher.chat(teacher.Question(unit=1,message='質問',conversation_id=self.cid),self.request,Response())
        self.assertEqual(self.conversation.history,[])

    def test_reset_cannot_cross_same_user_topic(self):
        with self.assertRaises(HTTPException):
            teacher.reset(teacher.ResetRequest(conversation_id=self.cid,context=teacher.ScopeRequest(unit=1,topic='ratio')),self.request)
        self.assertIn(self.cid,self.store.items)

    def test_logout_during_speech_rejects_result(self):
        sid='audio-test-login'
        with patch.object(auth_settings,'emails',{'test@example.com'}):
            auth.sessions[sid]={'sub':'subject','email':'test@example.com','expires':time()+100}
            request=Request({'type':'http','headers':[(b'cookie',('sensei_login='+sid).encode())]})
            request.state.user=auth.current_user(request)
            self.conversation.owner='login:'+sid
            def render(*args):
                auth.revoke(request)
                return wav()
            with patch.object(provider,'speak',side_effect=render):
                with self.assertRaises(HTTPException) as error:
                    audio.speech(self.speech_body(),request)
            self.assertEqual(error.exception.status_code,401)
            self.assertTrue(self.conversation.revoked.is_set())

    def test_concurrent_audio_rejected(self):
        self.conversation.lock.acquire()
        try:
            with patch.object(provider,'speak') as speak:
                with self.assertRaises(HTTPException) as error: audio.speech(self.speech_body(),self.request)
                self.assertEqual(error.exception.status_code,409)
                speak.assert_not_called()
        finally: self.conversation.lock.release()

    def test_audio_limits_are_bounded(self):
        for _ in range(20): audio.audio_rate(self.owner,60)
        with self.assertRaises(HTTPException): audio.audio_rate(self.owner,1)

    def test_spoken_math(self):
        self.assertEqual(provider.spoken_text('答えは2/3です'), '答えは3分の2です')
        self.assertEqual(provider.spoken_text('2/3、4cm²、5cm³'), '3分の2、4平方センチメートル、5立方センチメートル')

    def test_realtime_uses_fresh_context_and_bounded_audio(self):
        socket=Mock()
        socket.recv.side_effect=[json.dumps({'type':'session.updated'}),json.dumps({'type':'response.output_audio.delta','delta':base64.b64encode(b'\x01\x00'*100).decode()}),json.dumps({'type':'response.done','response':{'status':'completed'}})]
        context=Mock(); context.__enter__=Mock(return_value=socket); context.__exit__=Mock(return_value=False)
        config=SimpleNamespace(timeout=5,speech_model='test',api_key='fake',speech_voice='marin')
        with patch('websockets.sync.client.connect',return_value=context),patch.object(provider,'settings',config):
            result=provider.speak('2/3',self.conversation.revoked)
        response=json.loads(socket.send.call_args_list[1].args[0])['response']
        self.assertEqual(response['input'],[])
        self.assertEqual(response['conversation'],'none')
        self.assertIn('3分の2',response['instructions'])
        self.assertTrue(result.startswith(b'RIFF'))

if __name__ == '__main__': unittest.main()
