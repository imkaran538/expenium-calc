import os, tempfile, whisper
from fastapi import FastAPI, UploadFile
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()
app.add_middleware(CORSMiddleware,
    allow_origins=["https://expenium-calc.vercel.app"],
    allow_methods=["POST"], allow_headers=["*"])
model = whisper.load_model("base")

@app.post("/transcribe")
def transcribe(file: UploadFile):
    fd, path = tempfile.mkstemp(suffix=".m4a")
    with os.fdopen(fd, "wb") as f:
        f.write(file.file.read())
    # the file is closed here, so ffmpeg can open it
    try:
        result = model.transcribe(path, fp16=False, language="en")
        return {"text": result["text"]}
    finally:
        os.remove(path)
