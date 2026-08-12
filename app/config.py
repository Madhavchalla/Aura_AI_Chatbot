import os
from pathlib import Path
from dotenv import load_dotenv

# Load .env file
env_file = ".env.test" if os.getenv("NODE_ENV") == "test" else ".env"
env_path = Path.cwd() / env_file
if env_path.exists():
    load_dotenv(dotenv_path=env_path)
else:
    load_dotenv()

def get_env(key: str, default: str = None, required: bool = False) -> str:
    val = os.getenv(key, default)
    if required and not val:
        raise ValueError(f"Missing required environment variable: {key}")
    return val

PORT = int(os.getenv("PORT", 5000))
NODE_ENV = os.getenv("NODE_ENV", "development")
MONGODB_URI = get_env("MONGODB_URI", default="mongodb://localhost:27017/AI_Chatbot")
JWT_SECRET = get_env("JWT_SECRET", default="secret-key")
JWT_EXPIRES_IN = os.getenv("JWT_EXPIRES_IN", "1d")

AES_KEY = get_env("AES_KEY", required=False)
AES_IV = get_env("AES_IV", required=False)

LLM_PROVIDER = os.getenv("LLM_PROVIDER", "openai")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GEMINI_API_KEYS_RAW = os.getenv("GEMINI_API_KEYS", GEMINI_API_KEY)
GEMINI_API_KEYS = [k.strip() for k in GEMINI_API_KEYS_RAW.split(",") if k.strip()] or [GEMINI_API_KEY]
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-flash-latest")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")

GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID", "")
GOOGLE_CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET", "")

RATE_LIMIT_WINDOW_MS = int(os.getenv("RATE_LIMIT_WINDOW_MS", 60000))
RATE_LIMIT_MAX = int(os.getenv("RATE_LIMIT_MAX", 100))
