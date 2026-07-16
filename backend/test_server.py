from fastapi import FastAPI
from fastapi.responses import JSONResponse
import uvicorn

app = FastAPI()
@app.post("/api/v1/test")
def test():
    return JSONResponse(status_code=500, content={"detail": "My custom error"})

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8001)
