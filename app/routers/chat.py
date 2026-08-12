import json
from typing import Optional, Dict, Any, List
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Query, status
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

from app.middleware.auth import get_current_user
from app.services import chat_service, llm_service
from app.utils.prompt_safety import is_prompt_injection

router = APIRouter(prefix="/api/chat", tags=["chat"])

class SendMessageSchema(BaseModel):
    message: str
    systemPrompt: Optional[str] = None

class TransformSchema(BaseModel):
    message: str
    action: str

@router.post("/{session_id}/message")
async def send_message(
    session_id: str,
    body: SendMessageSchema,
    user: Dict[str, Any] = Depends(get_current_user)
):
    message = body.message
    if not message or not isinstance(message, str):
        raise HTTPException(status_code=400, detail='Field "message" is required.')

    if is_prompt_injection(message):
        raise HTTPException(status_code=400, detail="Prompt appears to contain unsafe content.")

    history = await chat_service.get_conversation(
        user_id=user["_id"],
        session_id=session_id,
        limit=15
    )

    messages_for_llm = []
    for entry in history:
        messages_for_llm.append({"role": "user", "content": entry.get("message", "")})
        messages_for_llm.append({"role": "assistant", "content": entry.get("response", "")})
    messages_for_llm.append({"role": "user", "content": message})

    llm_res = await llm_service.call_llm(
        messages=messages_for_llm,
        system_prompt=body.systemPrompt,
        user_id=user["_id"],
        session_id=session_id
    )

    response_text = llm_res["text"]
    confidence = llm_res.get("confidence", 0.95)
    usage = llm_res.get("usage", {})

    record = await chat_service.add_message(
        user_id=user["_id"],
        session_id=session_id,
        message=message,
        response=response_text,
        confidence=confidence,
        usage=usage
    )

    record_id = str(record.get("_id") or record.get("id"))
    return {
        "id": record_id,
        "_id": record_id,
        "message": message,
        "response": response_text,
        "confidence": confidence,
        "usage": usage,
        "createdAt": record.get("createdAt"),
    }

@router.post("/{session_id}/stream")
async def stream_message(
    session_id: str,
    body: SendMessageSchema,
    user: Dict[str, Any] = Depends(get_current_user)
):
    message = body.message
    if not message or not isinstance(message, str):
        raise HTTPException(status_code=400, detail='Field "message" is required.')

    if is_prompt_injection(message):
        raise HTTPException(status_code=400, detail="Unsafe content detected.")

    history = await chat_service.get_conversation(
        user_id=user["_id"],
        session_id=session_id,
        limit=15
    )

    messages_for_llm = []
    for entry in history:
        messages_for_llm.append({"role": "user", "content": entry.get("message", "")})
        messages_for_llm.append({"role": "assistant", "content": entry.get("response", "")})
    messages_for_llm.append({"role": "user", "content": message})

    async def sse_generator():
        full_text = ""
        try:
            llm_res = await llm_service.call_llm(
                messages=messages_for_llm,
                system_prompt=body.systemPrompt
            )
            response_text = llm_res["text"]
            confidence = llm_res.get("confidence", 0.95)
            usage = llm_res.get("usage", {})

            # Stream chunks
            chunks = response_text.split(" ")
            for idx, chunk_text in enumerate(chunks):
                token = chunk_text if idx == 0 else " " + chunk_text
                full_text += token
                data_str = json.dumps({"token": token})
                yield f"data: {data_str}\n\n"

            # Save final message
            record = await chat_service.add_message(
                user_id=user["_id"],
                session_id=session_id,
                message=message,
                response=full_text,
                confidence=confidence,
                usage=usage
            )

            record_id = str(record.get("_id") or record.get("id"))
            done_str = json.dumps({"done": True, "id": record_id})
            yield f"data: {done_str}\n\n"
        except Exception as err:
            err_str = json.dumps({"error": str(err)})
            yield f"data: {err_str}\n\n"

    return StreamingResponse(sse_generator(), media_type="text/event-stream")

@router.post("/{session_id}/vision")
async def analyze_image_message(
    session_id: str,
    image: UploadFile = File(None),
    message: Optional[str] = Form("Please analyze this uploaded image in detail."),
    user: Dict[str, Any] = Depends(get_current_user)
):
    if not image:
        raise HTTPException(status_code=400, detail="An image file is required.")

    image_bytes = await image.read()
    mime_type = image.content_type or "image/png"
    file_name = image.filename or "uploaded_image.png"

    history = await chat_service.get_conversation(
        user_id=user["_id"],
        session_id=session_id,
        limit=10
    )

    messages_for_llm = []
    for entry in history:
        messages_for_llm.append({"role": "user", "content": entry.get("message", "")})
        messages_for_llm.append({"role": "assistant", "content": entry.get("response", "")})
    messages_for_llm.append({"role": "user", "content": message})

    llm_res = await llm_service.call_llm(
        messages=messages_for_llm,
        image_bytes=image_bytes,
        mime_type=mime_type,
        user_id=user["_id"],
        session_id=session_id
    )

    response_text = llm_res["text"]
    confidence = llm_res.get("confidence", 0.95)
    usage = llm_res.get("usage", {})

    record = await chat_service.add_message(
        user_id=user["_id"],
        session_id=session_id,
        message=f"[Image Attached: {file_name}] {message}",
        response=response_text,
        confidence=confidence,
        usage=usage
    )

    record_id = str(record.get("_id") or record.get("id"))
    return {
        "id": record_id,
        "_id": record_id,
        "message": message,
        "imageName": file_name,
        "response": response_text,
        "confidence": confidence,
        "usage": usage,
        "createdAt": record.get("createdAt"),
    }

@router.post("/{session_id}/transform")
async def transform_message(
    session_id: str,
    body: TransformSchema,
    user: Dict[str, Any] = Depends(get_current_user)
):
    message = body.message
    action = body.action

    if not message or not action:
        raise HTTPException(status_code=400, detail='Fields "message" and "action" are required.')

    action_lower = action.lower()
    if action_lower == "summarize":
        transform_prompt = f"Provide a concise executive summary:\n\n{message}"
    elif action_lower == "simplify":
        transform_prompt = f"Explain this concept like I am 5 years old (ELI5):\n\n{message}"
    elif action_lower == "rewrite":
        transform_prompt = f"Rewrite this text to sound professional, crisp, and executive-ready:\n\n{message}"
    elif action_lower == "explain":
        transform_prompt = f"Break down and explain the technical architecture of this:\n\n{message}"
    elif action_lower == "translate":
        transform_prompt = f"Translate the following into clear English and Spanish:\n\n{message}"
    else:
        transform_prompt = f"Improve and refine the following text:\n\n{message}"

    llm_res = await llm_service.call_llm(
        messages=[{"role": "user", "content": transform_prompt}]
    )

    return {
        "action": action,
        "original": message,
        "result": llm_res["text"],
        "confidence": llm_res.get("confidence", 0.95),
    }

@router.get("/{session_id}/messages")
async def get_conversation(
    session_id: str,
    limit: int = Query(50, alias="limit"),
    user: Dict[str, Any] = Depends(get_current_user)
):
    messages = await chat_service.get_conversation(
        user_id=user["_id"],
        session_id=session_id,
        limit=limit
    )
    return messages
