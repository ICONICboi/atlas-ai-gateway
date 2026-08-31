# Atlas AI Gateway

Atlas is a local AI gateway with authentication, safety checks, MongoDB-backed storage, and multiple AI modes:

- Chat
- Code generation
- Document analysis
- Image generation
- Video generation

The main application is Dockerized. The model servers are run separately because they depend on GPU, CUDA, VRAM, Hugging Face access, and model-specific setup.

## Project Structure

```text
atlas-ai-gateway/
├── app/                    # FastAPI backend
├── atlas-ui/               # React frontend
├── servers/                # Optional image/video model servers
├── Dockerfile.backend      # Backend Dockerfile
├── docker-compose.yml      # Frontend + backend + MongoDB
├── .dockerignore
├── .gitignore
└── README.md
```

## What Docker Runs

Docker Compose runs:

- React frontend served by Nginx
- FastAPI backend
- MongoDB

Docker Compose does not run the model servers.

Optional model services run separately:

| Service | Port |
|---|---:|
| vLLM text/code/document server | `8000` |
| Image diffusion server | `8010` |
| Video diffusion server | `8020` |

## Default Login

When MongoDB starts for the first time, the backend seeds:

```text
admin / admin123
demo_user / user123
```

## 1. Run Main App With Docker

### Windows CMD

```cmd
cd C:\Users\garvs\Desktop\Internship
docker compose up --build
```

Open:

```text
http://127.0.0.1:5173
```

Backend health:

```text
http://127.0.0.1:9000/health
```

Stop:

```cmd
Ctrl + C
docker compose down
```

### Ubuntu Bash

```bash
cd ~/Internship
docker compose up --build
```

Open:

```text
http://127.0.0.1:5173
```

Backend health:

```text
http://127.0.0.1:9000/health
```

Stop:

```bash
Ctrl + C
docker compose down
```

## 2. Run Backend And Frontend Without Docker

Use this if you want to run the app directly on your machine.

### Windows CMD

#### Backend

```cmd
cd C:\Users\garvs\Desktop\Internship
pip install -r app\requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 9000 --reload
```

#### Frontend

Open another CMD:

```cmd
cd C:\Users\garvs\Desktop\Internship\atlas-ui
npm install
npm run dev
```

Open:

```text
http://127.0.0.1:5173
```

### Ubuntu Bash

#### Backend

```bash
cd ~/Internship
python3 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install -r app/requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 9000 --reload
```

#### Frontend

Open another terminal:

```bash
cd ~/Internship/atlas-ui
npm install
npm run dev
```

Open:

```text
http://127.0.0.1:5173
```

## 3. MongoDB

### Docker MongoDB

If using Docker Compose, MongoDB runs automatically.

Connection string inside Docker backend:

```text
mongodb://mongo:27017
```

Connection string from host machine:

```text
mongodb://localhost:27017
```

### Local MongoDB

If running backend without Docker, install MongoDB Community Server and start it locally.

Default backend connection:

```text
mongodb://localhost:27017
```

## 4. Run vLLM Text Model Server

The backend expects a vLLM OpenAI-compatible server at:

```text
http://127.0.0.1:8000/v1
```

When backend runs in Docker, it uses:

```text
http://host.docker.internal:8000/v1
```

### Windows CMD Using Docker

```cmd
docker run --name atlas-vllm --gpus all ^
  -p 8000:8000 ^
  -v "%USERPROFILE%\.cache\huggingface:/root/.cache/huggingface" ^
  --env HF_TOKEN=%HF_TOKEN% ^
  --env VLLM_ENGINE_READY_TIMEOUT_S=1200 ^
  --env VLLM_MEMORY_PROFILER_ESTIMATE_CUDAGRAPHS=0 ^
  vllm/vllm-openai:latest ^
  Qwen/Qwen2.5-Coder-7B-Instruct-AWQ ^
  --host 0.0.0.0 ^
  --port 8000 ^
  --gpu-memory-utilization 0.80 ^
  --max-model-len 2048 ^
  --enforce-eager
```

