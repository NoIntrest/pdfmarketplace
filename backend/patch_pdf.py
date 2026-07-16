import sys

filename = "app/api/endpoints/pdfs.py"
with open(filename, "r") as f:
    lines = f.readlines()

for i, line in enumerate(lines):
    if "async def upload_pdf" in line:
        start_idx = i
        break

# Find the colon at the end of the def
for i in range(start_idx, len(lines)):
    if "):" in lines[i]:
        def_end_idx = i
        break

lines.insert(def_end_idx + 1, "    try:\n")

for i in range(def_end_idx + 2, len(lines)):
    lines[i] = "    " + lines[i]

lines.append("    except Exception as e:\n")
lines.append("        import traceback\n")
lines.append("        traceback.print_exc()\n")
lines.append("        raise\n")

with open(filename, "w") as f:
    f.writelines(lines)
