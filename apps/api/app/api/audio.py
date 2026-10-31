"""Authenticated, bounded, ephemeral audio; no uploads are written to disk."""
import asyncio
import io
import math
import struct
import wave
from collections import deque
from threading import Lock
from time import monotonic
from uuid import UUID

from fastapi import APIRouter, HTTPException, Request, Response
from pydantic import ValidationError
from starlette.concurrency import run_in_threadpool
from app.api import teacher
from app.ai import audio as provider
from app.core.config import settings

router = APIRouter(prefix='/api/v1/audio')
usage_lock = Lock()
usage = {}

class SpeechRequest(teacher.ScopeRequest):
    conversation_id: UUID
    response_id: UUID
    request_id: UUID


def validate_wave(data):
    try:
        with wave.open(io.BytesIO(data), 'rb') as wav:
            frames, rate = wav.getnframes(), wav.getframerate()
            if wav.getnchannels() != 1 or wav.getsampwidth() != 2 or rate != 24000 or wav.getcomptype() != 'NONE':
                raise ValueError()
            duration = frames / rate
            if not .2 <= duration <= 60:
                raise HTTPException(422, '録音は0.2秒から60秒にしてください。')
            samples = wav.readframes(frames)
            if len(samples) != frames * 2:
                raise ValueError()
            energy = sum(value[0] ** 2 for value in struct.iter_unpack('<h', samples))
            if math.sqrt(energy / frames) < 30:
                raise HTTPException(422, '音声が小さすぎます。マイクを確認して録音し直してください。')
            return duration
    except HTTPException:
        raise
    except (wave.Error, EOFError, ValueError, ZeroDivisionError):
        raise HTTPException(415, '24kHz・モノラルのWAV音声を送信してください。') from None


def audio_rate(owner, amount):
    with usage_lock:
        now = monotonic()
        for key in list(usage):
            while usage[key] and now - usage[key][0][0] >= 3600:
                usage[key].popleft()
            if not usage[key]:
                del usage[key]
        if owner not in usage and len(usage) >= 128:
            raise HTTPException(429, '音声が混み合っています。')
        calls = usage.setdefault(owner, deque())
        if len(calls) >= 40 or sum(v for _, v in calls) + amount > 1200:
            raise HTTPException(429, '音声の利用上限です。時間をおいて試してください。')
        calls.append((now, amount))


def perform(body, request, operation_id, kind, action, amount):
    if settings.mode != 'openai' or not settings.api_key:
        raise HTTPException(503, '音声は実際のAI接続時に利用できます。文字で質問してください。')
    owner = teacher.owner_for(request)
    identifier, conversation = teacher.store.get(owner, body.legacy_unit(), str(body.conversation_id), scope=body.scope())
    if not conversation.lock.acquire(blocking=False):
        raise HTTPException(409, 'この会話を処理しています。少し待ってください。')
    acquired = False
    try:
        with teacher.store.lock:
            teacher.store.assert_live(identifier, conversation)
            operation = (kind, str(operation_id))
            if operation in conversation.operations:
                raise HTTPException(409, 'この音声リクエストは受付済みです。')
            if len(conversation.operations) >= 128:
                raise HTTPException(429, '会話を新しくしてください。')
            conversation.operations.add(operation)
        acquired = teacher.slots.acquire(blocking=False)
        if not acquired:
            raise HTTPException(429, '先生がほかの質問に答えています。')
        teacher.check_rate()
        audio_rate(owner, amount)
        result = action(conversation)
        teacher.ensure_owner_active(request, owner)
        with teacher.store.lock:
            teacher.store.assert_live(identifier, conversation)
            conversation.updated = monotonic()
        return result
    except HTTPException:
        raise
    except ValueError:
        raise HTTPException(422, '音声を聞き取れませんでした。文字で入力するか、録音し直してください。') from None
    except Exception:
        # Never return provider messages or log recordings/transcripts.
        raise HTTPException(503, '音声を処理できませんでした。文字の会話は続けられます。') from None
    finally:
        if acquired:
            teacher.slots.release()
        conversation.lock.release()


@router.post('/transcribe')
async def transcribe(request: Request):
    params = dict(request.query_params)
    try:
        operation_id = UUID(params.pop('request_id', ''))
        body = teacher.ScopeRequest.model_validate(params)
        if body.conversation_id is None:
            raise ValueError()
    except (ValueError, ValidationError):
        raise HTTPException(422, '録音の会話と教材を確認してください。') from None
    # Authorize before reading the upload or contacting the provider.
    teacher.store.get(teacher.owner_for(request), body.legacy_unit(), str(body.conversation_id), scope=body.scope())
    if request.headers.get('content-type', '').split(';')[0] != 'audio/wav':
        raise HTTPException(415, 'WAV音声を送信してください。')
    data = bytearray()
    try:
        async with asyncio.timeout(15):
            async for chunk in request.stream():
                data.extend(chunk)
                if len(data) > provider.MAX_AUDIO_BYTES:
                    raise HTTPException(413, '録音は10MB以内にしてください。')
    except TimeoutError:
        raise HTTPException(408, '録音の送信がタイムアウトしました。') from None
    duration = validate_wave(bytes(data))
    result = await run_in_threadpool(perform, body, request, operation_id, 'transcribe',
                                    lambda c: provider.transcribe(bytes(data), c.revoked), duration)
    data.clear()
    return {'text': result}


@router.post('/speech')
def speech(body: SpeechRequest, request: Request):
    def render(conversation):
        text = conversation.answers.get(str(body.response_id))
        if text is None:
            raise HTTPException(404, 'この回答の読み上げ期限が切れました。')
        if len(text) > 4000:
            raise HTTPException(422, '長い回答は画面の文字で確認してください。')
        return provider.speak(text, conversation.revoked)
    data = perform(body, request, body.request_id, 'speech', render, 60)
    return Response(data, media_type='audio/wav', headers={'Cache-Control': 'no-store'})
