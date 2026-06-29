from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from diffusers import DiffusionPipeline, DPMSolverMultistepScheduler
from diffusers.utils import export_to_video
import torch
import uuid
import os

app = FastAPI()

OUTPUT_DIR = "video_outputs"
MODEL_ID = "cerspense/zeroscope_v2_576w"

os.makedirs(OUTPUT_DIR, exist_ok=True)
app.mount("/outputs", StaticFiles(directory=OUTPUT_DIR), name="outputs")


class VideoRequest(BaseModel):
    model: str = MODEL_ID
    prompt: str


print("Loading lightweight video model...")
pipe = DiffusionPipeline.from_pretrained(
    MODEL_ID,
    torch_dtype=torch.float16,
)
pipe.scheduler = DPMSolverMultistepScheduler.from_config(pipe.scheduler.config)
pipe.enable_model_cpu_offload()
print("Video model loaded.")


@app.get("/")
def home():
    return {"status": "video server running", "model": MODEL_ID}


@app.post("/generate")
def generate(req: VideoRequest):
    result = pipe(
        prompt=req.prompt,
        num_inference_steps=12,
        num_frames=12,
        height=320,
        width=576,
    )

    filename = f"{uuid.uuid4().hex}.mp4"
    path = os.path.join(OUTPUT_DIR, filename)
    export_to_video(result.frames[0], path, fps=8)

    return {"video_url": f"http://127.0.0.1:8020/outputs/{filename}"}