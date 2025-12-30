from pydantic import BaseModel
from typing import List, Optional


class PaperMetadata(BaseModel):
    """Extracted metadata from a research paper"""
    title: str
    authors: Optional[str] = None
    abstract: str
    filename: str


class SearchQuery(BaseModel):
    """Search query model"""
    query: str
    top_k: int = 5


class SearchResult(BaseModel):
    """Single search result"""
    id: str
    title: str
    authors: Optional[str]
    abstract: str
    filename: str
    similarity_score: float


class SearchResponse(BaseModel):
    """Response containing search results"""
    query: str
    results: List[SearchResult]
    total_results: int


class UploadResponse(BaseModel):
    """Response after uploading a paper"""
    success: bool
    message: str
    paper_id: Optional[str] = None
    metadata: Optional[PaperMetadata] = None
