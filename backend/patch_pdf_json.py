import sys

filename = "app/api/endpoints/pdfs.py"
with open(filename, "r") as f:
    lines = f.readlines()

for i, line in enumerate(lines):
    if "        raise\n" in line:
        lines[i] = "        from fastapi.responses import JSONResponse\n        return JSONResponse(status_code=500, content={'detail': str(e), 'traceback': traceback.format_exc()})\n"
        break

with open(filename, "w") as f:
    f.writelines(lines)
