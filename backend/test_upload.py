import sys

filename = "app/api/endpoints/pdfs.py"
with open(filename, "r") as f:
    original = f.read()

# Let's save a backup
with open(filename + ".bak", "w") as f:
    f.write(original)

# We want to replace:
#     db: AsyncSession = Depends(get_db),
#     current_admin: User = Depends(get_current_admin)
# ):
# with
#     db: AsyncSession = Depends(get_db)
# ):
#     try:

modified = original.replace(
    "    db: AsyncSession = Depends(get_db),\n    current_admin: User = Depends(get_current_admin)\n):\n",
    "    db: AsyncSession = Depends(get_db)\n):\n    try:\n"
)

# Indent the body of the function
parts = modified.split("    try:\n")
body = parts[1]
lines = body.split("\n")
indented_lines = ["        " + line if line.strip() else line for line in lines]
new_body = "\n".join(indented_lines)

# Then add the except block
new_body = new_body.rstrip() + "\n    except Exception as e:\n        import traceback\n        from fastapi.responses import JSONResponse\n        return JSONResponse(status_code=500, content={'detail': str(e), 'traceback': traceback.format_exc()})\n"

with open(filename, "w") as f:
    f.write(parts[0] + "    try:\n" + new_body)

print("Patched")
