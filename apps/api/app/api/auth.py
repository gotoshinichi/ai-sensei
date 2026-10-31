"""Google OIDC and bounded, revocable in-memory sessions. No database."""
import secrets
import ssl
from threading import Lock
from time import time

from authlib.integrations.starlette_client import OAuth
from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse, RedirectResponse
from app.core.auth_config import auth_settings as config
from app.repositories.conversations import store

router = APIRouter(prefix='/api/v1/auth')
oauth = OAuth()
tls = ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
tls.load_default_certs()
oauth.register('google', client_id=config.client_id, client_secret=config.client_secret,
    server_metadata_url='https://accounts.google.com/.well-known/openid-configuration',
    client_kwargs={'scope': 'openid email', 'code_challenge_method': 'S256',
                   'timeout': 20, 'verify': tls})
COOKIE = 'sensei_login'
TTL = 8 * 60 * 60
sessions: dict = {}
lock = Lock()


def expire():
    for sid in list(sessions):
        if sessions[sid]['expires'] <= time():
            store.reset('login:' + sid)
            del sessions[sid]


def current_user(request):
    with lock:
        expire()
        sid = request.cookies.get(COOKIE, '')
        user = sessions.get(sid)
        if user and user['email'] in config.emails:
            return {**user, 'owner': 'login:' + sid}
        if user:
            store.reset('login:' + sid)
            del sessions[sid]
    return None


def revoke(request):
    sid = request.cookies.get(COOKIE, '')
    with lock:
        sessions.pop(sid, None)
    if sid:
        store.reset('login:' + sid)


@router.get('/me')
def me(request: Request):
    user = current_user(request) if config.enabled else None
    return {'enabled': config.enabled, 'authenticated': bool(user),
            'email': user['email'] if user else None, 'expires_at': user['expires'] if user else None}


@router.get('/login')
async def login(request: Request):
    if not config.enabled:
        return RedirectResponse(config.origin, status_code=303)
    request.session.clear()
    try:
        return await oauth.google.authorize_redirect(request, config.origin + '/api/auth/callback', prompt='select_account')
    except Exception:
        request.session.clear()
        return RedirectResponse(config.origin + '/?auth_error=unavailable', status_code=303)


@router.get('/callback')
async def callback(request: Request):
    if not config.enabled:
        return RedirectResponse(config.origin, status_code=303)
    try:
        # Authlib validates OAuth state and the ID token signature, issuer,
        # audience, expiry and nonce using Google's discovery/JWKS.
        token = await oauth.google.authorize_access_token(request)
        info = token.get('userinfo', {})
        email = str(info.get('email', '')).lower()
        sub = info.get('sub')
        if info.get('email_verified') is not True or not isinstance(sub, str) or not sub or email not in config.emails:
            raise PermissionError()
        revoke(request)
        with lock:
            expire()
            if len(sessions) >= 128:
                raise RuntimeError('Session capacity reached')
            sid = secrets.token_urlsafe(32)
            sessions[sid] = {'sub': sub, 'email': email, 'expires': time() + TTL}
        response = RedirectResponse(config.origin, status_code=303)
        response.set_cookie(COOKIE, sid, max_age=TTL, httponly=True, secure=config.secure, samesite='lax', path='/')
        return response
    except PermissionError:
        revoke(request)
        response = RedirectResponse(config.origin + '/?auth_error=denied', status_code=303)
        response.delete_cookie(COOKIE, path='/')
        return response
    except Exception:
        # Never expose tokens, authorization codes or provider error details.
        return RedirectResponse(config.origin + '/?auth_error=failed', status_code=303)
    finally:
        request.session.clear()


@router.post('/logout')
def logout(request: Request):
    revoke(request)
    request.session.clear()
    response = JSONResponse({'status': 'logged_out'})
    response.delete_cookie(COOKIE, path='/')
    return response
