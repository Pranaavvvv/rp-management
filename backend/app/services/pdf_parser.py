import re
import io
from typing import Dict, List
from pypdf import PdfReader


class PDFParser:
    """
    Universal PDF Parser
    Supports both:
    1. Research papers (IEEE, ACM, Springer, arXiv)
    2. College project report templates (like DJSCE format)
    """

    @staticmethod
    def extract_paper_data(file_content: bytes, filename: str) -> Dict[str, str]:
        """
        Extract title, authors, abstract from any academic PDF.
        Automatically detects the document type.
        """

        try:
            pdf = io.BytesIO(file_content)
            reader = PdfReader(pdf)

            # Extract text from ALL pages to find Abstract section
            all_pages_text = []
            for i in range(len(reader.pages)):
                page_text = reader.pages[i].extract_text() or ""
                all_pages_text.append(page_text)
            
            full_text = "\n".join(all_pages_text).replace("\r", " ").strip()
            
            # First few pages for title/authors
            first_pages = "\n".join(all_pages_text[:3])

            title = PDFParser._extract_title(first_pages, reader, filename)
            authors_list = PDFParser._extract_authors(first_pages)
            abstract = PDFParser._extract_abstract(full_text)

            # Convert authors list → comma-separated string
            authors = (
                ", ".join(authors_list)
                if isinstance(authors_list, list)
                else authors_list
            )

            return {
                "title": title,
                "authors": authors,
                "abstract": abstract,
                "filename": filename
            }

        except Exception as e:
            raise ValueError(f"Error parsing PDF: {str(e)}")

    # -------------------------------------------------------------------------
    #                           TITLE EXTRACTION
    # -------------------------------------------------------------------------

    @staticmethod
    def _extract_title(text: str, reader: PdfReader, filename: str) -> str:
        """
        Extract title using multiple strategies.
        """

        # 1️⃣ Metadata title (research paper)
        if reader.metadata and getattr(reader.metadata, "title", None):
            meta_title = reader.metadata.title.strip()
            if len(meta_title) > 5 and meta_title.lower() != "untitled":
                return meta_title

        # 2️⃣ "A Project Report On <TITLE>" pattern
        match = re.search(
            r"A Project Report\s+On\s+(.+?)(?=\n\s*Submitted)",
            text,
            re.IGNORECASE | re.DOTALL
        )
        if match:
            title = match.group(1).strip()
            title = re.sub(r'\s+', ' ', title)
            if len(title) > 5:
                return title

        # 3️⃣ Look in DECLARATION section (more reliable)
        decl_match = re.search(
            r'B\.E\. Project entitled\s+"([^"]+)"',
            text,
            re.IGNORECASE
        )
        if decl_match:
            return decl_match.group(1).strip()

        # 4️⃣ Look in PROJECT APPROVAL section
        approval_match = re.search(
            r'Project entitled,\s+"([^"]+)"',
            text,
            re.IGNORECASE
        )
        if approval_match:
            return approval_match.group(1).strip()

        # 5️⃣ First significant line after skipping headers
        lines = [l.strip() for l in text.split("\n") if l.strip()]
        skip_keywords = [
            "college", "university", "naac", "accredited", "department",
            "certificate", "project report", "submitted", "bachelor",
            "engineering", "technology", "mumbai", "autonomous", "shri vile"
        ]
        
        for line in lines:
            if (
                15 < len(line) < 200
                and not any(key in line.lower() for key in skip_keywords)
                and not re.match(r'^\d+\.?\s', line)
                and not line.startswith('by')
                and not re.search(r'\d{11}', line)
            ):
                return line

        return filename.replace(".pdf", "").replace("_", " ")

    # -------------------------------------------------------------------------
    #                           AUTHORS EXTRACTION
    # -------------------------------------------------------------------------

    @staticmethod
    def _extract_authors(text: str) -> List[str]:
        """
        Extract authors from project reports and research papers.
        """

        authors = []

        # 1️⃣ Pattern: "by\n<Name1>\n<Name2>\n..." (template format)
        by_match = re.search(
            r"\bby\s*\n\s*(.+?)(?=\n\s*Under the guidance)",
            text,
            re.IGNORECASE | re.DOTALL
        )
        
        if by_match:
            author_block = by_match.group(1)
            lines = author_block.split('\n')
            
            for line in lines:
                line = re.sub(r'\([^)]*\)', '', line).strip()
                line = re.sub(r'\s+and\s+', ',', line, flags=re.IGNORECASE)
                names = re.split(r',|\s{2,}', line)
                
                for name in names:
                    name = name.strip()
                    if re.match(r'^[A-Z][a-z]+(?:\s+[A-Z][a-z]+)+$', name):
                        authors.append(name)
            
            if authors:
                return authors

        # 2️⃣ Pattern: Names with roll numbers in DECLARATION
        decl_match = re.search(
            r'Project Group Members:\s*(.+?)(?=Date:|$)',
            text,
            re.IGNORECASE | re.DOTALL
        )
        
        if decl_match:
            decl_section = decl_match.group(1)
            # Pattern: "Name (Roll Number)"
            name_pattern = r'([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)\s*\(\d{11}\)'
            names = re.findall(name_pattern, decl_section)
            if names:
                return names

        # 3️⃣ Pattern: Direct list with roll numbers in certificate
        roll_pattern = r'([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)\s*\(\d{11}\)'
        roll_matches = re.findall(roll_pattern, text)
        if roll_matches:
            # Remove duplicates while preserving order
            seen = set()
            unique_authors = []
            for name in roll_matches:
                if name not in seen:
                    seen.add(name)
                    unique_authors.append(name)
            if unique_authors:
                return unique_authors

        # 4️⃣ Pattern: "by Name1, Name2, Name3" (inline)
        inline_match = re.search(r'\bby\s+(.+?)(?=\n|Under)', text, re.IGNORECASE)
        if inline_match:
            author_line = inline_match.group(1)
            author_line = re.sub(r'\([^)]*\)', '', author_line)
            names = re.split(r',|\s+and\s+', author_line)
            
            for name in names:
                name = name.strip()
                if re.match(r'^[A-Z][a-z]+(?:\s+[A-Z][a-z]+)+$', name):
                    authors.append(name)
            
            if authors:
                return authors

        return ["Unknown Authors"]

    # -------------------------------------------------------------------------
    #                           ABSTRACT EXTRACTION
    # -------------------------------------------------------------------------

    @staticmethod
    def _extract_abstract(text: str) -> str:
        """
        Extract complete abstract from project reports and research papers.
        Must skip table of contents and find actual Abstract page.
        """

        # 1️⃣ Find the actual Abstract section (not TOC entry)
        # Look for "Abstract" followed by actual content paragraphs
        # Skip if it's just "Abstract vii" (table of contents)
        
        # Split text into sections by common headers
        sections = re.split(r'\n(?=(?:Acknowledgement|Abstract|List of Figures|Chapter \d|Introduction)\s*\n)', text)
        
        for section in sections:
            # Check if this is the actual Abstract section (not TOC)
            if re.match(r'^\s*Abstract\s*\n', section, re.IGNORECASE):
                # Make sure it's not just "Abstract vii" or "Abstract ..."
                if re.search(r'Abstract\s+(?:vii|viii|ix|\.\s*\.\s*\.)', section):
                    continue  # Skip TOC entry
                
                # Extract content after "Abstract" heading
                content = re.sub(r'^\s*Abstract\s*\n\s*', '', section, flags=re.IGNORECASE)
                
                # Stop at next section
                next_section = re.search(
                    r'\n\s*(?:List of Figures|List of Tables|Chapter|Contents|Acknowledgement|\d+\s+[A-Z])',
                    content,
                    re.IGNORECASE
                )
                
                if next_section:
                    content = content[:next_section.start()]
                
                content = PDFParser._clean_abstract(content)
                
                # Valid abstract should be at least 100 chars
                if len(content) > 100:
                    return content

        # 2️⃣ Alternative: Look for "Abstract" followed by substantial text
        # This handles cases where section splitting didn't work
        abs_match = re.search(
            r'Abstract\s*\n\s*(.+?)(?=\n\s*(?:List of Figures|List of Tables|Chapter|Contents|vii|viii))',
            text,
            re.IGNORECASE | re.DOTALL
        )
        
        if abs_match:
            content = abs_match.group(1)
            # Skip if it's just page number or TOC entry
            if not re.match(r'^\s*(?:vii|viii|ix|\.\s*\.\s*\.)', content):
                content = PDFParser._clean_abstract(content)
                if len(content) > 100:
                    return content

        # 3️⃣ Research paper format
        academic_patterns = [
            r'Abstract[:\s]+(.+?)(?=\n\s*(?:Keywords|Index Terms|I\.|Introduction|1\s))',
            r'ABSTRACT[:\s]+(.+?)(?=\n\s*(?:Keywords|Index Terms|I\.|Introduction|1\s))'
        ]
        
        for pattern in academic_patterns:
            match = re.search(pattern, text, re.IGNORECASE | re.DOTALL)
            if match:
                abstract = PDFParser._clean_abstract(match.group(1))
                if len(abstract) > 100:
                    return abstract

        # 4️⃣ Last resort: Find first substantial paragraph after "Abstract"
        abs_pos = re.search(r'\babstract\b', text, re.IGNORECASE)
        if abs_pos:
            after_abs = text[abs_pos.end():]
            
            # Skip TOC entries (look for actual content)
            paragraphs = after_abs.split('\n\n')
            for para in paragraphs[:5]:
                para = para.strip()
                # Must be substantial and not a header/TOC
                if (
                    len(para) > 150
                    and not re.match(r'^\s*(?:vii|viii|ix|Contents)', para)
                    and not any(kw in para.lower()[:100] for kw in [
                        'list of', 'table of contents', 'chapter', 
                        'acknowledgement', 'certificate'
                    ])
                ):
                    cleaned = PDFParser._clean_abstract(para)
                    if len(cleaned) > 100:
                        return cleaned

        return "Abstract not found"

    @staticmethod
    def _clean_abstract(text: str) -> str:
        """
        Normalize and clean abstract text.
        """
        # Replace multiple spaces/newlines with single space
        text = re.sub(r'\s+', ' ', text)
        
        # Remove page numbers at end
        text = re.sub(r'\s+\d+\s*$', '', text)
        
        # Remove roman numerals (page numbers)
        text = re.sub(r'\s+(?:vii|viii|ix|x|xi|xii)\s*$', '', text, flags=re.IGNORECASE)
        
        # Remove excessive punctuation
        text = re.sub(r'\.{3,}', '', text)
        
        # Remove common footer/header artifacts
        text = re.sub(r'Department of Information Technology', '', text, flags=re.IGNORECASE)
        text = re.sub(r'Title of Project', '', text, flags=re.IGNORECASE)
        text = re.sub(r'Shri Vile Parle.*?Grade.*?\)', '', text, flags=re.IGNORECASE)
        
        # Remove "Abstract" heading if it appears at start
        text = re.sub(r'^\s*Abstract\s*:?\s*', '', text, flags=re.IGNORECASE)
        
        return text.strip()