import asyncio
import json
import httpx

async def main():
    async with httpx.AsyncClient() as client:
        # Login
        res = await client.post("https://pdfmarketplace-backend.vercel.app/api/v1/users/login", data={
            "username": "testcheckout@example.com",
            "password": "password123"
        })
        token = res.json()["access_token"]
        
        # Get PDFs to find an ID
        res = await client.get("https://pdfmarketplace-backend.vercel.app/api/v1/pdfs")
        pdfs = res.json()
        pdf_id = pdfs[0]["id"]
        
        # Test checkout
        headers = {
            "Authorization": f"Bearer {token}",
            "Origin": "https://pdfmarketplace-rho.vercel.app",
            "Content-Type": "application/json"
        }
        res = await client.post("https://pdfmarketplace-backend.vercel.app/api/v1/flow/start", json={
            "items": [{"id": pdf_id}]
        }, headers=headers)
        
        print(f"Status: {res.status_code}")
        print(f"Headers: {dict(res.headers)}")
        print(f"Body: {res.text}")

asyncio.run(main())
