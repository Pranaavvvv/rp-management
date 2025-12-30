import chromadb
from chromadb.config import Settings
from sentence_transformers import SentenceTransformer
from typing import List, Dict, Optional
import uuid
import os


class VectorDBService:
    """Service to manage vector database operations using ChromaDB"""
    
    def __init__(self, persist_directory: str = "./chroma_db"):
        """
        Initialize the vector database service.
        
        Args:
            persist_directory: Directory to persist ChromaDB data
        """
        # Create persist directory if it doesn't exist
        os.makedirs(persist_directory, exist_ok=True)
        
        # Initialize ChromaDB client
        self.client = chromadb.PersistentClient(path=persist_directory)
        
        # Get or create collection
        self.collection = self.client.get_or_create_collection(
            name="research_papers",
            metadata={"hnsw:space": "cosine"}  # Use cosine similarity
        )
        
        # Initialize embedding model
        print("Loading embedding model...")
        self.model = SentenceTransformer('sentence-transformers/all-MiniLM-L6-v2')
        print("Embedding model loaded successfully!")
    
    def add_paper(self, paper_data: Dict[str, str]) -> str:
        """
        Add a research paper to the vector database.
        
        Args:
            paper_data: Dictionary containing title, authors, abstract, filename
            
        Returns:
            Paper ID (UUID)
        """
        # Generate unique ID
        paper_id = str(uuid.uuid4())
        
        # Create text for embedding (combine title and abstract for better search)
        embedding_text = f"{paper_data['title']} {paper_data['abstract']}"
        
        # Generate embedding
        embedding = self.model.encode(embedding_text).tolist()
        
        # Prepare metadata
        metadata = {
            "title": paper_data["title"],
            "authors": paper_data.get("authors", "Unknown"),
            "filename": paper_data["filename"]
        }
        
        # Add to collection
        self.collection.add(
            ids=[paper_id],
            embeddings=[embedding],
            documents=[paper_data["abstract"]],  # Store abstract as document
            metadatas=[metadata]
        )
        
        return paper_id
    
    def search_papers(self, query: str, top_k: int = 5) -> List[Dict]:
        """
        Search for papers using semantic similarity.
        
        Args:
            query: Natural language search query
            top_k: Number of results to return
            
        Returns:
            List of matching papers with metadata and similarity scores
        """
        # Generate query embedding
        query_embedding = self.model.encode(query).tolist()
        
        # Search in collection
        results = self.collection.query(
            query_embeddings=[query_embedding],
            n_results=top_k
        )
        
        # Format results
        formatted_results = []
        
        if results['ids'] and len(results['ids'][0]) > 0:
            for i in range(len(results['ids'][0])):
                result = {
                    "id": results['ids'][0][i],
                    "title": results['metadatas'][0][i]['title'],
                    "authors": results['metadatas'][0][i].get('authors', 'Unknown'),
                    "abstract": results['documents'][0][i],
                    "filename": results['metadatas'][0][i]['filename'],
                    "similarity_score": 1 - results['distances'][0][i]  # Convert distance to similarity
                }
                formatted_results.append(result)
        
        return formatted_results

    def get_paper_metadata(self, paper_id: str) -> Optional[Dict]:
        """Get metadata for a specific paper by ID"""
        result = self.collection.get(
            ids=[paper_id],
            include=['metadatas']
        )
        
        if result['ids']:
            return result['metadatas'][0]
        return None

    def delete_paper(self, paper_id: str):
        """Delete a paper from the database by ID"""
        self.collection.delete(ids=[paper_id])
    
    def get_collection_count(self) -> int:
        """Get the number of papers in the database"""
        return self.collection.count()
    
    def delete_all_papers(self):
        """Delete all papers from the collection (for testing/reset)"""
        # Delete and recreate collection
        self.client.delete_collection(name="research_papers")
        self.collection = self.client.get_or_create_collection(
            name="research_papers",
            metadata={"hnsw:space": "cosine"}
        )
