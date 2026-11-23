"""Bounded, expiring, browser-owned conversation memory. No accounts or database."""
from dataclasses import dataclass, field
from threading import Lock, Event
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
    scope: tuple | None = None
    evaluation_id: str = field(default_factory=lambda: str(uuid4()))
    revoked: Event = field(default_factory=Event)
    answers: dict = field(default_factory=dict)
    operations: set = field(default_factory=set)
    updated: float = field(default_factory=monotonic)
    history: list = field(default_factory=list)
    turns: int = 0
    lock: Lock = field(default_factory=Lock)

class ConversationStore:
    def __init__(self):
        self.items: dict[str, Conversation] = {}
        self.lock = Lock()

    def get(self, owner: str, unit: int, identifier: str | None, scope: tuple | None = None):
        with self.lock:
            now = monotonic()
            for key, value in list(self.items.items()):
                if now - value.updated > TTL:
                    value.revoked.set()
                    del self.items[key]
            if identifier:
                item = self.items.get(identifier)
                if not item or item.owner != owner or item.unit != unit or item.scope != scope:
                    raise HTTPException(404, '会話の有効期限が切れました。「会話を新しくする」で始め直してください。')
                return identifier, item
            if len(self.items) >= MAX_CONVERSATIONS:
                raise HTTPException(429, '会話が混み合っています。少し待ってから試してください。')
            identifier = str(uuid4())
            item = Conversation(owner=owner, unit=unit, scope=scope)
            self.items[identifier] = item
            return identifier, item

    def assert_live(self, identifier, item):
        # Caller holds store.lock while committing a result.
        if self.items.get(identifier) is not item or item.revoked.is_set() or monotonic() - item.updated > TTL:
            raise HTTPException(404, '会話が終了しました。新しい会話を始めてください。')

    def reset(self, owner: str):
        with self.lock:
            for item in self.items.values():
                if item.owner == owner:
                    item.revoked.set()
            self.items = {key: value for key, value in self.items.items() if value.owner != owner}

store = ConversationStore()
