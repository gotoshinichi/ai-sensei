import ssl
from functools import lru_cache
import httpx
from openai import OpenAI
from app.core.config import settings

@lru_cache(maxsize=1)
def client():
    # Use system trust (including Windows trusted roots), never disable TLS verification.
    tls = ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
    tls.load_default_certs()
    return OpenAI(api_key=settings.api_key, timeout=settings.timeout, max_retries=0,
                  http_client=httpx.Client(verify=tls, timeout=settings.timeout))

def generate(instructions: str, history: list[dict], question: str, *, chat=False, public_query='', search_allowed=True):
    if settings.mode == 'mock':
        return 'これは接続テスト用のデモ応答です。実際のAI先生はAI_MODE=openaiで有効になります。'
    if not settings.api_key:
        raise RuntimeError('missing_api_key')
    if chat:
        from app.ai.chat_media import generate_chat
        return generate_chat(client(), settings, instructions, history, question, public_query, search_allowed)
    response = client().responses.create(
        model=settings.model, instructions=instructions,
        input=[*history, {'role': 'user', 'content': question}],
        store=False, max_output_tokens=settings.max_output_tokens,
    )
    if response.status != 'completed' or not response.output_text.strip():
        raise RuntimeError('incomplete_response')
    return response.output_text.strip()
