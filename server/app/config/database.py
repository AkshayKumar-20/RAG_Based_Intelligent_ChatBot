import os
import json
import uuid
import re
from datetime import datetime, timezone
import logging
from typing import Any, Dict, List, Optional
from app.config.settings import settings

logger = logging.getLogger("campusai.database")

class LocalCollectionFallback:
    """A resilient JSON/file-based fallback collection simulating async Motor collections."""
    def __init__(self, name: str, data_dir: str):
        self.name = name
        self.filepath = os.path.join(data_dir, f"{name}.json")
        self._items: Dict[str, Dict[str, Any]] = {}
        self._load()

    def _load(self):
        if os.path.exists(self.filepath):
            try:
                with open(self.filepath, "r", encoding="utf-8") as f:
                    self._items = json.load(f)
            except Exception as e:
                logger.warning(f"Error loading {self.filepath}, starting fresh: {e}")
                self._items = {}
        else:
            self._items = {}

    def _save(self):
        try:
            with open(self.filepath, "w", encoding="utf-8") as f:
                json.dump(self._items, f, default=str, indent=2)
        except Exception as e:
            logger.error(f"Error saving {self.filepath}: {e}")

    def _get_nested_val(self, doc: Dict[str, Any], key: str):
        if "." in key:
            parts = key.split(".")
            curr = doc
            for p in parts:
                if isinstance(curr, dict) and p in curr:
                    curr = curr[p]
                else:
                    return False, None
            return True, curr
        if key in doc:
            return True, doc[key]
        return False, None

    def _matches(self, doc: Dict[str, Any], query: Dict[str, Any]) -> bool:
        for k, v in query.items():
            exists, doc_val = self._get_nested_val(doc, k)
            if k == "_id" and isinstance(v, dict) and "$in" in v:
                if doc.get("_id") not in v["$in"]:
                    return False
            elif not exists:
                return False
            elif isinstance(v, dict):
                if "$ne" in v and doc_val == v["$ne"]:
                    return False
                if "$in" in v and doc_val not in v["$in"]:
                    return False
            elif doc_val != v:
                return False
        return True

    async def find_one(self, query: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        self._load()
        for doc in self._items.values():
            if self._matches(doc, query):
                return dict(doc)
        return None

    class Cursor:
        def __init__(self, items: List[Dict[str, Any]]):
            self.items = items
            self._skip_val = 0
            self._limit_val = None
            self._sort_key = None
            self._sort_dir = 1

        def sort(self, key_or_list, direction=1):
            if isinstance(key_or_list, list):
                if key_or_list:
                    self._sort_key = key_or_list[0][0]
                    self._sort_dir = key_or_list[0][1]
            else:
                self._sort_key = key_or_list
                self._sort_dir = direction
            return self

        def skip(self, n: int):
            self._skip_val = n
            return self

        def limit(self, n: int):
            self._limit_val = n
            return self

        async def to_list(self, length: Optional[int] = None) -> List[Dict[str, Any]]:
            res = list(self.items)
            if self._sort_key:
                reverse = (self._sort_dir == -1)
                res.sort(key=lambda x: str(x.get(self._sort_key, "")), reverse=reverse)
            if self._skip_val:
                res = res[self._skip_val:]
            if self._limit_val is not None:
                res = res[:self._limit_val]
            elif length is not None:
                res = res[:length]
            return [dict(x) for x in res]

        def __aiter__(self):
            self._iter = iter(self.items)
            return self

        async def __anext__(self):
            try:
                return dict(next(self._iter))
            except StopIteration:
                raise StopAsyncIteration

    def find(self, query: Optional[Dict[str, Any]] = None) -> 'LocalCollectionFallback.Cursor':
        self._load()
        q = query or {}
        matches = [d for d in self._items.values() if self._matches(d, q)]
        return self.Cursor(matches)

    async def insert_one(self, doc: Dict[str, Any]):
        self._load()
        item = dict(doc)
        if "_id" not in item:
            item["_id"] = str(uuid.uuid4())
        elif not isinstance(item["_id"], str):
            item["_id"] = str(item["_id"])
        self._items[item["_id"]] = item
        self._save()
        class Result:
            inserted_id = item["_id"]
        return Result()

    async def insert_many(self, docs: List[Dict[str, Any]]):
        self._load()
        ids = []
        for d in docs:
            item = dict(d)
            if "_id" not in item:
                item["_id"] = str(uuid.uuid4())
            self._items[item["_id"]] = item
            ids.append(item["_id"])
        self._save()
        class Result:
            inserted_ids = ids
        return Result()

    async def update_one(self, query: Dict[str, Any], update: Dict[str, Any]):
        self._load()
        target = None
        for doc_id, doc in self._items.items():
            if self._matches(doc, query):
                target = doc_id
                break
        if target:
            if "$set" in update:
                self._items[target].update(update["$set"])
            if "$inc" in update:
                for k, v in update["$inc"].items():
                    self._items[target][k] = self._items[target].get(k, 0) + v
            self._save()
            class Result:
                matched_count = 1
                modified_count = 1
            return Result()
        class Result:
            matched_count = 0
            modified_count = 0
        return Result()

    async def delete_one(self, query: Dict[str, Any]):
        self._load()
        target = None
        for doc_id, doc in self._items.items():
            if self._matches(doc, query):
                target = doc_id
                break
        if target:
            del self._items[target]
            self._save()
            class Result:
                deleted_count = 1
            return Result()
        class Result:
            deleted_count = 0
        return Result()

    async def delete_many(self, query: Dict[str, Any]):
        self._load()
        targets = [doc_id for doc_id, doc in self._items.items() if self._matches(doc, query)]
        for t in targets:
            del self._items[t]
        if targets:
            self._save()
        class Result:
            deleted_count = len(targets)
        return Result()

    async def count_documents(self, query: Optional[Dict[str, Any]] = None) -> int:
        self._load()
        q = query or {}
        return sum(1 for d in self._items.values() if self._matches(d, q))


class DatabaseManager:
    """Manages database connection: Motor AsyncIOMotorClient when configured, with seamless local fallback."""
    def __init__(self):
        self.client = None
        self.db = None
        self.is_motor = False
        self._local_collections: Dict[str, LocalCollectionFallback] = {}

    async def connect(self):
        if settings.MONGODB_URI:
            try:
                from motor.motor_asyncio import AsyncIOMotorClient
                masked_uri = re.sub(r'://([^:]+):([^@]+)@', r'://\1:****@', settings.MONGODB_URI)
                logger.info(f"Connecting to MongoDB at {masked_uri}...")
                self.client = AsyncIOMotorClient(
                    settings.MONGODB_URI,
                    serverSelectionTimeoutMS=5000
                )
                # Test connection
                await self.client.admin.command('ping')
                self.db = self.client[settings.MONGODB_DB_NAME]
                self.is_motor = True
                logger.info(f"Connected to MongoDB database: {settings.MONGODB_DB_NAME}")
                return
            except Exception as e:
                logger.warning(f"MongoDB connection failed: {e}. Falling back to resilient local JSON database.")

        self.is_motor = False
        logger.info(f"Using local file-based database store at: {settings.DATA_DIR}")

    def get_collection(self, name: str):
        if self.is_motor and self.db is not None:
            return self.db[name]
        if name not in self._local_collections:
            self._local_collections[name] = LocalCollectionFallback(name, settings.DATA_DIR)
        return self._local_collections[name]

    async def close(self):
        if self.is_motor and self.client is not None:
            self.client.close()
            logger.info("MongoDB connection closed.")

db_manager = DatabaseManager()

# Lazy getters for all required collections in spec.md
def get_users_collection():
    return db_manager.get_collection("users")

def get_documents_collection():
    return db_manager.get_collection("documents")

def get_document_chunks_collection():
    return db_manager.get_collection("document_chunks")

def get_conversations_collection():
    return db_manager.get_collection("conversations")

def get_messages_collection():
    return db_manager.get_collection("messages")

def get_feedback_collection():
    return db_manager.get_collection("feedback")

def get_analytics_collection():
    return db_manager.get_collection("query_analytics")

def get_vectors_collection():
    return db_manager.get_collection("vectors")
