import os
import io
import tempfile
import logging
from typing import List, Optional, Dict
from pathlib import Path

from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
import uvicorn
import pytesseract
from pdf2image import convert_from_path
from PIL import Image, ImageEnhance
import pikepdf
import boto3
from botocore.exceptions import ClientError
import cv2
import numpy as np

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="DearFile OCR Service",
    description="OCR and text extraction microservice for DearFile",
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

# Supported languages
SUPPORTED_LANGUAGES = {
    'eng': 'English',
    'spa': 'Spanish',
    'fra': 'French',
    'deu': 'German',
    'ita': 'Italian',
    'por': 'Portuguese',
    'rus': 'Russian',
    'chi_sim': 'Chinese (Simplified)',
    'chi_tra': 'Chinese (Traditional)',
    'jpn': 'Japanese',
    'kor': 'Korean',
    'ara': 'Arabic',
    'hin': 'Hindi',
}


class OCRRequest(BaseModel):
    file_key: str
    language: str = Field(default="eng", pattern="^(" + "|".join(SUPPORTED_LANGUAGES.keys()) + ")$")
    searchable: bool = True
    output_format: str = Field(default="pdf", pattern="^(pdf|txt|json)$")


class OCRResponse(BaseModel):
    success: bool
    text: str
    confidence: float
    pages: int
    language: str
    output_key: Optional[str] = None
    url: Optional[str] = None


def download_from_s3(key: str, local_path: str):
    """Download file from S3"""
    try:
        s3_client.download_file(BUCKET_NAME, key, local_path)
        logger.info(f"Downloaded {key} from S3")
    except ClientError as e:
        logger.error(f"Error downloading from S3: {e}")
        raise HTTPException(status_code=404, detail="File not found in storage")


def upload_to_s3(local_path: str, key: str):
    """Upload file to S3"""
    try:
        s3_client.upload_file(local_path, BUCKET_NAME, key)
        logger.info(f"Uploaded {key} to S3")
        return f"https://{BUCKET_NAME}.s3.amazonaws.com/{key}"
    except ClientError as e:
        logger.error(f"Error uploading to S3: {e}")
        raise HTTPException(status_code=500, detail="Failed to upload file")


def preprocess_image(image: Image.Image) -> Image.Image:
    """Preprocess image for better OCR results"""
    # Convert to OpenCV format
    img_array = np.array(image)
    img_cv = cv2.cvtColor(img_array, cv2.COLOR_RGB2BGR)

    # Convert to grayscale
    gray = cv2.cvtColor(img_cv, cv2.COLOR_BGR2GRAY)

    # Denoise
    denoised = cv2.fastNlMeansDenoising(gray, None, 10, 7, 21)

    # Adaptive thresholding
    binary = cv2.adaptiveThreshold(
        denoised, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
        cv2.THRESH_BINARY, 11, 2
    )

    # Convert back to PIL
    return Image.fromarray(binary)


def perform_ocr(image: Image.Image, language: str) -> Dict:
    """Perform OCR on an image"""
    try:
        # Preprocess image
        processed_image = preprocess_image(image)

        # Perform OCR
        data = pytesseract.image_to_data(
            processed_image,
            lang=language,
            output_type=pytesseract.Output.DICT
        )

        # Extract text and confidence
        text_parts = []
        confidences = []

        for i, text in enumerate(data['text']):
            if int(data['conf'][i]) > 30:  # Filter low confidence
                text_parts.append(text)
                confidences.append(int(data['conf'][i]))

        full_text = ' '.join(text_parts)
        avg_confidence = sum(confidences) / len(confidences) if confidences else 0

        return {
            'text': full_text,
            'confidence': avg_confidence,
            'raw_data': data
        }

    except Exception as e:
        logger.error(f"OCR error: {e}")
        raise


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "ocr-service",
        "languages": list(SUPPORTED_LANGUAGES.keys())
    }


@app.get("/languages")
async def get_languages():
    """Get supported OCR languages"""
    return {
        "success": True,
        "languages": SUPPORTED_LANGUAGES
    }


