import asyncio
import base64
from typing import List, Dict, Any, Optional, AsyncGenerator
import httpx
from fastapi import HTTPException
from app import config
from app.utils.logger import logger

DEFAULT_SYSTEM_PROMPT = "You are an intelligent, highly knowledgeable, detailed, and helpful AI Assistant. Provide thorough, comprehensive, and complete answers to user questions."
FALLBACK_GEMINI_MODELS = ["gemini-flash-latest", "gemini-3.6-flash", "gemini-pro-latest"]

async def call_llm(
    messages: List[Dict[str, Any]],
    system_prompt: Optional[str] = None,
    image_bytes: Optional[bytes] = None,
    mime_type: Optional[str] = None,
    user_id: Optional[str] = None,
    session_id: Optional[str] = None,
) -> Dict[str, Any]:
    provider = config.LLM_PROVIDER.lower()
    effective_system_prompt = system_prompt or DEFAULT_SYSTEM_PROMPT

    if provider == "openai":
        if not config.OPENAI_API_KEY:
            raise HTTPException(
                status_code=400,
                detail="Missing API key for provider OpenAI (OPENAI_API_KEY). Set environment variable."
            )
        
        formatted_messages = [{"role": "system", "content": effective_system_prompt}]
        for idx, m in enumerate(messages):
            role = m.get("role", "user")
            content = m.get("content", "")
            
            if idx == len(messages) - 1 and image_bytes and mime_type:
                base64_img = base64.b64encode(image_bytes).decode("utf-8")
                formatted_messages.append({
                    "role": "user",
                    "content": [
                        {"type": "text", "text": content or "Describe and analyze this image."},
                        {"type": "image_url", "image_url": {"url": f"data:{mime_type};base64,{base64_img}"}}
                    ]
                })
            else:
                formatted_messages.append({"role": role, "content": content})

        url = "https://api.openai.com/v1/chat/completions"
        payload = {
            "model": config.OPENAI_MODEL or "gpt-4o-mini",
            "messages": formatted_messages,
            "temperature": 0.7,
            "max_tokens": 2048,
        }
        headers = {
            "Authorization": f"Bearer {config.OPENAI_API_KEY}",
            "Content-Type": "application/json",
        }

        async with httpx.AsyncClient(timeout=15.0) as client:
            res = await client.post(url, json=payload, headers=headers)
            if res.status_code != 200:
                raise HTTPException(status_code=res.status_code, detail=f"OpenAI API Error: {res.text}")
            data = res.json()
            choice = data.get("choices", [{}])[0]
            content = choice.get("message", {}).get("content", "")
            confidence = 0.9 if choice.get("finish_reason") == "stop" else 0.7
            return {
                "text": content.strip(),
                "confidence": confidence,
                "usage": data.get("usage", {})
            }

    elif provider == "gemini":
        api_keys = config.GEMINI_API_KEYS
        if not api_keys or not api_keys[0]:
            raise HTTPException(
                status_code=400,
                detail="Missing API key for provider Gemini (GEMINI_API_KEY). Set environment variable."
            )

        contents = []
        for m in messages:
            role = "model" if m.get("role") == "assistant" else "user"
            contents.append({
                "role": role,
                "parts": [{"text": m.get("content", "Analyze this image.")}]
            })

        if image_bytes and mime_type:
            base64_data = base64.b64encode(image_bytes).decode("utf-8")
            if contents:
                contents[-1]["parts"].append({
                    "inlineData": {
                        "mimeType": mime_type,
                        "data": base64_data
                    }
                })

        payload = {
            "systemInstruction": {
                "parts": [{"text": effective_system_prompt}]
            },
            "contents": contents,
            "generationConfig": {
                "temperature": 0.7,
                "maxOutputTokens": 2048,
            }
        }

        # Valid active Gemini models in working priority order
        raw_models = [
            config.GEMINI_MODEL, 
            "gemini-flash-latest", 
            "gemini-3.6-flash", 
            "gemini-flash-lite-latest", 
            "gemini-pro-latest", 
            "gemini-2.5-flash",
            "gemini-1.5-flash", 
            "gemini-2.0-flash"
        ]
        models_to_try = []
        for m in raw_models:
            if m and m not in models_to_try:
                models_to_try.append(m)
        if not models_to_try:
            models_to_try = ["gemini-flash-latest", "gemini-3.6-flash"]

        last_error = None

        # 🔄 Multi-API Key Failover & Model Rotation Loop with Exponential Backoff
        async with httpx.AsyncClient(timeout=20.0) as client:
            for key_idx, api_key in enumerate(api_keys):
                for model in models_to_try:
                    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"

                    for attempt in range(2):  # Up to 2 retries per model if rate-limited
                        try:
                            res = await client.post(url, json=payload, headers={"Content-Type": "application/json"})
                            if res.status_code == 200:
                                data = res.json()
                                candidate = data.get("candidates", [{}])[0]
                                parts = candidate.get("content", {}).get("parts", [])
                                content_text = "\n".join([p.get("text", "") for p in parts]).strip()
                                confidence = 0.95 if candidate.get("finishReason") == "STOP" else 0.7
                                return {
                                    "text": content_text or "No text generated.",
                                    "confidence": confidence,
                                    "usage": data.get("usageMetadata", {})
                                }

                            status = res.status_code
                            last_error = f"Status {status}: {res.text}"
                            
                            if status == 429:
                                logger.warn(f"Gemini API Key #{key_idx+1} Rate-Limited (429) on model '{model}'. Retrying with backoff...")
                                await asyncio.sleep(1.2 * (attempt + 1))
                                continue  # Retry this model or move to next
                            else:
                                # For other non-200 status codes (e.g. 400/404), break attempt loop to try next model
                                logger.warn(f"Gemini API model '{model}' returned status {status}: {res.text[:120]}")
                                break
                        except Exception as e:
                            last_error = str(e)
                            await asyncio.sleep(0.5)

        raise HTTPException(
            status_code=503,
            detail=f"Gemini API call failed after retries across keys & models: {last_error}"
        )

    else:
        raise HTTPException(status_code=400, detail=f"Unsupported LLM provider: {provider}")

async def stream_llm_response(
    messages: List[Dict[str, Any]],
    system_prompt: Optional[str] = None,
) -> AsyncGenerator[str, None]:
    result = await call_llm(messages=messages, system_prompt=system_prompt)
    text = result["text"]
    
    words = text.split(" ")
    chunk_size = 3
    for i in range(0, len(words), chunk_size):
        group = words[i:i + chunk_size]
        chunk = (" " if i > 0 else "") + " ".join(group)
        yield chunk
        await asyncio.sleep(0.005)
