"""Local-only prototype with curriculum-aware OpenAI tutoring."""
import os
from collections import Counter
from statistics import mean, median
from typing import Annotated
from uuid import uuid4
from fastapi import FastAPI, HTTPException, Request
from pydantic import BaseModel, Field, FiniteFloat
from app.api.teacher import router as teacher_router

if os.getenv('APP_ENV', 'local') != 'local':
    raise RuntimeError('This unauthenticated prototype is local-only.')
app = FastAPI(title='AI Sensei prototype')
app.include_router(teacher_router)

@app.middleware('http')
async def local_origin(request: Request, call_next):
    origin = request.headers.get('origin')
    if origin and origin not in ('http://localhost:3000', 'http://127.0.0.1:3000'):
        from fastapi.responses import JSONResponse
        return JSONResponse({'detail': 'Origin not allowed'}, status_code=403)
    return await call_next(request)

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