Test:

```cmd
curl.exe http://127.0.0.1:8000/v1/models
```

Stop:

```cmd
docker stop atlas-vllm
docker rm atlas-vllm
```

### Ubuntu Bash Using Python Environment

Recommended for Linux GPU systems.

```bash
cd ~
python3.11 -m venv atlas-vllm
source atlas-vllm/bin/activate
pip install --upgrade pip
```

Install PyTorch CUDA build. For CUDA 12.1/12.2 systems, use CUDA 12.1 wheels:

```bash
pip install torch torchvision --index-url https://download.pytorch.org/whl/cu121
```

Install vLLM:

```bash
pip install vllm huggingface_hub
```

Login to Hugging Face if needed:

```bash
hf auth login
```

Run vLLM:

```bash
vllm serve Qwen/Qwen2.5-Coder-7B-Instruct-AWQ \
  --host 0.0.0.0 \
  --port 8000 \
  --gpu-memory-utilization 0.80 \
  --max-model-len 2048 \
  --enforce-eager
```

Test:

```bash
curl http://127.0.0.1:8000/v1/models
```

## 5. Run Image Server

The backend expects image generation at:

```text
http://127.0.0.1:8010/generate
```

Image model used:

```text
stabilityai/sd-turbo
```

### Windows CMD

```cmd
cd C:\Users\garvs\Desktop\Internship
python -m venv atlas-image
atlas-image\Scripts\activate
python -m pip install --upgrade pip
pip install torch torchvision --index-url https://download.pytorch.org/whl/cu121
pip install -r servers\requirements.txt
cd servers
uvicorn image_server:app --host 127.0.0.1 --port 8010
```

Test:

```cmd
curl.exe -X POST http://127.0.0.1:8010/generate -H "Content-Type: application/json" -d "{\"prompt\":\"a futuristic robot writing code\"}"
```

### Ubuntu Bash

```bash
cd ~/Internship
python3.11 -m venv atlas-image
source atlas-image/bin/activate
pip install --upgrade pip
pip install torch torchvision --index-url https://download.pytorch.org/whl/cu121
pip install -r servers/requirements.txt
cd servers
uvicorn image_server:app --host 127.0.0.1 --port 8010
```

Test:

```bash
curl -X POST http://127.0.0.1:8010/generate \
  -H "Content-Type: application/json" \
  -d '{"prompt":"a futuristic robot writing code"}'
```

## 6. Run Video Server

The backend expects video generation at:

```text
http://127.0.0.1:8020/generate
```

Video model used:

```text
cerspense/zeroscope_v2_576w
```

### Windows CMD

```cmd
cd C:\Users\garvs\Desktop\Internship
python -m venv atlas-video
atlas-video\Scripts\activate
python -m pip install --upgrade pip
pip install torch torchvision --index-url https://download.pytorch.org/whl/cu121
pip install -r servers\requirements.txt
cd servers
uvicorn video_server:app --host 127.0.0.1 --port 8020
```

Test:

```cmd
curl.exe -X POST http://127.0.0.1:8020/generate -H "Content-Type: application/json" -d "{\"prompt\":\"a tiny robot walking across a desk\"}"
```

### Ubuntu Bash

```bash
cd ~/Internship
python3.11 -m venv atlas-video
source atlas-video/bin/activate
pip install --upgrade pip
pip install torch torchvision --index-url https://download.pytorch.org/whl/cu121
pip install -r servers/requirements.txt
cd servers
uvicorn video_server:app --host 127.0.0.1 --port 8020
```

Test:

```bash
curl -X POST http://127.0.0.1:8020/generate \
  -H "Content-Type: application/json" \
  -d '{"prompt":"a tiny robot walking across a desk"}'
```

## 7. Python 3.11 + CUDA 12.2 Compatible Setup

Use this on Ubuntu systems where the installed CUDA driver is 12.2 but latest PyTorch expects a newer CUDA version.

