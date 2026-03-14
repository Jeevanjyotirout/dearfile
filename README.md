# DearFile.com

> The ultimate all-in-one document processing platform - Better, faster, and more powerful than iLovePDF.

## 🚀 Features

### Document Conversion
- PDF ↔ Word, Excel, PowerPoint, CSV, HTML, TXT, EPUB
- Image ↔ PDF, PNG ↔ JPG
- Batch conversion support

### PDF Editing
- Edit, add, delete text
- Highlight, annotate, add shapes
- Merge, split, extract, reorder pages
- Add watermarks, page numbers

### Compression
- PDF compression with multiple levels
- Image optimization
- Batch compression

### Security
- Password protection
- PDF encryption/decryption
- Digital signatures
- Redaction tools

### OCR & AI
- Scanned PDF to text
- Multi-language OCR (English, Hindi, Chinese, Spanish, French)
- AI document summarization
- AI table extraction
- AI document chat

### Workflow Automation
- Visual workflow builder
- Custom processing pipelines
- Batch operations

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend                             │
│              Next.js 14 + TypeScript + Tailwind            │
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────────┐
│                    API Gateway                              │
│              Node.js + Express + Rate Limiting             │
└──────┬───────────────┬───────────────┬───────────────┬─────┘
       │               │               │               │
┌──────▼─────┐  ┌──────▼─────┐  ┌──────▼─────┐  ┌──────▼─────┐
│   PDF      │  │    OCR     │  │ Compress   │  │    AI      │
│ Processor  │  │  Service   │  │  Service   │  │  Service   │
│  (Python)  │  │  (Python)  │  │  (Python)  │  │  (Python)  │
└────────────┘  └────────────┘  └────────────┘  └────────────┘
       │               │               │               │
       └───────────────┴───────────────┴───────────────┘
                       │
┌──────────────────────▼──────────────────────────────────────┐
│              Storage & Queue Layer                          │
│         AWS S3 + Redis + PostgreSQL + Elasticsearch        │
└─────────────────────────────────────────────────────────────┘
```

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, TypeScript, TailwindCSS, Framer Motion
- **Backend**: Node.js, Express, FastAPI
- **Processing**: Python, PDF-lib, Tesseract OCR, LibreOffice
- **Queue**: Redis + BullMQ
- **Storage**: AWS S3
- **Database**: PostgreSQL
- **Search**: Elasticsearch
- **Deployment**: Docker, Kubernetes, AWS

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.11+
- Docker & Docker Compose
- Redis
- PostgreSQL

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/dearfile.git
cd dearfile

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env

# Start with Docker
docker-compose -f infrastructure/docker/docker-compose.yml up -d

# Or start development servers
npm run dev
```

## 📁 Project Structure

```
dearfile/
├── frontend/           # Next.js frontend application
├── backend/
│   ├── api-gateway/   # Main API gateway
│   ├── services/      # Microservices
│   │   ├── pdf-processor/
│   │   ├── ocr-service/
│   │   ├── compress-service/
│   │   ├── ai-service/
│   │   └── converter-service/
├── shared/            # Shared types and utilities
├── infrastructure/    # Docker, K8s, Terraform configs
└── docs/             # Documentation
```

## 📝 License

MIT License - see LICENSE file for details.

## 🤝 Contributing

Contributions are welcome! Please read our contributing guidelines first.

## 📧 Contact

- Website: https://dearfile.com
- Email: support@dearfile.com
- Twitter: @dearfile
