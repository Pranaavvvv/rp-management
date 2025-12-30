from fastapi import FastAPI, UploadFile, File, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.schemas import (
    SearchQuery, SearchResponse, SearchResult,
    UploadResponse, PaperMetadata
)
from app.services.pdf_parser import PDFParser
from app.services.vector_store import VectorDBService
from typing import List
import logging
import os
import shutil

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="Research Paper Semantic Search API",
    description="Upload research papers and search them using natural language queries",
    version="1.0.0"
)

# Ensure uploads directory exists
OS_UPLOAD_DIR = "uploads"
os.makedirs(OS_UPLOAD_DIR, exist_ok=True)

# Mount static files for downloads
app.mount("/uploads", StaticFiles(directory=OS_UPLOAD_DIR), name="uploads")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify actual origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize services
vector_db = None


@app.on_event("startup")
async def startup_event():
    """Initialize services on startup"""
    global vector_db
    logger.info("Initializing Vector Database Service...")
    vector_db = VectorDBService()
    logger.info(f"Vector DB initialized. Current paper count: {vector_db.get_collection_count()}")


@app.get("/")
async def root():
    """Root endpoint with API information"""
    return {
        "message": "Research Paper Semantic Search API",
        "version": "1.0.0",
        "endpoints": {
            "upload": "/upload - POST - Upload a research paper PDF",
            "search": "/search - GET - Search papers using natural language",
            "stats": "/stats - GET - Get database statistics",
            "download": "/uploads/{filename} - GET - Download paper"
        }
    }


@app.post("/upload", response_model=UploadResponse)
async def upload_paper(file: UploadFile = File(...)):
    """
    Upload a research paper PDF and extract metadata.
    
    Args:
        file: PDF file to upload
        
    Returns:
        UploadResponse with success status and extracted metadata
    """
    try:
        # Validate file type
        if not file.filename.lower().endswith('.pdf'):
            raise HTTPException(status_code=400, detail="Only PDF files are supported")
        
        # Read file content
        content = await file.read()
        
        if len(content) == 0:
            raise HTTPException(status_code=400, detail="Empty file uploaded")
        
        logger.info(f"Processing file: {file.filename}")

        # Sanitize filename (replace spaces with underscores to avoid URL encoding issues)
        safe_filename = file.filename.replace(" ", "_")

        # Save file to uploads directory
        file_path = os.path.join(OS_UPLOAD_DIR, safe_filename)
        with open(file_path, "wb") as f:
            f.write(content)
        
        # Extract metadata from PDF
        paper_data = PDFParser.extract_paper_data(content, safe_filename)
        
        logger.info(f"Extracted metadata - Title: {paper_data['title'][:50]}...")
        
        # Add to vector database
        paper_id = vector_db.add_paper(paper_data)
        
        logger.info(f"Paper added to database with ID: {paper_id}")
        
        # Create response
        metadata = PaperMetadata(**paper_data)
        
        return UploadResponse(
            success=True,
            message=f"Paper '{paper_data['title']}' uploaded successfully",
            paper_id=paper_id,
            metadata=metadata
        )
        
    except ValueError as e:
        logger.error(f"PDF parsing error: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Upload error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@app.get("/search", response_model=SearchResponse)
async def search_papers(
    q: str = Query(..., description="Search query in natural language"),
    top_k: int = Query(5, ge=1, le=100, description="Number of results to return")
):
    """
    Search for research papers using natural language queries.
    
    Args:
        q: Search query (e.g., "papers about cloud computing")
        top_k: Number of results to return (1-20)
        
    Returns:
        SearchResponse with matching papers
    """
    try:
        if not q or len(q.strip()) == 0:
            raise HTTPException(status_code=400, detail="Query cannot be empty")
        
        logger.info(f"Searching for: {q}")
        
        # Search in vector database
        results = vector_db.search_papers(q, top_k=top_k)
        
        logger.info(f"Found {len(results)} results")
        
        # Convert to response model
        search_results = [SearchResult(**result) for result in results]
        
        return SearchResponse(
            query=q,
            results=search_results,
            total_results=len(search_results)
        )
        
    except Exception as e:
        logger.error(f"Search error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Search failed: {str(e)}")


@app.get("/stats")
async def get_stats():
    """Get database statistics"""
    try:
        count = vector_db.get_collection_count()
        return {
            "total_papers": count,
            "status": "operational"
        }
    except Exception as e:
        logger.error(f"Stats error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.delete("/reset")
async def reset_database():
    """
    Reset the database (delete all papers).
    WARNING: This is destructive and should be protected in production.
    """
    try:
        vector_db.delete_all_papers()
        logger.info("Database reset successfully")
        return {"message": "Database reset successfully", "total_papers": 0}
    except Exception as e:
        logger.error(f"Reset error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


@app.delete("/papers/{paper_id}")
async def delete_paper(paper_id: str):
    """
    Delete a specific paper by ID.
    """
    try:
        # 1. Get paper metadata to find filename
        metadata = vector_db.get_paper_metadata(paper_id)
        if not metadata:
            raise HTTPException(status_code=404, detail="Paper not found")

        filename = metadata.get("filename")

        # 2. Delete file from filesystem
        if filename:
            file_path = os.path.join(OS_UPLOAD_DIR, filename)
            if os.path.exists(file_path):
                try:
                    os.remove(file_path)
                    logger.info(f"Deleted file: {file_path}")
                except Exception as e:
                    logger.error(f"Failed to delete file {file_path}: {e}")
                    # Continue to delete from DB even if file delete fails
            else:
                logger.warning(f"File not found on disk: {file_path}")

        # 3. Delete from database
        vector_db.delete_paper(paper_id)
        logger.info(f"Deleted paper from DB: {paper_id}")

        return {"message": "Paper deleted successfully", "id": paper_id}

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Delete error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
