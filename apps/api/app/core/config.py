"""Server-only configuration. Never return secrets in HTTP responses."""
import os
from dataclasses import dataclass
from pathlib import Path
from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parents[4]
load_dotenv(ROOT / '.env', override=False, encoding='utf-8-sig')

@dataclass(frozen=True)
class Settings:
    mode: str = os.getenv('AI_MODE', 'openai')
    model: str = os.getenv('OPENAI_MODEL_CHAT') or 'gpt-4.1-mini'
    transcribe_model: str = os.getenv('OPENAI_MODEL_TRANSCRIBE') or 'gpt-transcribe'
    speech_model: str = os.getenv('OPENAI_MODEL_SPEECH') or 'gpt-realtime-2.1-mini'
    speech_voice: str = os.getenv('OPENAI_SPEECH_VOICE') or 'marin'
    api_key: str = os.getenv('OPENAI_API_KEY', '')
    timeout: float = float(os.getenv('AI_TIMEOUT_SECONDS', '45'))
    max_output_tokens: int = int(os.getenv('AI_MAX_OUTPUT_TOKENS', '1800'))

    def __post_init__(self):
        if self.mode not in ('openai', 'mock'):
            raise ValueError('AI_MODE must be openai or mock.')
        if not 1 <= self.timeout <= 60 or not 300 <= self.max_output_tokens <= 4000:
            raise ValueError('AI limits are outside the allowed range.')

settings = Settings()
