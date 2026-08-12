from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from .config import get_settings
from .models import ChatRequest, ChatResponse, ChatMessage
from .services import ChatServiceError, create_completion

settings = get_settings()
app = FastAPI(title="AI Chat Studio API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/api/models")
def models() -> dict[str, list[str]]:
    return {"models": settings.models}


@app.post("/api/chat", response_model=ChatResponse)
def chat(request: ChatRequest) -> ChatResponse:
    try:
        content = create_completion(request.messages, request.model, settings)
        return ChatResponse(message=ChatMessage(role="assistant", content=content))
    except ChatServiceError as error:
        raise HTTPException(status_code=503, detail=str(error)) from error
