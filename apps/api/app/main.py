"""Curriculum-aware tutoring with optional local and mandatory production auth."""
from collections import Counter
from statistics import mean, median
from typing import Annotated
from uuid import uuid4
from fastapi import FastAPI, HTTPException, Request
from pydantic import BaseModel, Field, FiniteFloat
from app.api.teacher import router as teacher_router

from app.api.auth import router as auth_router, current_user
from app.core.auth_config import auth_settings
from starlette.middleware.sessions import SessionMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
from app.repositories.chat_logs import get_writer

@asynccontextmanager
async def lifespan(app):
    get_writer()  # Validate configured keys locally, without a network call or a plaintext fallback.
    yield

app = FastAPI(title='AI Sensei prototype', lifespan=lifespan)
app.include_router(teacher_router)
from app.api.workbook import router as workbook_router
app.include_router(workbook_router)
from app.api.audio import router as audio_router
app.include_router(audio_router)
app.include_router(auth_router)

@app.middleware('http')
async def access_control(request: Request, call_next):
    origin = request.headers.get('origin')
    allowed = {auth_settings.origin} if auth_settings.enabled else {'http://localhost:3000', 'http://127.0.0.1:3000'}
    if (origin and origin not in allowed) or (auth_settings.enabled and request.method not in ('GET', 'HEAD', 'OPTIONS') and origin != auth_settings.origin):
        return JSONResponse({'detail': 'Origin not allowed'}, status_code=403)
    public = {'/api/v1/ready', '/api/v1/auth/me', '/api/v1/auth/login', '/api/v1/auth/callback', '/api/v1/auth/logout'}
    if auth_settings.enabled and request.url.path not in public:
        user = current_user(request)
        if not user:
            return JSONResponse({'detail': 'ログインが必要です。ページを再読み込みしてください。'}, status_code=401)
        request.state.user = user
    response = await call_next(request)
    response.headers['Cache-Control'] = 'no-store'
    response.headers['Referrer-Policy'] = 'no-referrer'
    response.headers['X-Content-Type-Options'] = 'nosniff'
    return response

app.add_middleware(SessionMiddleware, secret_key=auth_settings.secret, session_cookie='sensei_oauth',
                   max_age=600, same_site='lax', https_only=auth_settings.secure)

@app.get('/api/v1/ready')
def ready():
    return {'status': 'ok'}

class Numbers(BaseModel):
    values: list[Annotated[FiniteFloat, Field(ge=0, le=100)]] = Field(min_length=1, max_length=30)

class Submission(BaseModel):
    answer: FiniteFloat
    explanation: str = Field(min_length=1, max_length=1000)

@app.post('/api/v1/statistics/preview')
def statistics(body: Numbers):
    counts = Counter(body.values)
    highest = max(counts.values())
    return {'mean': mean(body.values), 'median': median(body.values),
            'modes': sorted(k for k,v in counts.items() if v == highest) if highest > 1 else [],
            'total': sum(body.values), 'count': len(body.values)}

@app.post('/api/v1/submissions')
def submit(body: Submission):
    if not body.explanation.strip():
        raise HTTPException(422, '考え方を書いてみましょう。')
    correct = abs(body.answer - 5) < 1e-9
    return {'id': str(uuid4()), 'correct': correct, 'score': 4 if correct else 0, 'max_score': 4,
            'feedback': '正解！ 合計25を5人で等しく分けると、1人5になります。' if correct else 'もう一度考えてみよう。まず2＋4＋4＋6＋9を求めて、5人で等しく分けてみてね。',
            'writing_feedback': '考え方を書けたね。「合計を変えずに、同じ大きさに分ける」という意味が伝わるか、読み返してみよう。',
            'writing_status': 'デモコメント・記述の採点は未実施', 'mode': 'demo'}
