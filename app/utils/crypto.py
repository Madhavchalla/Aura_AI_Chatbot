import base64
import hashlib
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
from cryptography.hazmat.primitives import padding
from cryptography.hazmat.backends import default_backend
from app import config

def _get_key_and_iv():
    if not config.AES_KEY or not config.AES_IV:
        raise ValueError("AES_KEY and AES_IV environment variables are required.")
    key = base64.b64decode(config.AES_KEY)
    iv = base64.b64decode(config.AES_IV)
    if len(key) != 32:
        raise ValueError("AES_KEY must be 32 bytes (base64-encoded)")
    if len(iv) != 16:
        raise ValueError("AES_IV must be 16 bytes (base64-encoded)")
    return key, iv

def encrypt_text(plaintext: str) -> str:
    if plaintext is None:
        return ""
    key, iv = _get_key_and_iv()
    padder = padding.PKCS7(128).padder()
    padded_data = padder.update(str(plaintext).encode("utf-8")) + padder.finalize()
    
    cipher = Cipher(algorithms.AES(key), modes.CBC(iv), backend=default_backend())
    encryptor = cipher.encryptor()
    ciphertext = encryptor.update(padded_data) + encryptor.finalize()
    return base64.b64encode(ciphertext).decode("utf-8")

def decrypt_text(ciphertext: str) -> str:
    if not ciphertext:
        return ""
    key, iv = _get_key_and_iv()
    cipher_bytes = base64.b64decode(ciphertext)
    
    cipher = Cipher(algorithms.AES(key), modes.CBC(iv), backend=default_backend())
    decryptor = cipher.decryptor()
    padded_data = decryptor.update(cipher_bytes) + decryptor.finalize()
    
    unpadder = padding.PKCS7(128).unpadder()
    data = unpadder.update(padded_data) + unpadder.finalize()
    return data.decode("utf-8")

def sha256_hash(text: str) -> str:
    return hashlib.sha256(str(text).encode("utf-8")).hexdigest()
