from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from diffusers import AutoPipelineForText2Image
import torch
import uuid
import os

app = FastAPI()

OUTPUT_DIR = "image_outputs"
MODEL_ID = "stabilityai/sd-turbo"

os.makedirs(OUTPUT_DIR, exist_ok=True)
app.mount("/outputs", StaticFiles(directory=OUTPUT_DIR), name="outputs")


class ImageRequest(BaseModel):
    model: str = MODEL_ID
    prompt: str


print("Loading SD-Turbo image model...")
pipe = AutoPipelineForText2Image.from_pretrained(
    MODEL_ID,
    torch_dtype=torch.float16,
)
pipe.to("cuda")
print("Image model loaded.")


@app.get("/")
def home():
    return {"status": "image server running", "model": MODEL_ID}


@app.post("/generate")
def generate(req: ImageRequest):
    image = pipe(
        prompt=req.prompt,
        num_inference_steps=2,
        guidance_scale=0.0,
        height=512,
        width=512,
    ).images[0]

    filename = f"{uuid.uuid4().hex}.png"
    path = os.path.join(OUTPUT_DIR, filename)
    image.save(path)

    return {"image_url": f"http://127.0.0.1:8010/outputs/{filename}"}