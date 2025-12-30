"""
Test script for Research Paper Semantic Search API
"""
import requests
import json
import sys
from pathlib import Path


BASE_URL = "http://localhost:8000"


def test_server_status():
    """Test if server is running"""
    print("=" * 60)
    print("Testing Server Status...")
    print("=" * 60)
    try:
        response = requests.get(f"{BASE_URL}/")
        if response.status_code == 200:
            print("✓ Server is running!")
            print(f"Response: {json.dumps(response.json(), indent=2)}")
            return True
        else:
            print(f"✗ Server returned status code: {response.status_code}")
            return False
    except requests.exceptions.ConnectionError:
        print("✗ Cannot connect to server. Make sure it's running on http://localhost:8000")
        print("  Start the server with: uvicorn app.main:app --reload")
        return False


def test_stats():
    """Test stats endpoint"""
    print("\n" + "=" * 60)
    print("Testing Stats Endpoint...")
    print("=" * 60)
    try:
        response = requests.get(f"{BASE_URL}/stats")
        if response.status_code == 200:
            data = response.json()
            print(f"✓ Stats retrieved successfully!")
            print(f"Total papers in database: {data['total_papers']}")
            return True
        else:
            print(f"✗ Stats request failed with status: {response.status_code}")
            return False
    except Exception as e:
        print(f"✗ Error: {e}")
        return False


def test_upload(pdf_path=None):
    """Test PDF upload"""
    print("\n" + "=" * 60)
    print("Testing PDF Upload...")
    print("=" * 60)
    
    if pdf_path is None:
        print("⚠ No PDF path provided. Skipping upload test.")
        print("  To test upload, run: python test_api.py path/to/paper.pdf")
        return False
    
    pdf_file = Path(pdf_path)
    if not pdf_file.exists():
        print(f"✗ File not found: {pdf_path}")
        return False
    
    if not pdf_file.suffix.lower() == '.pdf':
        print(f"✗ File is not a PDF: {pdf_path}")
        return False
    
    try:
        print(f"Uploading: {pdf_file.name}")
        with open(pdf_file, 'rb') as f:
            files = {'file': (pdf_file.name, f, 'application/pdf')}
            response = requests.post(f"{BASE_URL}/upload", files=files)
        
        if response.status_code == 200:
            data = response.json()
            print("✓ Upload successful!")
            print(f"\nExtracted Metadata:")
            print(f"  Title: {data['metadata']['title']}")
            print(f"  Authors: {data['metadata']['authors']}")
            print(f"  Abstract: {data['metadata']['abstract'][:200]}...")
            print(f"  Paper ID: {data['paper_id']}")
            return True
        else:
            print(f"✗ Upload failed with status: {response.status_code}")
            print(f"Response: {response.text}")
            return False
    except Exception as e:
        print(f"✗ Error: {e}")
        return False


def test_search(query="machine learning", top_k=3):
    """Test semantic search"""
    print("\n" + "=" * 60)
    print("Testing Semantic Search...")
    print("=" * 60)
    
    try:
        print(f"Query: '{query}'")
        print(f"Requesting top {top_k} results...\n")
        
        params = {'q': query, 'top_k': top_k}
        response = requests.get(f"{BASE_URL}/search", params=params)
        
        if response.status_code == 200:
            data = response.json()
            print(f"✓ Search successful!")
            print(f"Total results: {data['total_results']}\n")
            
            if data['total_results'] == 0:
                print("⚠ No papers found. Upload some papers first!")
            else:
                for i, result in enumerate(data['results'], 1):
                    print(f"Result {i}:")
                    print(f"  Title: {result['title']}")
                    print(f"  Authors: {result['authors']}")
                    print(f"  Similarity: {result['similarity_score']:.3f}")
                    print(f"  Abstract: {result['abstract'][:150]}...")
                    print()
            return True
        else:
            print(f"✗ Search failed with status: {response.status_code}")
            print(f"Response: {response.text}")
            return False
    except Exception as e:
        print(f"✗ Error: {e}")
        return False


def run_all_tests(pdf_path=None):
    """Run all tests"""
    print("\n" + "=" * 60)
    print("RESEARCH PAPER SEMANTIC SEARCH - API TEST SUITE")
    print("=" * 60 + "\n")
    
    results = []
    
    # Test 1: Server status
    results.append(("Server Status", test_server_status()))
    
    if not results[0][1]:
        print("\n✗ Server is not running. Cannot proceed with other tests.")
        return
    
    # Test 2: Stats
    results.append(("Stats Endpoint", test_stats()))
    
    # Test 3: Upload (if PDF provided)
    if pdf_path:
        results.append(("PDF Upload", test_upload(pdf_path)))
    
    # Test 4: Search
    results.append(("Semantic Search", test_search("cloud computing", 5)))
    
    # Summary
    print("\n" + "=" * 60)
    print("TEST SUMMARY")
    print("=" * 60)
    for test_name, passed in results:
        status = "✓ PASSED" if passed else "✗ FAILED"
        print(f"{test_name}: {status}")
    
    passed_count = sum(1 for _, passed in results if passed)
    total_count = len(results)
    print(f"\nTotal: {passed_count}/{total_count} tests passed")
    print("=" * 60)


if __name__ == "__main__":
    pdf_path = sys.argv[1] if len(sys.argv) > 1 else None
    run_all_tests(pdf_path)
