import asyncio
from datetime import datetime
from typing import Optional, Dict, Any, List
from bson import ObjectId
from motor.motor_asyncio import AsyncIOMotorClient
from app import config
from app.utils.logger import logger

class InMemoryDB:
    def __init__(self):
        self.users: Dict[str, Dict[str, Any]] = {}
        self.sessions: Dict[str, Dict[str, Any]] = {}
        self.messages: Dict[str, Dict[str, Any]] = {}

class DatabaseManager:
    def __init__(self):
        self.client: Optional[AsyncIOMotorClient] = None
        self.db = None
        self.is_connected = False
        self.memory_db = InMemoryDB()

    async def connect(self):
        try:
            self.client = AsyncIOMotorClient(
                config.MONGODB_URI,
                serverSelectionTimeoutMS=3000
            )
            # Test connection
            await self.client.admin.command('ping')
            self.db = self.client.get_default_database()
            self.is_connected = True
            logger.info("Connected to MongoDB successfully.")
        except Exception as err:
            self.is_connected = False
            logger.warning(f"MongoDB Connection Failed ({err}). Starting server in standalone mode.")
            logger.warning("To enable persistent database storage, make sure MongoDB service is running locally on port 27017 or update MONGODB_URI in .env.")

    # --- USER OPERATIONS ---
    async def find_user_by_email(self, email: str) -> Optional[Dict[str, Any]]:
        email = email.lower().strip()
        if self.is_connected and self.db is not None:
            doc = await self.db.users.find_one({"email": email})
            if doc:
                doc["_id"] = str(doc["_id"])
                return doc
            return None
        else:
            for u in self.memory_db.users.values():
                if u.get("email") == email:
                    return u
            return None

    async def find_user_by_id(self, user_id: str) -> Optional[Dict[str, Any]]:
        if self.is_connected and self.db is not None:
            try:
                doc = await self.db.users.find_one({"_id": ObjectId(user_id)})
            except Exception:
                doc = await self.db.users.find_one({"_id": user_id})
            if doc:
                doc["_id"] = str(doc["_id"])
                return doc
            return None
        else:
            return self.memory_db.users.get(str(user_id))

    async def create_user(self, email: str, password_hash: str, role: str = "user", username: Optional[str] = None) -> Dict[str, Any]:
        email = email.lower().strip()
        display_name = username.strip() if username and username.strip() else email.split("@")[0]
        now = datetime.utcnow().isoformat()
        if self.is_connected and self.db is not None:
            user_doc = {
                "email": email,
                "username": display_name,
                "passwordHash": password_hash,
                "role": role,
                "tokenUsage": 0,
                "createdAt": datetime.utcnow(),
                "updatedAt": datetime.utcnow(),
            }
            res = await self.db.users.insert_one(user_doc)
            user_doc["_id"] = str(res.inserted_id)
            return user_doc
        else:
            user_id = str(ObjectId())
            user_doc = {
                "_id": user_id,
                "email": email,
                "username": display_name,
                "passwordHash": password_hash,
                "role": role,
                "tokenUsage": 0,
                "createdAt": now,
                "updatedAt": now,
            }
            self.memory_db.users[user_id] = user_doc
            return user_doc

    async def increment_user_token_usage(self, user_id: str, tokens: int):
        if not tokens:
            return
        if self.is_connected and self.db is not None:
            try:
                oid = ObjectId(user_id)
                await self.db.users.update_one({"_id": oid}, {"$inc": {"tokenUsage": tokens}})
            except Exception:
                await self.db.users.update_one({"_id": user_id}, {"$inc": {"tokenUsage": tokens}})
        else:
            u = self.memory_db.users.get(str(user_id))
            if u:
                u["tokenUsage"] = u.get("tokenUsage", 0) + tokens

    # --- SESSION OPERATIONS ---
    async def create_session(self, user_id: str, title: str, folder: str = "General", system_prompt: Optional[str] = None) -> Dict[str, Any]:
        now_dt = datetime.utcnow()
        now_str = now_dt.isoformat()
        if self.is_connected and self.db is not None:
            try:
                u_oid = ObjectId(user_id)
            except Exception:
                u_oid = user_id

            session_doc = {
                "userId": u_oid,
                "title": title or "New Conversation",
                "pinned": False,
                "folder": folder or "General",
                "tags": [],
                "systemPrompt": system_prompt,
                "metadata": {},
                "createdAt": now_dt,
                "updatedAt": now_dt,
            }
            res = await self.db.chat_sessions.insert_one(session_doc)
            session_doc["_id"] = str(res.inserted_id)
            session_doc["userId"] = str(session_doc["userId"])
            session_doc["createdAt"] = now_str
            session_doc["updatedAt"] = now_str
            return session_doc
        else:
            sid = str(ObjectId())
            session_doc = {
                "_id": sid,
                "userId": str(user_id),
                "title": title or "New Conversation",
                "pinned": False,
                "folder": folder or "General",
                "tags": [],
                "systemPrompt": system_prompt,
                "metadata": {},
                "createdAt": now_str,
                "updatedAt": now_str,
            }
            self.memory_db.sessions[sid] = session_doc
            return session_doc

    async def list_sessions(self, user_id: str) -> List[Dict[str, Any]]:
        if self.is_connected and self.db is not None:
            try:
                u_oid = ObjectId(user_id)
            except Exception:
                u_oid = user_id
            cursor = self.db.chat_sessions.find({"userId": u_oid}).sort([("pinned", -1), ("updatedAt", -1)])
            sessions = []
            async for doc in cursor:
                doc["_id"] = str(doc["_id"])
                doc["userId"] = str(doc["userId"])
                if isinstance(doc.get("createdAt"), datetime):
                    doc["createdAt"] = doc["createdAt"].isoformat()
                if isinstance(doc.get("updatedAt"), datetime):
                    doc["updatedAt"] = doc["updatedAt"].isoformat()
                sessions.append(doc)
            return sessions
        else:
            res = [s for s in self.memory_db.sessions.values() if s.get("userId") == str(user_id)]
            res.sort(key=lambda s: (not s.get("pinned", False), s.get("updatedAt", "")), reverse=True)
            return res

    async def get_session(self, user_id: str, session_id: str) -> Optional[Dict[str, Any]]:
        if self.is_connected and self.db is not None:
            try:
                s_oid = ObjectId(session_id)
            except Exception:
                s_oid = session_id

            try:
                u_oid = ObjectId(user_id)
            except Exception:
                u_oid = user_id

            doc = await self.db.chat_sessions.find_one({"_id": s_oid, "userId": u_oid})
            if doc:
                doc["_id"] = str(doc["_id"])
                doc["userId"] = str(doc["userId"])
                if isinstance(doc.get("createdAt"), datetime):
                    doc["createdAt"] = doc["createdAt"].isoformat()
                if isinstance(doc.get("updatedAt"), datetime):
                    doc["updatedAt"] = doc["updatedAt"].isoformat()
                return doc
            return None
        else:
            s = self.memory_db.sessions.get(str(session_id))
            if s and s.get("userId") == str(user_id):
                return s
            return None

    async def update_session(self, user_id: str, session_id: str, updates: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        now_dt = datetime.utcnow()
        if self.is_connected and self.db is not None:
            try:
                s_oid = ObjectId(session_id)
            except Exception:
                s_oid = session_id
            try:
                u_oid = ObjectId(user_id)
            except Exception:
                u_oid = user_id

            clean_updates = {k: v for k, v in updates.items() if v is not None}
            clean_updates["updatedAt"] = now_dt

            doc = await self.db.chat_sessions.find_one_and_update(
                {"_id": s_oid, "userId": u_oid},
                {"$set": clean_updates},
                return_document=True
            )
            if doc:
                doc["_id"] = str(doc["_id"])
                doc["userId"] = str(doc["userId"])
                if isinstance(doc.get("createdAt"), datetime):
                    doc["createdAt"] = doc["createdAt"].isoformat()
                if isinstance(doc.get("updatedAt"), datetime):
                    doc["updatedAt"] = doc["updatedAt"].isoformat()
                return doc
            return None
        else:
            s = self.memory_db.sessions.get(str(session_id))
            if s and s.get("userId") == str(user_id):
                for k, v in updates.items():
                    if v is not None:
                        s[k] = v
                s["updatedAt"] = now_dt.isoformat()
                return s
            return None

    async def touch_session(self, session_id: str):
        now_dt = datetime.utcnow()
        if self.is_connected and self.db is not None:
            try:
                s_oid = ObjectId(session_id)
            except Exception:
                s_oid = session_id
            await self.db.chat_sessions.update_one({"_id": s_oid}, {"$set": {"updatedAt": now_dt}})
        else:
            s = self.memory_db.sessions.get(str(session_id))
            if s:
                s["updatedAt"] = now_dt.isoformat()

    async def delete_session(self, user_id: str, session_id: str) -> bool:
        if self.is_connected and self.db is not None:
            try:
                s_oid = ObjectId(session_id)
            except Exception:
                s_oid = session_id
            try:
                u_oid = ObjectId(user_id)
            except Exception:
                u_oid = user_id

            await self.db.chat_messages.delete_many({"userId": u_oid, "sessionId": s_oid})
            res = await self.db.chat_sessions.delete_one({"_id": s_oid, "userId": u_oid})
            return res.deleted_count > 0
        else:
            s = self.memory_db.sessions.get(str(session_id))
            if s and s.get("userId") == str(user_id):
                del self.memory_db.sessions[str(session_id)]
                mids_to_del = [m_id for m_id, m in self.memory_db.messages.items() if m.get("sessionId") == str(session_id)]
                for m_id in mids_to_del:
                    del self.memory_db.messages[m_id]
                return True
            return False

    # --- MESSAGE OPERATIONS ---
    async def add_message(self, user_id: str, session_id: str, msg_enc: str, resp_enc: str, msg_hash: str, resp_hash: str, confidence: float = 0.95) -> Dict[str, Any]:
        now_dt = datetime.utcnow()
        now_str = now_dt.isoformat()
        if self.is_connected and self.db is not None:
            try:
                u_oid = ObjectId(user_id)
            except Exception:
                u_oid = user_id
            try:
                s_oid = ObjectId(session_id)
            except Exception:
                s_oid = session_id

            msg_doc = {
                "userId": u_oid,
                "sessionId": s_oid,
                "messageEncrypted": msg_enc,
                "responseEncrypted": resp_enc,
                "messageHash": msg_hash,
                "responseHash": resp_hash,
                "confidence": confidence,
                "createdAt": now_dt,
            }
            res = await self.db.chat_messages.insert_one(msg_doc)
            msg_doc["_id"] = str(res.inserted_id)
            msg_doc["userId"] = str(msg_doc["userId"])
            msg_doc["sessionId"] = str(msg_doc["sessionId"])
            msg_doc["createdAt"] = now_str
            return msg_doc
        else:
            mid = str(ObjectId())
            msg_doc = {
                "_id": mid,
                "userId": str(user_id),
                "sessionId": str(session_id),
                "messageEncrypted": msg_enc,
                "responseEncrypted": resp_enc,
                "messageHash": msg_hash,
                "responseHash": resp_hash,
                "confidence": confidence,
                "createdAt": now_str,
            }
            self.memory_db.messages[mid] = msg_doc
            return msg_doc

    async def get_conversation(self, user_id: str, session_id: str, limit: int = 50) -> List[Dict[str, Any]]:
        if self.is_connected and self.db is not None:
            try:
                u_oid = ObjectId(user_id)
            except Exception:
                u_oid = user_id
            try:
                s_oid = ObjectId(session_id)
            except Exception:
                s_oid = session_id

            cursor = self.db.chat_messages.find({"userId": u_oid, "sessionId": s_oid}).sort("createdAt", 1).limit(limit)
            messages = []
            async for doc in cursor:
                doc["_id"] = str(doc["_id"])
                doc["userId"] = str(doc["userId"])
                doc["sessionId"] = str(doc["sessionId"])
                if isinstance(doc.get("createdAt"), datetime):
                    doc["createdAt"] = doc["createdAt"].isoformat()
                messages.append(doc)
            return messages
        else:
            msgs = [
                m for m in self.memory_db.messages.values()
                if m.get("userId") == str(user_id) and m.get("sessionId") == str(session_id)
            ]
            msgs.sort(key=lambda m: m.get("createdAt", ""))
            return msgs[:limit]

    async def get_all_user_messages(self, user_id: str) -> List[Dict[str, Any]]:
        if self.is_connected and self.db is not None:
            try:
                u_oid = ObjectId(user_id)
            except Exception:
                u_oid = user_id
            cursor = self.db.chat_messages.find({"userId": u_oid})
            messages = []
            async for doc in cursor:
                doc["_id"] = str(doc["_id"])
                doc["userId"] = str(doc["userId"])
                doc["sessionId"] = str(doc["sessionId"])
                if isinstance(doc.get("createdAt"), datetime):
                    doc["createdAt"] = doc["createdAt"].isoformat()
                messages.append(doc)
            return messages
        else:
            return [m for m in self.memory_db.messages.values() if m.get("userId") == str(user_id)]

db_manager = DatabaseManager()
