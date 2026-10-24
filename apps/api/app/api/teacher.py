from collections import deque
from threading import BoundedSemaphore, Lock
from time import monotonic
from typing import Annotated, Literal
from uuid import UUID, uuid4

from fastapi import APIRouter, HTTPException, Request, Response
from openai import APIConnectionError, APITimeoutError, AuthenticationError, RateLimitError, APIStatusError
from pydantic import BaseModel, ConfigDict, Field, FiniteFloat, field_validator, model_validator

from app.ai.context import PROMPT_VERSION, build_instructions, course_context, build_math_instructions, fraction_course_context, number_course_context
from app.ai.provider import generate
from app.core.config import settings
from app.repositories.conversations import store, MAX_TURNS

router = APIRouter(prefix='/api/v1')
slots = BoundedSemaphore(2)
rate_lock = Lock()
calls: deque = deque()
COOKIE = 'teacher_session'

class Question(BaseModel):
    model_config = ConfigDict(extra='forbid')
    message: str = Field(min_length=1, max_length=500)
    unit: int = Field(ge=0)
    stage: Literal['overview', 'reading', 'practice', 'assessment'] = 'reading'
    values: list[Annotated[FiniteFloat, Field(ge=0, le=12)]] | None = Field(default=None, min_length=5, max_length=5)
    topic: Literal['statistics', 'fractions', 'curriculum', 'mixed', 'expressions', 'proportion', 'ratio'] = 'statistics'
    leveled: bool = False
    conversation_id: UUID | None = None

    @model_validator(mode='after')
    def validate_topic_unit(self):
        limit = len(fraction_course_context()['units']) if self.topic == 'fractions' else len(course_context()['units']) - 1
        if self.topic in ('mixed', 'expressions', 'proportion', 'ratio'):
            limit = len(number_course_context(self.topic)['units'])
        if self.unit > limit:
            raise ValueError('この単元に存在するUnitを指定してください。')
        if self.topic == 'curriculum' and self.unit != 0:
            raise ValueError('算数の案内はUnit 0です。')
        return self

    @field_validator('message')
    @classmethod
    def nonblank(cls, value):
        if not value.strip():
            raise ValueError('質問を入力してください。')
        return value.strip()

class ResetRequest(BaseModel):
    model_config = ConfigDict(extra='forbid')
    conversation_id: UUID | None = None

def owner_for(request: Request):
    user = getattr(request.state, 'user', None)
    if user:
        return user['owner']
    try:
        return str(UUID(request.cookies.get(COOKIE, '')))
    except ValueError:
        return str(uuid4())

def set_owner(response: Response, owner: str):
    if owner.startswith('login:'):
        return
    # Local HTTP only. Use Secure cookies when authentication/HTTPS is introduced.
    response.set_cookie(COOKIE, owner, httponly=True, samesite='strict', max_age=1800, path='/')

def check_rate():
    with rate_lock:
        now = monotonic()
        while calls and now - calls[0] > 3600:
            calls.popleft()
        if len(calls) >= 60 or sum(now - value < 60 for value in calls) >= 12:
            raise HTTPException(429, '先生への質問が続いています。少し待ってから試してください。')
        calls.append(now)

@router.get('/health')
def health(response: Response, request: Request):
    set_owner(response, owner_for(request))
    return {'status': 'ok', 'mode': settings.mode, 'model': settings.model if settings.mode == 'openai' else None,
            'chat_ready': settings.mode == 'mock' or bool(settings.api_key), 'prompt_version': PROMPT_VERSION}

@router.post('/chat')
def chat(body: Question, request: Request, response: Response):
    if settings.mode == 'openai' and not settings.api_key:
        raise HTTPException(503, 'AI先生のAPIキーが未設定です。サーバー側の設定を確認してください。')
    owner = owner_for(request)
    # Fractions v2 uses 300; v1 conversations (100) must never be reused.
    identifier, conversation = store.get(owner, body.unit + {'statistics': 0, 'fractions': 300, 'curriculum': 200, 'mixed': 400, 'expressions': 500, 'proportion': 600, 'ratio': 700}[body.topic], str(body.conversation_id) if body.conversation_id else None)
    if not conversation.lock.acquire(blocking=False):
        raise HTTPException(409, 'この会話の回答を作っています。少し待ってください。')
    acquired = False
    try:
        if conversation.turns >= MAX_TURNS:
            raise HTTPException(429, 'この会話は30往復になりました。「会話を新しくする」で続けられます。')
        acquired = slots.acquire(blocking=False)
        if not acquired:
            raise HTTPException(429, '先生がほかの質問に答えています。少し待ってください。')
        check_rate()
        instructions = build_instructions(body.unit, body.stage, body.values, body.leveled) if body.topic == 'statistics' else build_math_instructions(body.topic, body.unit, body.stage)
        answer = generate(instructions, conversation.history[-12:], body.message)
        conversation.history = [*conversation.history[-10:], {'role': 'user', 'content': body.message}, {'role': 'assistant', 'content': answer}]
        conversation.turns += 1
        conversation.updated = monotonic()
    except APITimeoutError:
        raise HTTPException(504, '回答に時間がかかっています。質問は保持されています。少し待って、もう一度送ってください。') from None
    except AuthenticationError:
        raise HTTPException(503, 'OpenAIの認証を確認できません。サーバー側のAPIキーを確認してください。') from None
    except RateLimitError:
        raise HTTPException(429, 'OpenAIの利用上限に達しました。利用枠や課金設定を確認してから、もう一度試してください。') from None
    except APIConnectionError:
        raise HTTPException(503, 'OpenAIに接続できません。ネットワークを確認してから、もう一度試してください。') from None
    except APIStatusError:
        raise HTTPException(503, 'AI先生が応答できませんでした。モデル設定とサービスの状態を確認してください。') from None
    except RuntimeError:
        raise HTTPException(503, 'AIの回答を最後まで取得できませんでした。質問を短くして、もう一度試してください。') from None
    finally:
        if acquired:
            slots.release()
        conversation.lock.release()
    set_owner(response, owner)
    return {'answer': answer, 'conversation_id': identifier, 'mode': settings.mode,
            'model': settings.model if settings.mode == 'openai' else None,
            'prompt_version': PROMPT_VERSION, 'course_version': course_context()['version'],
            'context_label': '科目全体' if body.stage == 'overview' else ('Introduction' if body.unit == 0 else f'Unit {body.unit}'),
            'turns': conversation.turns}

@router.post('/chat/reset')
def reset(body: ResetRequest, request: Request):
    owner = owner_for(request)
    if body.conversation_id:
        with store.lock:
            item = store.items.get(str(body.conversation_id))
            if item and item.owner == owner:
                del store.items[str(body.conversation_id)]
    else:
        store.reset(owner)
    return {'status': 'reset'}
