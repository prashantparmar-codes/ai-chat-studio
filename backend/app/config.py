from functools import lru_cache
from pathlib import Path
from typing import Literal

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    ai_provider: Literal["groq", "openai"] = "groq"
    groq_api_key: str = ""
    groq_models: str = "llama-3.3-70b-versatile"
    openai_api_key: str = ""
    openai_models: str = "gpt-4.1-mini,gpt-4.1"
    frontend_origin: str = "http://localhost:5173"
    # Resolve relative to this backend package so Uvicorn's launch directory
    # cannot silently select a different (or nonexistent) .env file.
    model_config = SettingsConfigDict(
        env_file=Path(__file__).resolve().parents[1] / ".env",
        extra="ignore",
    )

    @property
    def models(self) -> list[str]:
        configured_models = self.groq_models if self.ai_provider == "groq" else self.openai_models
        return [model.strip() for model in configured_models.split(",") if model.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
