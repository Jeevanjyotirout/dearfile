import os
import tempfile
import logging
from typing import List, Optional
from pathlib import Path

from fastapi import FastAPI, File, UploadFile, HTTPException, BackgroundTasks
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel, Field
import uvicorn
from PyPDF2 import PdfReader, PdfWriter
from pdf2image import convert_from_path
import pikepdf
import img2pdf
from PIL import Image
import boto3
from botocore.exceptions import ClientError

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="DearFile PDF Processor",
    description="PDF processing microservice for DearFile",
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


class MergePDFRequest(BaseModel):
    file_keys: List[str]
    output_filename: str = "merged.pdf"


class SplitPDFRequest(BaseModel):
    file_key: str
    pages: List[int]
    output_filename: str = "split.pdf"


class CompressPDFRequest(BaseModel):
    file_key: str
    quality: str = Field(default="medium", pattern="^(low|medium|high)$")
    output_filename: str = "compressed.pdf"


class ProtectPDFRequest(BaseModel):
    file_key: str
    password: str
    output_filename: str = "protected.pdf"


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


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "service": "pdf-processor"}


@app.post("/merge")
async def merge_pdfs(request: MergePDFRequest):
    """Merge multiple PDFs into one"""
    try:
        with tempfile.TemporaryDirectory() as temp_dir:
            pdf_writer = PdfWriter()

            # Download and merge PDFs
            for key in request.file_keys:
                local_path = os.path.join(temp_dir, os.path.basename(key))
                download_from_s3(key, local_path)

                pdf_reader = PdfReader(local_path)
                for page in pdf_reader.pages:
                    pdf_writer.add_page(page)

            # Save merged PDF
            output_path = os.path.join(temp_dir, request.output_filename)
            with open(output_path, 'wb') as output_file:
                pdf_writer.write(output_file)

            # Upload to S3
            output_key = f"processed/{request.output_filename}"
            url = upload_to_s3(output_path, output_key)

            return {
                "success": True,
                "message": "PDFs merged successfully",
                "output_key": output_key,
                "url": url
            }

    except Exception as e:
        logger.error(f"Error merging PDFs: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/split")
async def split_pdf(request: SplitPDFRequest):
    """Split PDF into multiple pages"""
    try:
        with tempfile.TemporaryDirectory() as temp_dir:
            # Download PDF
            input_path = os.path.join(temp_dir, "input.pdf")
            download_from_s3(request.file_key, input_path)

            # Read PDF
            pdf_reader = PdfReader(input_path)
            pdf_writer = PdfWriter()

            # Add specified pages
            for page_num in request.pages:
                if 0 <= page_num < len(pdf_reader.pages):
                    pdf_writer.add_page(pdf_reader.pages[page_num])

            # Save split PDF
            output_path = os.path.join(temp_dir, request.output_filename)
            with open(output_path, 'wb') as output_file:
                pdf_writer.write(output_file)

            # Upload to S3
            output_key = f"processed/{request.output_filename}"
            url = upload_to_s3(output_path, output_key)

            return {
                "success": True,
                "message": "PDF split successfully",
                "output_key": output_key,
                "url": url
            }

    except Exception as e:
        logger.error(f"Error splitting PDF: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/compress")
async def compress_pdf(request: CompressPDFRequest):
    """Compress PDF file"""
    try:
        with tempfile.TemporaryDirectory() as temp_dir:
            # Download PDF
            input_path = os.path.join(temp_dir, "input.pdf")
            download_from_s3(request.file_key, input_path)

            # Open with pikepdf for compression
            pdf = pikepdf.open(input_path)

            # Set compression level
            if request.quality == "low":
                compress_streams = True
                object_stream_mode = pikepdf.ObjectStreamMode.generate
            elif request.quality == "high":
                compress_streams = True
                object_stream_mode = pikepdf.ObjectStreamMode.generate
            else:  # medium
                compress_streams = True
                object_stream_mode = pikepdf.ObjectStreamMode.preserve

            # Save compressed PDF
            output_path = os.path.join(temp_dir, request.output_filename)
            pdf.save(output_path, compress_streams=compress_streams)
            pdf.close()

            # Upload to S3
            output_key = f"processed/{request.output_filename}"
            url = upload_to_s3(output_path, output_key)

            return {
                "success": True,
                "message": "PDF compressed successfully",
                "output_key": output_key,
                "url": url
            }

    except Exception as e:
        logger.error(f"Error compressing PDF: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/protect")
async def protect_pdf(request: ProtectPDFRequest):
    """Add password protection to PDF"""
    try:
        with tempfile.TemporaryDirectory() as temp_dir:
            # Download PDF
            input_path = os.path.join(temp_dir, "input.pdf")
            download_from_s3(request.file_key, input_path)

            # Open with pikepdf
            pdf = pikepdf.open(input_path)

            # Save with encryption
            output_path = os.path.join(temp_dir, request.output_filename)
            pdf.save(
                output_path,
                encryption=pikepdf.Encryption(
                    owner=request.password,
                    user=request.password,
                    R=6  # AES-256 encryption
                )
            )
            pdf.close()

            # Upload to S3
            output_key = f"processed/{request.output_filename}"
            url = upload_to_s3(output_path, output_key)

            return {
                "success": True,
                "message": "PDF protected successfully",
                "output_key": output_key,
                "url": url
            }

    except Exception as e:
        logger.error(f"Error protecting PDF: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/convert/to-images")
async def pdf_to_images(file_key: str, dpi: int = 200, format: str = "png"):
    """Convert PDF pages to images"""
    try:
        with tempfile.TemporaryDirectory() as temp_dir:
            # Download PDF
            pdf_path = os.path.join(temp_dir, "input.pdf")
            download_from_s3(file_key, pdf_path)

            # Convert to images
            images = convert_from_path(pdf_path, dpi=dpi)

            image_urls = []
            for i, image in enumerate(images):
                image_path = os.path.join(temp_dir, f"page_{i+1}.{format}")
                image.save(image_path, format.upper())

                # Upload to S3
                image_key = f"processed/images/page_{i+1}.{format}"
                url = upload_to_s3(image_path, image_key)
                image_urls.append(url)

            return {
                "success": True,
                "message": "PDF converted to images",
                "images": image_urls,
                "count": len(images)
            }

    except Exception as e:
        logger.error(f"Error converting PDF to images: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/convert/from-images")
async def images_to_pdf(file_keys: List[str], output_filename: str = "converted.pdf"):
    """Convert images to PDF"""
    try:
        with tempfile.TemporaryDirectory() as temp_dir:
            image_paths = []

            # Download images
            for i, key in enumerate(file_keys):
                ext = os.path.splitext(key)[1]
                image_path = os.path.join(temp_dir, f"image_{i}{ext}")
                download_from_s3(key, image_path)
                image_paths.append(image_path)

            # Convert to PDF
            output_path = os.path.join(temp_dir, output_filename)
            with open(output_path, "wb") as f:
                f.write(img2pdf.convert(image_paths))

            # Upload to S3
            output_key = f"processed/{output_filename}"
            url = upload_to_s3(output_path, output_key)

            return {
                "success": True,
                "message": "Images converted to PDF",
                "output_key": output_key,
                "url": url
            }

    except Exception as e:
        logger.error(f"Error converting images to PDF: {e}")
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=int(os.getenv("PORT", "8000")),
        reload=os.getenv("ENVIRONMENT") == "development"
    )
