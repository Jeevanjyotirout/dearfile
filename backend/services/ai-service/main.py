import os
import io
import tempfile
import logging
from typing import List, Optional, Dict, Any
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import JSONResponse, StreamingResponse
from pydantic import BaseModel, Field
import uvicorn
import boto3
from botocore.exceptions import ClientError
from PyPDF2 import PdfReader
import pdfplumber
import openai
import anthropic

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="DearFile AI Service",
    description="AI-powered document intelligence microservice for DearFile",
    version="1.0.0",
)

# S3 client
s3_client = boto3.client(
    's3',
    aws_access_key_id=os.getenv('AWS_ACCESS_KEY_ID'),
    aws_secret_access_key=os.getenv('AWS_SECRET_ACCESS_KEY'),
    region_name=os.getenv('AWS_REGION', 'us-east-1')
)

BUCKET_NAME = os.getenv('AWS_S3_BUCKET', 'dearfile-uploads')

# AI clients
openai_client = openai.OpenAI(api_key=os.getenv('OPENAI_API_KEY'))
anthropic_client = anthropic.Anthropic(api_key=os.getenv('ANTHROPIC_API_KEY'))

DEFAULT_MODEL = os.getenv('DEFAULT_AI_MODEL', 'claude-3-sonnet-20240229')


class SummarizeRequest(BaseModel):
    file_key: str
    length: str = Field(default="medium", pattern="^(short|medium|long)$")
    focus: str = Field(default="general", pattern="^(general|key_points|executive)$")
    model: str = DEFAULT_MODEL


class ChatRequest(BaseModel):
    file_key: str
    question: str
    chat_history: List[Dict[str, str]] = Field(default_factory=list)
    model: str = DEFAULT_MODEL


class ExtractDataRequest(BaseModel):
    file_key: str
    schema: Dict[str, Any]
    model: str = DEFAULT_MODEL


class TranslateRequest(BaseModel):
    file_key: str
    target_language: str
    model: str = DEFAULT_MODEL


def download_from_s3(key: str, local_path: str):
    """Download file from S3"""
    try:
        s3_client.download_file(BUCKET_NAME, key, local_path)
        logger.info(f"Downloaded {key} from S3")
    except ClientError as e:
        logger.error(f"Error downloading from S3: {e}")
        raise HTTPException(status_code=404, detail="File not found in storage")


def extract_text_from_pdf(file_path: str) -> str:
    """Extract text from PDF"""
    text = ""
    try:
        with pdfplumber.open(file_path) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n\n"
    except Exception as e:
        logger.error(f"Error extracting text with pdfplumber: {e}")
        # Fallback to PyPDF2
        try:
            reader = PdfReader(file_path)
            for page in reader.pages:
                text += page.extract_text() + "\n\n"
        except Exception as e2:
            logger.error(f"Error extracting text with PyPDF2: {e2}")
            raise

    return text


def truncate_text(text: str, max_tokens: int = 100000) -> str:
    """Truncate text to fit within token limits"""
    # Rough estimate: 1 token ≈ 4 characters
    max_chars = max_tokens * 4
    if len(text) > max_chars:
        return text[:max_chars] + "\n\n[Content truncated due to length]"
    return text


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "ai-service",
        "models": ["claude-3-opus", "claude-3-sonnet", "gpt-4", "gpt-3.5-turbo"]
    }


@app.post("/summarize")
async def summarize_document(request: SummarizeRequest):
    """Generate AI summary of document"""
    try:
        with tempfile.TemporaryDirectory() as temp_dir:
            # Download file
            input_path = os.path.join(temp_dir, "input.pdf")
            download_from_s3(request.file_key, input_path)

            # Extract text
            text = extract_text_from_pdf(input_path)
            text = truncate_text(text)

            # Prepare prompt based on focus
            focus_prompts = {
                "general": "Provide a comprehensive summary of the following document:",
                "key_points": "Extract the key points and main takeaways from the following document:",
                "executive": "Provide an executive summary highlighting business implications and action items:"
            }

            length_prompts = {
                "short": "Keep it brief (2-3 paragraphs).",
                "medium": "Provide a moderate length summary (4-5 paragraphs).",
                "long": "Provide a detailed summary covering all major sections."
            }

            prompt = f"""{focus_prompts.get(request.focus, focus_prompts['general'])}

{length_prompts.get(request.length, length_prompts['medium'])}

Document content:
{text}"""

            # Call AI model
            if "claude" in request.model:
                response = anthropic_client.messages.create(
                    model=request.model,
                    max_tokens=2000,
                    messages=[{"role": "user", "content": prompt}]
                )
                summary = response.content[0].text
            else:
                response = openai_client.chat.completions.create(
                    model=request.model,
                    messages=[{"role": "user", "content": prompt}],
                    max_tokens=2000
                )
                summary = response.choices[0].message.content

            return {
                "success": True,
                "summary": summary,
                "model": request.model,
                "document_length": len(text)
            }

    except Exception as e:
        logger.error(f"Summarization error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/chat")
