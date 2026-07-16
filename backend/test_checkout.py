import asyncio
from app.core.supabase import supabase_client

email = "test@example.com"
password = "password123"

try:
    # Try to sign up first
    supabase_client.auth.sign_up({"email": email, "password": password})
except Exception as e:
    pass

try:
    auth_res = supabase_client.auth.sign_in_with_password({"email": email, "password": password})
    token = auth_res.session.access_token
    print("Token length:", len(token))
except Exception as e:
    print("Login failed:", e)
    token = None

import requests

if token:
    headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
    payload = {"items": [{"id": "a3b076ab-73c1-4c4c-afdb-4d7cd1dcf930"}]}
    
    print("--- Direct Backend ---")
    res1 = requests.post("http://127.0.0.1:8000/api/v1/checkout/create-order", json=payload, headers=headers)
    print(res1.status_code)
    print(res1.text)

    print("--- Next.js Proxy ---")
    res2 = requests.post("http://127.0.0.1:3000/api/v1/checkout/create-order", json=payload, headers=headers)
    print(res2.status_code)
    print(res2.text)

