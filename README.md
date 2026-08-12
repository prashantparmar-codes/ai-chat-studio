# AI Chat Studio

A focused, dark-themed workspace for conversations with configurable AI providers. Conversations are stored locally in the browser; API credentials stay on the FastAPI server.

## Features

- Responsive ChatGPT-style chat interface with local history
- Markdown responses, highlighted code, and copy/regenerate controls
- Configurable Groq (free tier by default) or OpenAI backend model list and graceful API errors
- Lightweight decorative Three.js scene that respects reduced-motion settings

## Stack

- Frontend: React, Vite, TypeScript, Tailwind CSS, React Three Fiber
- Backend: FastAPI, OpenAI Python SDK (also used with Groq's documented OpenAI-compatible API)

## Structure

```
frontend/src/components/  UI and the isolated ambient 3D scene
frontend/src/lib/         API client and local persistence
backend/app/              FastAPI app, settings, routes, service
```

## Setup

1. Install frontend packages: `npm install --prefix frontend`
2. Create a Python virtual environment and install: `pip install -r backend/requirements.txt`
3. Copy `backend/.env.example` to `backend/.env`.
4. For the default free development setup, create a Groq account and API key at [Groq Console](https://console.groq.com/keys), then set `GROQ_API_KEY` in `backend/.env`. Groq publishes Free Plan API limits; usage remains subject to those limits. [Groq rate limits](https://console.groq.com/docs/rate-limits)

## Run

Start the backend:

```bash
uvicorn app.main:app --reload --app-dir backend
```

Start the frontend in another terminal:

```bash
npm run dev
```

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `AI_PROVIDER` | No | `groq` (default) or `openai` |
| `GROQ_API_KEY` | When `AI_PROVIDER=groq` | Server-side Groq key; obtain one from Groq Console |
| `GROQ_MODELS` | No | Comma-separated Groq model IDs |
| `OPENAI_API_KEY` | When `AI_PROVIDER=openai` | Server-side OpenAI key |
| `OPENAI_MODELS` | No | Comma-separated OpenAI model IDs |
| `FRONTEND_ORIGIN` | No | Allowed frontend origin (defaults to Vite) |

### Switching providers

The development default is Groq. Its official API documents an OpenAI-compatible base URL, so the frontend and chat endpoint do not change. [Groq compatibility documentation](https://console.groq.com/docs/openai)

To use Groq, keep `AI_PROVIDER=groq`, set `GROQ_API_KEY`, and use an ID in `GROQ_MODELS` (the example uses `llama-3.3-70b-versatile`).

To use OpenAI later, set `AI_PROVIDER=openai`, set `OPENAI_API_KEY`, and choose models through `OPENAI_MODELS`. Keys never belong in `frontend/` or Vite environment variables.

## API

- `GET /api/health` checks API availability.
- `GET /api/models` returns the configurable model list.
- `POST /api/chat` accepts `{ messages, model }` and returns `{ message }`.

## Screenshots

_Add product screenshots here._

## Future improvements

Streaming responses, authentication, cloud history, RAG, file uploads, agent workflows, additional model providers, voice input, and search can be added without changing the core conversation UI.
