import asyncio
import httpx

async def main():
    async with httpx.AsyncClient() as client:
        # We need a token, let's login
        response = await client.post("http://127.0.0.1:8000/api/v1/users/login", data={"username": "harshakabhi12@gmail.com", "password": "password"})
        if response.status_code != 200:
            print("Login failed:", response.status_code, response.text)
            return
        token = response.json()["access_token"]
        
        # Upload
        files = {
            "pdf_file": ("test.pdf", b"%PDF-1.4...", "application/pdf")
        }
        data = {
            "title": "Test PDF",
            "price": "1.00",
            "categoryId": "some-id" # Need a valid category ID
        }
        
        # Get category first
        cat_res = await client.get("http://127.0.0.1:8000/api/v1/pdfs/categories")
        cats = cat_res.json()
        if not cats:
            print("No categories")
            return
        data["categoryId"] = cats[0]["id"]
        
        up_res = await client.post(
            "http://127.0.0.1:8000/api/v1/pdfs/upload",
            data=data,
            files=files,
            headers={"Authorization": f"Bearer {token}"}
        )
        print(up_res.status_code, up_res.text)

asyncio.run(main())
