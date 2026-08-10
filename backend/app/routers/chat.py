import os
import uuid
import tempfile
import subprocess
import shutil
import time
from typing import Optional
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.models.schemas import (
    ChatRequest,
    ChatResponse,
    ExecuteRequest,
    ExecuteResponse,
)
from app.services.llm_router import llm_router

router = APIRouter()


@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """Send a chat message to AI and get response."""
    try:
        response = await llm_router.chat(
            messages=request.messages,
            model_id=request.model,
            temperature=request.temperature,
            max_tokens=request.max_tokens,
        )
        return response
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/models")
async def get_models():
    """Get list of available free models."""
    models = llm_router.get_available_models()
    return [
        {
            "id": m.id,
            "provider": m.provider,
            "name": m.name,
            "context_length": m.context_length,
            "free": m.free,
        }
        for m in models
    ]


class CompleteRequest(BaseModel):
    code: str
    cursor_line: int
    cursor_column: int
    language: str
    max_tokens: Optional[int] = 100


class CompleteResponse(BaseModel):
    completion: str
    model: str


@router.post("/complete", response_model=CompleteResponse)
async def code_complete(request: CompleteRequest):
    """Get AI-powered code completion."""
    try:
        lines = request.code.split('\n')
        before_cursor = '\n'.join(lines[:request.cursor_line])
        current_line = lines[request.cursor_line] if request.cursor_line < len(lines) else ''
        before_cursor_text = before_cursor + '\n' + current_line[:request.cursor_column]

        messages = [
            {
                "role": "system",
                "content": f"You are a code completion assistant. Given the code so far, provide ONLY the completion text that should come next. Do not repeat existing code. Do not add explanations. Just provide the raw completion text that would naturally continue the code.\n\nLanguage: {request.language}",
            },
            {
                "role": "user",
                "content": before_cursor_text,
            },
        ]

        response = await llm_router.chat(
            messages=messages,
            temperature=0.2,
            max_tokens=request.max_tokens,
        )

        return CompleteResponse(
            completion=response.content.strip(),
            model=response.model,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# Supported languages for execution
EXECUTABLE_LANGUAGES = {
    "python": {
        "extension": ".py",
        "command": ["python3"],
    },
    "javascript": {
        "extension": ".js",
        "command": ["node"],
    },
    "typescript": {
        "extension": ".ts",
        "command": ["npx", "ts-node"],
    },
    "bash": {
        "extension": ".sh",
        "command": ["bash"],
    },
    "shell": {
        "extension": ".sh",
        "command": ["bash"],
    },
}


@router.post("/execute", response_model=ExecuteResponse)
async def execute_code(request: ExecuteRequest):
    """Execute code in a sandboxed environment."""
    lang = request.language.lower()

    if lang not in EXECUTABLE_LANGUAGES:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported language: {lang}. Supported: {', '.join(EXECUTABLE_LANGUAGES.keys())}",
        )

    config = EXECUTABLE_LANGUAGES[lang]
    temp_dir = tempfile.mkdtemp(prefix="ai_code_studio_")

    try:
        # Write code to temp file
        file_path = os.path.join(temp_dir, f"code{config['extension']}")
        with open(file_path, "w") as f:
            f.write(request.code)

        # Execute with timeout
        start_time = time.time()

        result = subprocess.run(
            config["command"] + [file_path],
            capture_output=True,
            text=True,
            timeout=request.timeout,
            cwd=temp_dir,
            env={
                **os.environ,
                "PATH": os.environ.get("PATH", "/usr/local/bin:/usr/bin:/bin"),
            },
        )

        duration = (time.time() - start_time) * 1000

        return ExecuteResponse(
            output=result.stdout,
            error=result.stderr if result.stderr else None,
            exit_code=result.returncode,
            duration_ms=round(duration, 2),
        )

    except subprocess.TimeoutExpired:
        return ExecuteResponse(
            output="",
            error=f"Execution timed out after {request.timeout} seconds",
            exit_code=124,
            duration_ms=request.timeout * 1000,
        )
    except FileNotFoundError:
        raise HTTPException(
            status_code=400,
            detail=f"Runtime not found for {lang}. Please install the required runtime.",
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        # Cleanup temp directory
        shutil.rmtree(temp_dir, ignore_errors=True)
