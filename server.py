import tempfile, whisper
from fastapi import FastAPI, UploadFile
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()
app.add_middleware(CORSMiddleware,
    allow_origins=["https://YOUR-APP.vercel.app"],
    allow_methods=["POST"], allow_headers=["*"])
model = whisper.load_model("base")

@app.post("/transcribe")
def transcribe(file: UploadFile):
    with tempfile.NamedTemporaryFile(suffix=".webm") as f:
        f.write(file.file.read())
        f.flush()
        return {"text": model.transcribe(f.name, fp16=False)["text"]}