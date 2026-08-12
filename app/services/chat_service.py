import time
from datetime import datetime
from typing import Optional, List, Dict, Any
from app.database import db_manager
from app.utils.crypto import encrypt_text, decrypt_text, sha256_hash

def is_anonymous(user_id: Optional[str]) -> bool:
    if not user_id or user_id == "anonymous-guest" or str(user_id).startswith("anonymous"):
        return True
    return False

async def create_session(user_id: str, title: Optional[str] = None, folder: Optional[str] = "General", system_prompt: Optional[str] = None) -> Dict[str, Any]:
    if is_anonymous(user_id):
        return {
            "_id": f"guest-session-{int(time.time() * 1000)}",
            "userId": "anonymous-guest",
            "title": title or "Guest Conversation",
            "createdAt": datetime.utcnow().isoformat(),
        }
    return await db_manager.create_session(
        user_id=user_id,
        title=title or "New Conversation",
        folder=folder or "General",
        system_prompt=system_prompt
    )

async def list_sessions(user_id: str) -> List[Dict[str, Any]]:
    if is_anonymous(user_id):
        return []
    return await db_manager.list_sessions(user_id=user_id)

async def get_session(user_id: str, session_id: str) -> Optional[Dict[str, Any]]:
    if is_anonymous(user_id):
        return {"_id": session_id, "title": "Guest Session"}
    return await db_manager.get_session(user_id=user_id, session_id=session_id)

async def update_session(user_id: str, session_id: str, updates: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    if is_anonymous(user_id):
        return {"_id": session_id, "title": updates.get("title"), "pinned": updates.get("pinned")}
    return await db_manager.update_session(user_id=user_id, session_id=session_id, updates=updates)

async def delete_session(user_id: str, session_id: str) -> bool:
    if is_anonymous(user_id):
        return True
    return await db_manager.delete_session(user_id=user_id, session_id=session_id)

async def add_message(user_id: str, session_id: str, message: str, response: str, confidence: float = 0.95, usage: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    if is_anonymous(user_id):
        return {
            "_id": f"guest-msg-{int(time.time() * 1000)}",
            "message": message,
            "response": response,
            "confidence": confidence,
            "createdAt": datetime.utcnow().isoformat(),
        }

    message_encrypted = encrypt_text(message)
    response_encrypted = encrypt_text(response)
    message_hash = sha256_hash(f"{user_id}:{session_id}:{message}")
    response_hash = sha256_hash(f"{user_id}:{session_id}:{response}")

    msg_record = await db_manager.add_message(
        user_id=user_id,
        session_id=session_id,
        msg_enc=message_encrypted,
        resp_enc=response_encrypted,
        msg_hash=message_hash,
        resp_hash=response_hash,
        confidence=confidence
    )

    if usage and isinstance(usage, dict):
        total_tokens = usage.get("total_tokens") or usage.get("totalTokenCount") or 0
        if total_tokens:
            await db_manager.increment_user_token_usage(user_id=user_id, tokens=total_tokens)

    await db_manager.touch_session(session_id=session_id)
    return msg_record

async def get_conversation(user_id: str, session_id: str, limit: int = 50) -> List[Dict[str, Any]]:
    if is_anonymous(user_id):
        return []

    raw_messages = await db_manager.get_conversation(user_id=user_id, session_id=session_id, limit=limit)
    decrypted_list = []

    for m in raw_messages:
        msg_text = decrypt_text(m["messageEncrypted"])
        resp_text = decrypt_text(m["responseEncrypted"])
        
        valid_msg_hash = (m.get("messageHash") == sha256_hash(f"{user_id}:{session_id}:{msg_text}"))
        valid_resp_hash = (m.get("responseHash") == sha256_hash(f"{user_id}:{session_id}:{resp_text}"))

        item = dict(m)
        item["message"] = msg_text
        item["response"] = resp_text
        item["validMessageHash"] = valid_msg_hash
        item["validResponseHash"] = valid_resp_hash
        decrypted_list.append(item)

    return decrypted_list

async def search_messages(user_id: str, query: str) -> Dict[str, Any]:
    if is_anonymous(user_id) or not query.strip():
        return {"sessions": [], "messages": []}

    all_sessions = await db_manager.list_sessions(user_id=user_id)
    matched_sessions = [s for s in all_sessions if query.lower() in s.get("title", "").lower()]

    all_messages = await db_manager.get_all_user_messages(user_id=user_id)
    matched_messages = []

    for m in all_messages:
        msg_text = decrypt_text(m["messageEncrypted"])
        resp_text = decrypt_text(m["responseEncrypted"])

        if query.lower() in msg_text.lower() or query.lower() in resp_text.lower():
            matched_messages.push if hasattr(matched_messages, 'push') else matched_messages.append({
                "id": m["_id"],
                "sessionId": m["sessionId"],
                "message": msg_text,
                "response": resp_text,
                "createdAt": m.get("createdAt"),
            })

    return {
        "sessions": matched_sessions,
        "messages": matched_messages,
    }