Important note: PyTorch wheels bundle their own CUDA runtime. A CUDA 12.1 PyTorch wheel usually works on systems with a compatible newer NVIDIA driver.

### Install Python 3.11

```bash
sudo apt update
sudo apt install -y python3.11 python3.11-venv python3.11-dev git curl
```

### Create Backend Environment

```bash
cd ~/Internship
python3.11 -m venv .venv-backend
source .venv-backend/bin/activate
pip install --upgrade pip
pip install -r app/requirements.txt
```

Run backend:

```bash
python -m uvicorn app.main:app --host 127.0.0.1 --port 9000 --reload
```

### Create vLLM Environment

```bash
cd ~
python3.11 -m venv atlas-vllm
source atlas-vllm/bin/activate
pip install --upgrade pip
pip install torch torchvision --index-url https://download.pytorch.org/whl/cu121
pip install vllm huggingface_hub
```

Run vLLM:

```bash
vllm serve Qwen/Qwen2.5-Coder-7B-Instruct-AWQ \
  --host 0.0.0.0 \
  --port 8000 \
  --gpu-memory-utilization 0.80 \
  --max-model-len 2048 \
  --enforce-eager
```

### Create Image Environment

```bash
cd ~/Internship
python3.11 -m venv atlas-image
source atlas-image/bin/activate
pip install --upgrade pip
pip install torch torchvision --index-url https://download.pytorch.org/whl/cu121
pip install -r servers/requirements.txt
cd servers
uvicorn image_server:app --host 127.0.0.1 --port 8010
```

### Create Video Environment

```bash
cd ~/Internship
python3.11 -m venv atlas-video
source atlas-video/bin/activate
pip install --upgrade pip
pip install torch torchvision --index-url https://download.pytorch.org/whl/cu121
pip install -r servers/requirements.txt
cd servers
uvicorn video_server:app --host 127.0.0.1 --port 8020
```

## 8. Environment Variables

The backend supports these environment variables:

```text
MONGO_URI
MONGO_DB_NAME
VLLM_BASE_URL
VLLM_MODEL
FLUX_BASE_URL
FLUX_MODEL
VIDEO_BASE_URL
VIDEO_MODEL
```

Default local values:

```text
MONGO_URI=mongodb://localhost:27017
MONGO_DB_NAME=atlas_db
VLLM_BASE_URL=http://127.0.0.1:8000/v1
VLLM_MODEL=Qwen/Qwen2.5-Coder-7B-Instruct-AWQ
FLUX_BASE_URL=http://127.0.0.1:8010
FLUX_MODEL=stabilityai/sd-turbo
VIDEO_BASE_URL=http://127.0.0.1:8020
VIDEO_MODEL=cerspense/zeroscope_v2_576w
```

Docker Compose overrides model URLs using:

```text
host.docker.internal
```

This allows the backend container to call model servers running on the host machine.

## 9. Generate Requirements Files

`pipreqs` can generate requirements from imports.

Install:

```bash
pip install pipreqs
```

Generate backend requirements:

```bash
pipreqs app --force --savepath app/requirements.txt
```

Generate server requirements:

```bash
pipreqs servers --force --savepath servers/requirements.txt
```

After using `pipreqs`, manually check that runtime packages are present.

Backend should include:

```txt
fastapi
uvicorn[standard]
httpx
pydantic
python-multipart
pypdf
pymongo
```

Servers should include:

```txt
fastapi
uvicorn[standard]
diffusers
transformers
accelerate
torch
torchvision
imageio
imageio-ffmpeg
safetensors
pydantic
```

## 10. Notes

- Do not upload virtual environments.
- Do not upload model files.
- Do not upload generated images or videos.
- Do not upload `.env` files.
- Start only the model server you need if GPU memory is limited.
- vLLM, image generation, and video generation are external optional services.

Made By
  - Garv Sood (https://github.com/ICONICboi)
  - Vipul Verma (https://github.com/vipul219-lab)