async def chat_with_document(request: ChatRequest):
    """Chat with document using AI"""
    try:
        with tempfile.TemporaryDirectory() as temp_dir:
            # Download file
            input_path = os.path.join(temp_dir, "input.pdf")
            download_from_s3(request.file_key, input_path)

            # Extract text
            text = extract_text_from_pdf(input_path)
            text = truncate_text(text, max_tokens=50000)  # Shorter for chat

            # Build messages
            system_message = f"""You are a helpful assistant analyzing a document. Use the following document content to answer questions:

Document content:
{text}

Answer questions based only on the document content provided above. If the answer is not in the document, say so clearly."""

            messages = [{"role": "system", "content": system_message}]
            messages.extend(request.chat_history)
            messages.append({"role": "user", "content": request.question})

            # Call AI model
            if "claude" in request.model:
                response = anthropic_client.messages.create(
                    model=request.model,
                    max_tokens=2000,
                    messages=messages
                )
                answer = response.content[0].text
            else:
                response = openai_client.chat.completions.create(
                    model=request.model,
                    messages=messages,
                    max_tokens=2000
                )
                answer = response.choices[0].message.content

            return {
                "success": True,
                "answer": answer,
                "model": request.model
            }

    except Exception as e:
        logger.error(f"Chat error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/extract-data")
async def extract_structured_data(request: ExtractDataRequest):
    """Extract structured data from document"""
    try:
        with tempfile.TemporaryDirectory() as temp_dir:
            # Download file
            input_path = os.path.join(temp_dir, "input.pdf")
            download_from_s3(request.file_key, input_path)

            # Extract text
            text = extract_text_from_pdf(input_path)
            text = truncate_text(text)

            # Build extraction prompt
            schema_desc = "\n".join([f"- {k}: {v}" for k, v in request.schema.items()])

            prompt = f"""Extract the following information from the document and return it as JSON:

Fields to extract:
{schema_desc}

Document content:
{text}

Return ONLY valid JSON matching the requested schema."""

            # Call AI model
            if "claude" in request.model:
                response = anthropic_client.messages.create(
                    model=request.model,
                    max_tokens=2000,
                    messages=[{"role": "user", "content": prompt}]
                )
                result = response.content[0].text
            else:
                response = openai_client.chat.completions.create(
                    model=request.model,
                    messages=[{"role": "user", "content": prompt}],
                    max_tokens=2000
                )
                result = response.choices[0].message.content

            # Try to parse JSON from response
            import json
            try:
                # Find JSON in response
                start = result.find('{')
                end = result.rfind('}') + 1
                if start >= 0 and end > start:
                    data = json.loads(result[start:end])
                else:
                    data = json.loads(result)
            except json.JSONDecodeError:
                data = {"raw_response": result}

            return {
                "success": True,
                "data": data,
                "model": request.model
            }

    except Exception as e:
        logger.error(f"Data extraction error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/translate")
async def translate_document(request: TranslateRequest):
    """Translate document content"""
    try:
        with tempfile.TemporaryDirectory() as temp_dir:
            # Download file
            input_path = os.path.join(temp_dir, "input.pdf")
            download_from_s3(request.file_key, input_path)

            # Extract text
            text = extract_text_from_pdf(input_path)
            text = truncate_text(text, max_tokens=25000)  # Limit for translation

            prompt = f"""Translate the following document to {request.target_language}. Maintain the original formatting as much as possible:

{text}"""

            # Call AI model
            if "claude" in request.model:
                response = anthropic_client.messages.create(
                    model=request.model,
                    max_tokens=4000,
                    messages=[{"role": "user", "content": prompt}]
                )
                translation = response.content[0].text
            else:
                response = openai_client.chat.completions.create(
                    model=request.model,
                    messages=[{"role": "user", "content": prompt}],
                    max_tokens=4000
                )
                translation = response.choices[0].message.content

            return {
                "success": True,
                "translation": translation,
                "target_language": request.target_language,
                "model": request.model
            }

    except Exception as e:
        logger.error(f"Translation error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/classify")
async def classify_document(file_key: str, categories: List[str]):
    """Classify document into categories"""
    try:
        with tempfile.TemporaryDirectory() as temp_dir:
            # Download file
            input_path = os.path.join(temp_dir, "input.pdf")
            download_from_s3(file_key, input_path)

            # Extract text
            text = extract_text_from_pdf(input_path)
            text = truncate_text(text, max_tokens=10000)

            categories_str = ", ".join(categories)

            prompt = f"""Classify the following document into one of these categories: {categories_str}

Document content:
{text}

Respond with ONLY the category name."""

            response = anthropic_client.messages.create(
                model="claude-3-haiku-20240307",
                max_tokens=100,
                messages=[{"role": "user", "content": prompt}]
            )

            classification = response.content[0].text.strip()

            return {
                "success": True,
                "classification": classification,
                "confidence": "high" if classification in categories else "low"
            }

    except Exception as e:
        logger.error(f"Classification error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=int(os.getenv("PORT", "8002")),
        reload=os.getenv("ENVIRONMENT") == "development"
    )
