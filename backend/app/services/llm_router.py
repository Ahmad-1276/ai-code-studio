import os
import httpx
from typing import List, Optional
from dotenv import load_dotenv

from app.models.schemas import ChatMessage, ChatResponse, ModelInfo

load_dotenv()


class LLMRouter:
    """Routes requests to free LLM providers."""

    FREE_MODELS = [
        ModelInfo(
            id="llama-3.3-70b-versatile",
            provider="groq",
            name="Llama 3.3 70B",
            context_length=131072,
            free=True,
        ),
        ModelInfo(
            id="llama-3.1-8b-instant",
            provider="groq",
            name="Llama 3.1 8B",
            context_length=131072,
            free=True,
        ),
        ModelInfo(
            id="openai/gpt-oss-120b",
            provider="groq",
            name="GPT-OSS 120B",
            context_length=131072,
            free=True,
        ),
        ModelInfo(
            id="openai/gpt-oss-20b:free",
            provider="openrouter",
            name="GPT-OSS 20B (OpenRouter)",
            context_length=131072,
            free=True,
        ),
        ModelInfo(
            id="google/gemma-4-26b-a4b-it:free",
            provider="openrouter",
            name="Gemma 4 26B (OpenRouter)",
            context_length=32768,
            free=True,
        ),
        ModelInfo(
            id="nvidia/nemotron-nano-12b-v2-vl:free",
            provider="openrouter",
            name="Nemotron Nano 12B VL - Vision",
            context_length=32768,
            free=True,
        ),
    ]

    def __init__(self):
        self.groq_api_key = os.getenv("GROQ_API_KEY", "")
        self.openrouter_api_key = os.getenv("OPENROUTER_API_KEY", "")
        self._http_client = httpx.AsyncClient(timeout=60.0)

    def get_available_models(self) -> List[ModelInfo]:
        """Return list of available free models based on configured API keys."""
        available = []
        for model in self.FREE_MODELS:
            if model.provider == "groq" and self.groq_api_key:
                available.append(model)
            elif model.provider == "openrouter" and self.openrouter_api_key:
                available.append(model)
        # If no API keys configured, return all for display
        if not available:
            return self.FREE_MODELS
        return available

    async def chat(
        self,
        messages: List[ChatMessage],
        model_id: Optional[str] = None,
        temperature: float = 0.7,
        max_tokens: int = 2048,
    ) -> ChatResponse:
        """Send chat request to appropriate provider."""

        # Select model
        model = self._select_model(model_id)

        if model.provider == "groq":
            return await self._groq_chat(messages, model, temperature, max_tokens)
        elif model.provider == "openrouter":
            return await self._openrouter_chat(
                messages, model, temperature, max_tokens
            )
        else:
            raise ValueError(f"Unknown provider: {model.provider}")

    def _select_model(self, model_id: Optional[str] = None) -> ModelInfo:
        """Select best available model."""
        available = self.get_available_models()

        if model_id:
            for m in available:
                if m.id == model_id:
                    return m

        # Default to first available
        return available[0]

    def _serialize_messages(self, messages: List[ChatMessage]) -> list:
        """Convert ChatMessage objects to API-ready dicts."""
        result = []
        for m in messages:
            if isinstance(m.content, list):
                content = [
                    part.model_dump(exclude_none=True) if hasattr(part, "model_dump") else part
                    for part in m.content
                ]
            else:
                content = m.content
            result.append({"role": m.role, "content": content})
        return result

    async def _groq_chat(
        self,
        messages: List[ChatMessage],
        model: ModelInfo,
        temperature: float,
        max_tokens: int,
    ) -> ChatResponse:
        """Send chat to Groq API."""
        url = "https://api.groq.com/openai/v1/chat/completions"
        headers = {
            "Authorization": f"Bearer {self.groq_api_key}",
            "Content-Type": "application/json",
        }
        payload = {
            "model": model.id,
            "messages": self._serialize_messages(messages),
            "temperature": temperature,
            "max_tokens": max_tokens,
        }

        response = await self._http_client.post(url, headers=headers, json=payload)
        response.raise_for_status()
        data = response.json()

        return ChatResponse(
            content=data["choices"][0]["message"]["content"],
            model=model.id,
            usage=data.get("usage"),
        )

    async def _openrouter_chat(
        self,
        messages: List[ChatMessage],
        model: ModelInfo,
        temperature: float,
        max_tokens: int,
    ) -> ChatResponse:
        """Send chat to OpenRouter API."""
        url = "https://openrouter.ai/api/v1/chat/completions"
        headers = {
            "Authorization": f"Bearer {self.openrouter_api_key}",
            "Content-Type": "application/json",
            "HTTP-Referer": "http://localhost:3000",
            "X-Title": "AI Code Studio",
        }
        payload = {
            "model": model.id,
            "messages": self._serialize_messages(messages),
            "temperature": temperature,
            "max_tokens": max_tokens,
        }

        response = await self._http_client.post(url, headers=headers, json=payload)
        response.raise_for_status()
        data = response.json()

        return ChatResponse(
            content=data["choices"][0]["message"]["content"],
            model=model.id,
            usage=data.get("usage"),
        )

    async def close(self):
        await self._http_client.aclose()


# Singleton instance
llm_router = LLMRouter()
