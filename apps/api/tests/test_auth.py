import os
from pathlib import Path
import sys
from time import time
import unittest
from unittest.mock import patch, AsyncMock

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from fastapi.testclient import TestClient
from app.main import app
from app.api import auth
from app.core.auth_config import auth_settings, AuthSettings
from app.api import teacher


class AuthTests(unittest.TestCase):
    def setUp(self):
        self.enabled = patch.object(auth_settings, 'enabled', True)
        self.emails = patch.object(auth_settings, 'emails', {'allowed@example.com'})
        self.enabled.start(); self.emails.start()
        self.addCleanup(self.enabled.stop); self.addCleanup(self.emails.stop)
        auth.sessions.clear()
        self.client = TestClient(app)
        self.headers = {'Origin': auth_settings.origin}

    def signed_in(self, sid='valid', email='allowed@example.com', expires=None):
        auth.sessions[sid] = {'sub':'google-user', 'email':email, 'expires':expires or time()+100}
        self.client.cookies.set(auth.COOKIE, sid)

    def test_all_learning_endpoints_require_login(self):
        for path, method in [('health','get'),('chat','post'),('chat/reset','post'),('statistics/preview','post'),('submissions','post'),('writing-feedback','post')]:
            response = getattr(self.client,method)('/api/v1/'+path,headers=self.headers)
            self.assertEqual(response.status_code,401,path)
        self.assertEqual(self.client.get('/api/v1/ready').status_code,200)

    def test_verified_callback_and_logout_revoke_cookie(self):
        token = {'userinfo':{'sub':'google-user','email':'allowed@example.com','email_verified':True}}
        with patch.object(auth.oauth.google, 'authorize_access_token', new=AsyncMock(return_value=token)):
            response = self.client.get('/api/v1/auth/callback', follow_redirects=False)
        self.assertEqual(response.status_code,303)
        self.assertEqual(self.client.get('/api/v1/auth/me').json()['email'],'allowed@example.com')
        cookie = self.client.cookies.get(auth.COOKIE)
        self.assertIn('HttpOnly', response.headers['set-cookie'])
        self.assertEqual(self.client.get('/api/v1/health').status_code,200)
        self.assertEqual(self.client.post('/api/v1/auth/logout', headers=self.headers).status_code,200)
        self.client.cookies.set(auth.COOKIE,cookie)
        self.assertEqual(self.client.get('/api/v1/health').status_code,401)

    def test_denied_and_unverified_accounts(self):
        for email, verified in [('other@example.com',True),('allowed@example.com',False)]:
            with patch.object(auth.oauth.google,'authorize_access_token', new=AsyncMock(return_value={'userinfo':{'sub':'user','email':email,'email_verified':verified}})):
                result=self.client.get('/api/v1/auth/callback',follow_redirects=False)
            self.assertIn('auth_error=denied',result.headers['location'])
            self.assertFalse(auth.sessions)

    def test_real_authlib_rejects_missing_state(self):
        with patch.object(auth.oauth.google, 'fetch_access_token', new=AsyncMock()) as fetch:
            result=self.client.get('/api/v1/auth/callback?code=fake&state=forged',follow_redirects=False)
            self.assertIn('auth_error=failed',result.headers['location'])
            fetch.assert_not_called()

    def test_origin_and_forged_expired_revoked_sessions(self):
        self.signed_in()
        for origin in ('https://attacker.example','null',None):
            response=self.client.post('/api/v1/auth/logout', headers={'Origin':origin} if origin else {})
            self.assertEqual(response.status_code,403)
        self.signed_in(expires=time()-1)
        self.assertEqual(self.client.get('/api/v1/health').status_code,401)
        self.signed_in(email='removed@example.com')
        self.assertEqual(self.client.get('/api/v1/health').status_code,401)
        self.client.cookies.set(auth.COOKIE,'forged')
        self.assertEqual(self.client.get('/api/v1/health').status_code,401)

    def test_authenticated_conversations_ignore_anonymous_cookie(self):
        self.signed_in('first')
        teacher.calls.clear()
        with patch.object(teacher,'generate',return_value='説明'):
            response=self.client.post('/api/v1/chat',json={'message':'平均','unit':1},headers=self.headers)
        self.assertEqual(response.status_code,200)
        cid=response.json()['conversation_id']
        self.signed_in('second')
        response=self.client.post('/api/v1/chat',json={'message':'続き','unit':1,'conversation_id':cid},headers=self.headers)
        self.assertEqual(response.status_code,404)

    def test_production_fails_closed(self):
        with patch.dict(os.environ,{},clear=True):
            for args in ({'environment':'production'}, {'environment':'production','enabled':True,'origin':'https://example.com'}):
                with self.assertRaises(ValueError): AuthSettings(**args)
            settings=AuthSettings(environment='production',enabled=True,origin='https://example.com',client_id='test',client_secret='test',secret='x'*48,emails={'allowed@example.com'})
            self.assertTrue(settings.secure)

if __name__ == '__main__': unittest.main()
