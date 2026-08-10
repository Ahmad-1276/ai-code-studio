from pydantic import BaseModel
from typing import Optional, List, Union
from enum import Enum


class MessageRole(str, Enum):
    USER = "user"
    ASSISTANT = "assistant"
    SYSTEM = "system"


class ContentPart(BaseModel):
    type: str
    text: Optional[str] = None
    image_url: Optional[dict] = None


class ChatMessage(BaseModel):
    role: MessageRole | str
    content: Union[str, List[ContentPart]]


class ChatRequest(BaseModel):
    messages: List[ChatMessage]
    model: Optional[str] = None
    temperature: Optional[float] = 0.7
    max_tokens: Optional[int] = 2048


class ChatResponse(BaseModel):
    content: str
    model: str
    usage: Optional[dict] = None


class ModelInfo(BaseModel):
    id: str
    provider: str
    name: str
    context_length: int
    free: bool


class ExecuteRequest(BaseModel):
    code: str
    language: str
    timeout: Optional[int] = 10


class ExecuteResponse(BaseModel):
    output: str
    error: Optional[str] = None
    exit_code: int
    duration_ms: float


class CompleteRequest(BaseModel):
    code: str
    cursor_line: int
    cursor_column: int
    language: str
    max_tokens: Optional[int] = 100


class CompleteResponse(BaseModel):
    completion: str
    model: str
