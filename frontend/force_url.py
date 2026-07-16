import os

def process_file(filepath):
    with open(filepath, 'r') as f:
        content = f.read()
    
    new_content = content.replace(
        'const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "https://pdfmarketplace-backend.vercel.app/api/v1";',
        'const API_BASE_URL = "https://pdfmarketplace-backend.vercel.app/api/v1";'
    ).replace(
        'const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "https://pdfmarketplace-backend.vercel.app/api/v1";',
        'const API_BASE_URL = "https://pdfmarketplace-backend.vercel.app/api/v1";'
    ).replace(
        'const API_BASE_URL =\n  process.env.API_BASE_URL ??\n  process.env.NEXT_PUBLIC_API_BASE_URL ??\n  "https://pdfmarketplace-backend.vercel.app/api/v1";',
        'const API_BASE_URL = "https://pdfmarketplace-backend.vercel.app/api/v1";'
    ).replace(
        'const API_BASE_URL =\n  process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1";',
        'const API_BASE_URL = "https://pdfmarketplace-backend.vercel.app/api/v1";'
    )
    
    if new_content != content:
        with open(filepath, 'w') as f:
            f.write(new_content)
        print(f"Updated {filepath}")

for root, _, files in os.walk("src"):
    for file in files:
        if file.endswith(('.tsx', '.ts')):
            process_file(os.path.join(root, file))

