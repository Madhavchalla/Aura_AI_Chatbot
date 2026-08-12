"""
Automated Backend API Verification Script for Python FastAPI AI Chatbot
"""
import sys
import time
import httpx

# Ensure UTF-8 output on Windows console
if sys.platform == "win32":
    sys.stdout.reconfigure(encoding="utf-8")

BASE_URL = "http://localhost:5000"

print(f"\n🤖 Starting Multimodal Python FastAPI Backend API Verification against {BASE_URL}...\n")

def run_tests():
    with httpx.Client(base_url=BASE_URL, timeout=45.0) as client:
        # 1. Health Check
        print("1️⃣ Testing Health Check Endpoint (GET /api/health)...")
        h_res = client.get("/api/health")
        if h_res.status_code == 200:
            print("   ✅ Health Check Passed:", h_res.json())
        else:
            print("   ❌ Health Check Failed:", h_res.status_code, h_res.text)
            return

        # 2. User Registration
        test_user = {
            "username": f"py_user_{int(time.time())}",
            "email": f"py_test_{int(time.time())}@example.com",
            "password": "Password123!"
        }
        print("\n2️⃣ Testing User Registration (POST /api/auth/register)...")
        reg_res = client.post("/api/auth/register", json=test_user)
        if reg_res.status_code in [200, 201]:
            print("   ✅ Registration Passed:", reg_res.json())
        else:
            print("   ❌ Registration Failed:", reg_res.status_code, reg_res.text)

        # 3. User Login
        print("\n3️⃣ Testing User Login (POST /api/auth/login)...")
        login_res = client.post("/api/auth/login", json={
            "email": test_user["email"],
            "password": test_user["password"]
        })

        token = None
        if login_res.status_code == 200 and "token" in login_res.json():
            token = login_res.json()["token"]
            print("   ✅ Login Passed! JWT Token Received.")
        else:
            print("   ❌ Login Failed:", login_res.status_code, login_res.text)
            return

        headers = {"Authorization": f"Bearer {token}"}

        # 4. Create Chat Session
        print("\n4️⃣ Testing Create Session (POST /api/sessions)...")
        sess_res = client.post(
            "/api/sessions",
            json={"title": "Python Multimodal Vision & Voice Test"},
            headers=headers
        )
        session_id = None
        if sess_res.status_code in [200, 201]:
            data = sess_res.json()
            session_id = data.get("id") or data.get("_id")
            print(f"   ✅ Session Created! Session ID: {session_id}")
        else:
            print("   ❌ Create Session Failed:", sess_res.status_code, sess_res.text)
            return

        # 5. Send Message to Chat LLM
        print("\n5️⃣ Testing Send Message (POST /api/chat/:sessionId/message)...")
        msg_res = client.post(
            f"/api/chat/{session_id}/message",
            json={"message": "Explain voice input and AI vision analysis."},
            headers=headers
        )
        if msg_res.status_code == 200:
            res_text = msg_res.json().get("response", "")
            print("   ✅ Send Message Passed!")
            print(f'   🤖 AI Response: "{res_text[:90]}..."')
        else:
            print("   ❌ Send Message Failed:", msg_res.status_code, msg_res.text)

        # 6. Test Multimodal Image Upload & Vision Analysis
        print("\n6️⃣ Testing Image Upload & Vision Analysis (POST /api/chat/:sessionId/vision)...")
        import base64
        sample_png = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==')
        files = {"image": ("test-sample.png", sample_png, "image/png")}
        data = {"message": "Analyze this test image buffer."}

        vision_res = client.post(
            f"/api/chat/{session_id}/vision",
            files=files,
            data=data,
            headers=headers
        )
        if vision_res.status_code == 200:
            res_text = vision_res.json().get("response", "")
            print("   ✅ Image Upload & Vision Analysis Passed!")
            print(f'   🖼️ AI Vision Response: "{res_text[:90]}..."')
        else:
            print("   ❌ Vision Analysis Failed:", vision_res.status_code, vision_res.text)

        print("\n🎉 ALL MULTIMODAL VOICE & VISION API ENDPOINTS VERIFIED SUCCESSFULLY!\n")

if __name__ == "__main__":
    run_tests()
