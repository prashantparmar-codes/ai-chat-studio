from typing import Protocol

from openai import APIConnectionError, APIError, AuthenticationError, OpenAI, RateLimitError

from .config import Settings
from .models import ChatMessage


class ChatServiceError(Exception):
    pass


class ChatProvider(Protocol):
    name: str

    def create_completion(self, messages: list[ChatMessage], model: str) -> str: ...


class OpenAICompatibleProvider:
    def __init__(self, name: str, api_key: str, base_url: str | None = None):
        self.name = name
        self.api_key = api_key
        self.base_url = base_url

    def create_completion(self, messages: list[ChatMessage], model: str) -> str:
        if not self.api_key:
            variable = "GROQ_API_KEY" if self.name == "Groq" else "OPENAI_API_KEY"
            raise ChatServiceError(f"The server is missing its {self.name} API key. Add {variable} to backend/.env.")

        client = OpenAI(api_key=self.api_key, base_url=self.base_url)
        try:
            response = client.chat.completions.create(
                model=model,
                messages=[message.model_dump() for message in messages],
            )
            content = response.choices[0].message.content
            if not content:
                raise ChatServiceError("The model returned an empty response. Please try again.")
            return content
        except AuthenticationError as error:
            raise ChatServiceError(f"The server could not authenticate with {self.name}. Check its API key.") from error
        except RateLimitError as error:
            raise ChatServiceError(f"{self.name} is busy or its API rate limit was reached. Please try again shortly.") from error
        except APIConnectionError as error:
            raise ChatServiceError(f"The server could not reach {self.name}. Please try again shortly.") from error
        except APIError as error:
            raise ChatServiceError(f"{self.name} could not complete this request. Please try again.") from error


def get_provider(settings: Settings) -> ChatProvider:
    if settings.ai_provider == "groq":
        return OpenAICompatibleProvider("Groq", settings.groq_api_key, "https://api.groq.com/openai/v1")
    return OpenAICompatibleProvider("OpenAI", settings.openai_api_key)


def create_completion(messages: list[ChatMessage], model: str, settings: Settings) -> str:
    if model not in settings.models:
        raise ChatServiceError("That model is not available on this server.")
    return get_provider(settings).create_completion(messages, model)
