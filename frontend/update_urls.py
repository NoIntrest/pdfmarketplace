import os
import glob

def process_file(filepath):
    with open(filepath, 'r') as f:
        content = f.read()
    
    # Simple replacement
    new_content = content.replace(
        'process.env.NEXT_PUBLIC_API_BASE_URL || "/api/v1"',
        'process.env.NEXT_PUBLIC_API_BASE_URL || "https://pdfmarketplace-backend.vercel.app/api/v1"'
    ).replace(
        'process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1"',
        'process.env.NEXT_PUBLIC_API_BASE_URL ?? "https://pdfmarketplace-backend.vercel.app/api/v1"'
    ).replace(
        'process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000/api/v1"',
        'process.env.NEXT_PUBLIC_API_BASE_URL ?? "https://pdfmarketplace-backend.vercel.app/api/v1"'
    )
    
    if new_content != content:
        with open(filepath, 'w') as f:
            f.write(new_content)
        print(f"Updated {filepath}")

for root, _, files in os.walk("src"):
    for file in files:
        if file.endswith(('.tsx', '.ts')):
            process_file(os.path.join(root, file))

