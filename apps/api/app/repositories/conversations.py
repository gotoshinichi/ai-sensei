"""Bounded, expiring, browser-owned conversation memory. No accounts or database."""
from dataclasses import dataclass, field
from threading import Lock
from time import monotonic
from uuid import uuid4
from fastapi import HTTPException

TTL = 30 * 60
MAX_CONVERSATIONS = 128
MAX_TURNS = 30

@dataclass
class Conversation:
    owner: str
    unit: int
    updated: float = field(default_factory=monotonic)
    history: list = field(default_factory=list)
    turns: int = 0
    lock: Lock = field(default_factory=Lock)

class ConversationStore:
    def __init__(self):
        self.items: dict[str, Conversation] = {}
        self.lock = Lock()

    def get(self, owner: str, unit: int, identifier: str | None):
        with self.lock:
            now = monotonic()
            for key, value in list(self.items.items()):
                if now - value.updated > TTL and not value.lock.locked():
                    del self.items[key]
            if identifier:
                item = self.items.get(identifier)
                if not item or item.owner != owner or item.unit != unit:
                    raise HTTPException(404, '会話の有効期限が切れました。「会話を新しくする」で始め直してください。')
                return identifier, item
            if len(self.items) >= MAX_CONVERSATIONS:
                raise HTTPException(429, '会話が混み合っています。少し待ってから試してください。')
            identifier = str(uuid4())
            item = Conversation(owner=owner, unit=unit)
            self.items[identifier] = item
            return identifier, item

    def reset(self, owner: str):
        with self.lock:
            self.items = {key: value for key, value in self.items.items() if value.owner != owner}

store = ConversationStore()
