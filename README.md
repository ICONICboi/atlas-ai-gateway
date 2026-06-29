# Atlas

Atlas is a Dockerized AI assistant gateway with authentication, safety checks, MongoDB storage, and modes for chat, code generation, document analysis, image generation, and video generation.

## What Docker Runs

Docker Compose runs:

- FastAPI backend
- React frontend served through Nginx
- MongoDB

The local AI model servers are optional external services:

- vLLM on port `8000`
- image diffusion server on port `8010`
- video diffusion server on port `8020`

## Run With Docker

```cmd
docker compose up --build
