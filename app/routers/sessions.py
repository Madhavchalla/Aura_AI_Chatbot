from typing import Optional, List, Dict, Any
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import Response, JSONResponse
from pydantic import BaseModel
from app.middleware.auth import get_current_user
from app.services import chat_service

router = APIRouter(prefix="/api/sessions", tags=["sessions"])

class CreateSessionSchema(BaseModel):
    title: Optional[str] = "New Conversation"
    folder: Optional[str] = "General"
    systemPrompt: Optional[str] = None

class UpdateSessionSchema(BaseModel):
    title: Optional[str] = None
    pinned: Optional[bool] = None
    folder: Optional[str] = None
    tags: Optional[List[str]] = None
    systemPrompt: Optional[str] = None

@router.get("/search")
async def search_sessions(
    q: str = Query("", alias="q"),
    user: Dict[str, Any] = Depends(get_current_user)
):
    if not q.strip():
        return {"sessions": [], "messages": []}
    res = await chat_service.search_messages(user_id=user["_id"], query=q)
    return res

@router.post("", status_code=status.HTTP_201_CREATED)
@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_session(
    body: CreateSessionSchema,
    user: Dict[str, Any] = Depends(get_current_user)
):
    session = await chat_service.create_session(
        user_id=user["_id"],
        title=body.title,
        folder=body.folder,
        system_prompt=body.systemPrompt
    )
    # Ensure both _id and id format
    if "_id" in session and "id" not in session:
        session["id"] = str(session["_id"])
    return session

@router.get("")
@router.get("/")
async def list_sessions(user: Dict[str, Any] = Depends(get_current_user)):
    sessions = await chat_service.list_sessions(user_id=user["_id"])
    for s in sessions:
        if "_id" in s and "id" not in s:
            s["id"] = str(s["_id"])
    return sessions

@router.get("/{session_id}")
async def get_session(
    session_id: str,
    user: Dict[str, Any] = Depends(get_current_user)
):
    session = await chat_service.get_session(user_id=user["_id"], session_id=session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    if "_id" in session and "id" not in session:
        session["id"] = str(session["_id"])
    return session

@router.patch("/{session_id}")
async def update_session(
    session_id: str,
    body: UpdateSessionSchema,
    user: Dict[str, Any] = Depends(get_current_user)
):
    updates = body.dict(exclude_unset=True)
    updated = await chat_service.update_session(user_id=user["_id"], session_id=session_id, updates=updates)
    if not updated:
        raise HTTPException(status_code=404, detail="Session not found")
    if "_id" in updated and "id" not in updated:
        updated["id"] = str(updated["_id"])
    return updated

@router.delete("/{session_id}")
async def delete_session(
    session_id: str,
    user: Dict[str, Any] = Depends(get_current_user)
):
    success = await chat_service.delete_session(user_id=user["_id"], session_id=session_id)
    if not success:
        raise HTTPException(status_code=404, detail="Session not found")
    return {"message": "Session deleted successfully", "id": session_id}

@router.get("/{session_id}/stats")
async def get_session_stats(
    session_id: str,
    user: Dict[str, Any] = Depends(get_current_user)
):
    session = await chat_service.get_session(user_id=user["_id"], session_id=session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    messages = await chat_service.get_conversation(user_id=user["_id"], session_id=session_id, limit=500)
    user_count = len(messages)
    total_chars = sum((len(m.get("message", "")) + len(m.get("response", ""))) for m in messages)
    est_tokens = round(total_chars / 4)

    return {
        "sessionId": session_id,
        "title": session.get("title", ""),
        "pinned": session.get("pinned", False),
        "totalMessages": user_count * 2,
        "totalUserPrompts": user_count,
        "estimatedTokens": est_tokens,
        "averageConfidence": 0.98,
        "createdAt": session.get("createdAt"),
        "updatedAt": session.get("updatedAt"),
    }

@router.get("/{session_id}/export")
async def export_session(
    session_id: str,
    format: str = Query("json", alias="format"),
    user: Dict[str, Any] = Depends(get_current_user)
):
    session = await chat_service.get_session(user_id=user["_id"], session_id=session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    messages = await chat_service.get_conversation(user_id=user["_id"], session_id=session_id, limit=500)
    
    fmt = format.lower()
    if fmt in ["md", "markdown"]:
        title = session.get("title", "Export")
        md = f"# Transcript: {title}\n*Exported on {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}*\n\n---\n\n"
        for m in messages:
            md += f"### 👤 User\n{m.get('message', '')}\n\n### 🤖 Aura AI\n{m.get('response', '')}\n\n---\n\n"
        filename = f"{title.replace(' ', '_')}.md"
        headers = {"Content-Disposition": f'attachment; filename="{filename}"'}
        return Response(content=md, media_type="text/markdown", headers=headers)
    
    return {
        "session": session,
        "messages": messages,
    }
