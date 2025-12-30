# Eidos Research Platform

**Eidos** is a next-generation research intelligence platform designed to streamline the management, discovery, and analysis of academic publications. It combines a modern, high-performance frontend with a powerful AI-driven backend to provide semantic search, automated metadata extraction, and comprehensive analytics for research ecosystems.

![Platform Preview](https://placehold.co/1200x600/1e1e1e/FFF?text=Eidos+Research+Platform)

---

## ✨ Key Features

- **Store & Organize**
  - **PDF Uploads**: Seamlessly upload research papers with automatic metadata extraction (Title, Authors, Abstract) via the backend.
  - **Persistent Storage**: Secure file storage with a robust vector database integration.

- **Intelligent Discovery**
  - **Semantic Search**: Go beyond keywords. Search for papers using natural language queries powered by **Sentence Transformers** and **ChromaDB**.
  - **Smart Filtering**: Filter by authors, dates, and relevance scores.

- **Analytics & Insights**
  - **Admin Dashboard**: Visual analytics on upload activity, research trends, and system growth.
  - **Interactive Charts**: Beautiful, responsive charts powered by Recharts.

- **User Experience**
  - **Dark/Light Mode**: Fully thematic UI with glassmorphism effects.
  - **Responsive Design**: Mobile-first architecture using Tailwind CSS 4.
  - **Bookmarks**: Personally curate and save important papers for later reading.

---

## 🛠 Tech Stack

### Frontend (Client)
- **Framework**: [Next.js 16](https://nextjs.org/) (App Router)
- **UI Library**: [React 19](https://react.dev/)
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/) & [Shadcn UI](https://ui.shadcn.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Charts**: [Recharts](https://recharts.org/)
- **Motion**: [Framer Motion](https://www.framer.com/motion/)

### Backend (Server)
- **API Framework**: [FastAPI](https://fastapi.tiangolo.com/)
- **Vector Database**: [ChromaDB](https://www.trychroma.com/)
- **ML Models**: [Sentence Transformers](https://www.sbert.net/) (all-MiniLM-L6-v2)
- **PDF Processing**: [pypdf](https://pypi.org/project/pypdf/)

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: v18 or higher
- **Python**: v3.9 or higher
- **Package Managers**: `npm` (frontend) and `pip` (backend)

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/eidos-platform.git
cd eidos-platform
```

### 2. Backend Setup
The backend handles file uploads, parsing, and vector search.

```bash
cd backend

# Create a virtual environment (optional but recommended)
python -m venv venv
# Windows
.\venv\Scripts\activate
# macOS/Linux
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start the server
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```
*The backend API will run at `http://localhost:8000`.*

### 3. Frontend Setup
The frontend is the user interface for the platform.

```bash
# Open a new terminal and return to the root directory
cd .. 

# Install dependencies
npm install --legacy-peer-deps

# Start the development server
npm run dev
```
*The application should now be running at `http://localhost:3000`.*

---

## 📡 API Documentation

The backend auto-generates interactive API docs. Once the server is running, visit:
- **Swagger UI**: [`http://localhost:8000/docs`](http://localhost:8000/docs)
- **ReDoc**: [`http://localhost:8000/redoc`](http://localhost:8000/redoc)

### Core Endpoints
- `POST /upload`: Upload a PDF file for processing and indexing.
- `GET /search?q=...`: Perform a semantic search on the database.
- `DELETE /papers/{id}`: Delete a paper and its associated data (Admin only).
- `GET /stats`: Retrieve system-wide analytics.

---

## 📂 Project Structure

```bash
├── app/                  # Next.js App Router pages
│   ├── analytics/        # Analytics dashboard
│   ├── bookmarks/        # User saved papers
│   ├── publications/     # All research papers listing
│   └── search/           # Semantic search interface
├── components/           # Reusable React components
│   └── ui/               # Shadcn UI primitives
├── backend/              # FastAPI Application
│   ├── app/
│   │   ├── services/     # Logic (PDF parser, Vector DB)
│   │   ├── main.py       # API Entry point
│   │   └── schemas.py    # Pydantic models
│   ├── uploads/          # Local file storage (pdfs)
│   └── chroma_db/        # Vector database persistence
├── lib/                  # Utility functions and API clients
└── public/               # Static assets
```

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
