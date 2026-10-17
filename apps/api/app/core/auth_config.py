import os
import secrets
from dataclasses import dataclass, field
from urllib.parse import urlsplit
from app.core.config import settings as _loaded_env


@dataclass
class AuthSettings:
    environment: str = field(default_factory=lambda: os.getenv('APP_ENV', 'local'))
    enabled: bool = field(default_factory=lambda: os.getenv('AUTH_ENABLED', 'false').lower() == 'true')
    origin: str = field(default_factory=lambda: os.getenv('APP_URL', 'http://127.0.0.1:3000').rstrip('/'))
    client_id: str = field(default_factory=lambda: os.getenv('GOOGLE_CLIENT_ID', ''))
    client_secret: str = field(default_factory=lambda: os.getenv('GOOGLE_CLIENT_SECRET', ''))
    secret: str = field(default_factory=lambda: os.getenv('SESSION_SECRET', ''))
    emails: set[str] = field(default_factory=lambda: {s.strip().lower() for s in os.getenv('ALLOWED_EMAILS', '').split(',') if s.strip()})

    def __post_init__(self):
        parsed = urlsplit(self.origin)
        if self.environment not in ('local', 'production'):
            raise ValueError('APP_ENV must be local or production.')
        if parsed.scheme not in ('http', 'https') or not parsed.netloc or parsed.path or parsed.query or parsed.fragment or parsed.username or parsed.password:
            raise ValueError('APP_URL must be an origin without a path.')
        if self.environment == 'production' and (not self.enabled or parsed.scheme != 'https'):
            raise ValueError('Production requires AUTH_ENABLED=true and HTTPS APP_URL.')
        if self.environment == 'local' and parsed.hostname not in ('localhost', '127.0.0.1'):
            raise ValueError('Local mode requires a loopback APP_URL.')
        if self.enabled and (not self.client_id or not self.client_secret or len(self.secret) < 32 or not self.emails):
            raise ValueError('Google credentials, SESSION_SECRET (32+ characters), and ALLOWED_EMAILS are required.')
        if any('@' not in email or '*' in email for email in self.emails):
            raise ValueError('ALLOWED_EMAILS requires explicit email addresses.')
        if not self.secret:
            self.secret = secrets.token_urlsafe(48)

    @property
    def secure(self):
        return self.origin.startswith('https://')


auth_settings = AuthSettings()