@app.post("/ocr", response_model=OCRResponse)
async def perform_ocr_on_document(request: OCRRequest):
    """Perform OCR on a document"""
    try:
        with tempfile.TemporaryDirectory() as temp_dir:
            # Download file
            input_path = os.path.join(temp_dir, "input")
            download_from_s3(request.file_key, input_path)

            # Determine file type
            file_ext = os.path.splitext(request.file_key)[1].lower()

            all_text = []
            total_confidence = []
            page_count = 0

            if file_ext == '.pdf':
                # Convert PDF to images
                images = convert_from_path(input_path, dpi=300)
                page_count = len(images)

                for i, image in enumerate(images):
                    logger.info(f"Processing page {i+1}/{len(images)}")
                    result = perform_ocr(image, request.language)
                    all_text.append(result['text'])
                    total_confidence.append(result['confidence'])

            elif file_ext in ['.jpg', '.jpeg', '.png', '.tiff', '.bmp']:
                # Process single image
                image = Image.open(input_path)
                result = perform_ocr(image, request.language)
                all_text.append(result['text'])
                total_confidence.append(result['confidence'])
                page_count = 1

            else:
                raise HTTPException(status_code=400, detail="Unsupported file format")

            # Combine text
            full_text = '\n\n'.join(all_text)
            avg_confidence = sum(total_confidence) / len(total_confidence) if total_confidence else 0

            output_key = None
            url = None

            # Generate output if requested
            if request.output_format == "pdf" and request.searchable:
                # Create searchable PDF
                output_path = os.path.join(temp_dir, "searchable.pdf")

                # Use pytesseract to create searchable PDF
                pdf = pytesseract.image_to_pdf_or_hocr(
                    Image.open(input_path) if file_ext != '.pdf' else images[0],
                    lang=request.language,
                    extension='pdf'
                )

                with open(output_path, 'wb') as f:
                    f.write(pdf)

                output_key = f"processed/ocr_{os.path.basename(request.file_key)}"
                url = upload_to_s3(output_path, output_key)

            elif request.output_format == "txt":
                # Save as text file
                output_path = os.path.join(temp_dir, "output.txt")
                with open(output_path, 'w', encoding='utf-8') as f:
                    f.write(full_text)

                output_key = f"processed/{os.path.splitext(os.path.basename(request.file_key))[0]}.txt"
                url = upload_to_s3(output_path, output_key)

            return OCRResponse(
                success=True,
                text=full_text,
                confidence=avg_confidence,
                pages=page_count,
                language=request.language,
                output_key=output_key,
                url=url
            )

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"OCR processing error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/extract-tables")
async def extract_tables(file_key: str, page: Optional[int] = None):
    """Extract tables from PDF or image"""
    try:
        with tempfile.TemporaryDirectory() as temp_dir:
            # Download file
            input_path = os.path.join(temp_dir, "input")
            download_from_s3(file_key, input_path)

            file_ext = os.path.splitext(file_key)[1].lower()

            tables = []

            if file_ext == '.pdf':
                # Convert PDF to images
                images = convert_from_path(input_path, dpi=300)

                for i, image in enumerate(images):
                    if page is not None and i + 1 != page:
                        continue

                    # Convert to OpenCV
                    img_array = np.array(image)
                    img_cv = cv2.cvtColor(img_array, cv2.COLOR_RGB2BGR)

                    # Detect tables
                    gray = cv2.cvtColor(img_cv, cv2.COLOR_BGR2GRAY)
                    thresh = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)[1]

                    # Find contours
                    contours, _ = cv2.findContours(thresh, cv2.RETR_TREE, cv2.CHAIN_APPROX_SIMPLE)

                    page_tables = []
                    for contour in contours:
                        x, y, w, h = cv2.boundingRect(contour)
                        if w > 100 and h > 50:  # Filter small contours
                            page_tables.append({
                                'page': i + 1,
                                'bbox': [x, y, w, h]
                            })

                    tables.extend(page_tables)

            return {
                "success": True,
                "tables_found": len(tables),
                "tables": tables
            }

    except Exception as e:
        logger.error(f"Table extraction error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=int(os.getenv("PORT", "8001")),
        reload=os.getenv("ENVIRONMENT") == "development"
    )
