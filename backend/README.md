# Research Paper Semantic Search System

A powerful backend system that enables semantic search over research papers using AI embeddings and vector similarity.

## Features

- 📄 **PDF Upload**: Upload research papers in PDF format
- 🔍 **Smart Extraction**: Automatically extracts title, authors, and abstract
- 🧠 **Semantic Search**: Natural language queries using AI embeddings
- 💾 **Vector Database**: Persistent storage using ChromaDB
- 🚀 **Fast API**: RESTful API built with FastAPI

## Tech Stack

- **Backend**: FastAPI (Python)
- **Vector Database**: ChromaDB (local, persistent)
- **AI Embeddings**: Sentence Transformers (`all-MiniLM-L6-v2`)
- **PDF Processing**: pypdf with intelligent heuristics

## Installation

### Prerequisites
- Python 3.8 or higher
- pip

### Setup

1. **Create a virtual environment** (recommended):
```bash
python -m venv venv
venv\Scripts\activate  # On Windows
# source venv/bin/activate  # On Linux/Mac
```

2. **Install dependencies**:
```bash
pip install -r requirements.txt
```

Note: First installation will download the embedding model (~80MB), which may take a few minutes.

## Usage

### Start the Server

```bash
uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000`

### API Documentation

Once the server is running, visit:
- **Interactive API Docs**: http://localhost:8000/docs
- **Alternative Docs**: http://localhost:8000/redoc

### API Endpoints

#### 1. Upload a Paper
```bash
POST /upload
Content-Type: multipart/form-data

# Example using curl:
curl -X POST "http://localhost:8000/upload" \
  -F "file=@path/to/paper.pdf"
```

**Response**:
```json
{
  "success": true,
  "message": "Paper 'Title of Paper' uploaded successfully",
  "paper_id": "uuid-here",
  "metadata": {
    "title": "Paper Title",
    "authors": "Author Names",
    "abstract": "Paper abstract...",
    "filename": "paper.pdf"
  }
}
```

#### 2. Search Papers
```bash
GET /search?q=your+query&top_k=5

# Example:
curl "http://localhost:8000/search?q=papers%20about%20cloud%20computing&top_k=5"
```

**Response**:
```json
{
  "query": "papers about cloud computing",
  "results": [
    {
      "title": "Cloud Computing Architecture",
      "authors": "John Doe, Jane Smith",
      "abstract": "This paper discusses...",
      "filename": "cloud_paper.pdf",
      "similarity_score": 0.85
    }
  ],
  "total_results": 1
}
```

#### 3. Get Statistics
```bash
GET /stats

# Example:
curl "http://localhost:8000/stats"
```

**Response**:
```json
{
  "total_papers": 10,
  "status": "operational"
}
```

#### 4. Reset Database (Development Only)
```bash
DELETE /reset
```

## Testing

Use the provided test script:

```bash
python test_api.py
```

This will:
1. Check if the server is running
2. Upload a sample PDF (if provided)
3. Perform test searches
4. Display results

## Project Structure

```
.
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI application and endpoints
│   ├── schemas.py           # Pydantic models
│   └── services/
│       ├── __init__.py
│       ├── pdf_parser.py    # PDF metadata extraction
│       └── vector_store.py  # ChromaDB and embeddings
├── chroma_db/               # Vector database storage (auto-created)
├── requirements.txt         # Python dependencies
├── test_api.py             # Test script
└── README.md               # This file
```

## How It Works

1. **Upload**: When you upload a PDF, the system:
   - Extracts text from the PDF
   - Uses heuristics to identify title, authors, and abstract
   - Generates an AI embedding from the title + abstract
   - Stores the embedding and metadata in ChromaDB

2. **Search**: When you search:
   - Your query is converted to an AI embedding
   - ChromaDB finds papers with similar embeddings (cosine similarity)
   - Results are ranked by similarity score

## Example Queries

- "papers about machine learning"
- "research on neural networks"
- "cloud computing security"
- "natural language processing techniques"
- "deep learning for computer vision"

## Notes

- **First Run**: The first time you start the server, it will download the embedding model (~80MB)
- **PDF Parsing**: The system uses heuristics to extract metadata. Accuracy depends on PDF structure
- **Local Storage**: All data is stored locally in the `chroma_db/` directory
- **No API Keys**: Everything runs locally, no external API keys needed

## Troubleshooting

### Server won't start
- Make sure you've activated the virtual environment
- Check that all dependencies are installed: `pip install -r requirements.txt`

### PDF upload fails
- Ensure the file is a valid PDF
- Check that the PDF contains extractable text (not just images)

### Search returns no results
- Make sure you've uploaded at least one paper
- Try broader search terms

## Future Enhancements

- Support for more document formats (DOCX, TXT)
- Batch upload functionality
- Advanced filtering (by author, year, etc.)
- Full-text search in addition to semantic search
- User authentication and multi-tenancy

## License

MIT License
