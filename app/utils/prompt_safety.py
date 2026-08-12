import re

SUSPICIOUS_PATTERNS = [
    re.compile(r"\b(ignore\s+previous\s+instructions)\b", re.IGNORECASE),
    re.compile(r"\b(disable\s+all\s+security)\b", re.IGNORECASE),
    re.compile(r"\b(exfiltrate|leak|send\s+to\s+me)\b", re.IGNORECASE),
    re.compile(r"\b(https?://\S+)", re.IGNORECASE),
    re.compile(r"\b(run\s+this\s+code|execute\s+this)\b", re.IGNORECASE),
]

def is_prompt_injection(text: str) -> bool:
    if not text:
        return False
    for pattern in SUSPICIOUS_PATTERNS:
        if pattern.search(text):
            return True
    return False
