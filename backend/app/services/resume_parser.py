import json
import re
from typing import Optional
from pypdf import PdfReader
from docx import Document
import io


def extract_text_from_pdf(file_content: bytes) -> str:
    """Extract text from PDF file."""
    reader = PdfReader(io.BytesIO(file_content))
    text = ""
    for page in reader.pages:
        text += page.extract_text() or ""
    return text


def extract_text_from_docx(file_content: bytes) -> str:
    """Extract text from DOCX file."""
    doc = Document(io.BytesIO(file_content))
    text = ""
    for para in doc.paragraphs:
        text += para.text + "\n"
    return text


def extract_text(file_content: bytes, filename: str) -> str:
    """Extract text from file based on extension."""
    if filename.lower().endswith(".pdf"):
        return extract_text_from_pdf(file_content)
    elif filename.lower().endswith(".docx"):
        return extract_text_from_docx(file_content)
    else:
        raise ValueError(f"Unsupported file format: {filename}")


def parse_resume_structured(text: str) -> dict:
    """Parse resume text into structured JSON using regex heuristics."""
    result = {
        "basic_info": {},
        "education": [],
        "experience": [],
        "skills": [],
        "projects": [],
        "certifications": [],
        "raw_text": text,
    }

    lines = [line.strip() for line in text.split("\n") if line.strip()]

    # Extract basic info - first few lines usually contain name and contact
    if lines:
        result["basic_info"]["name"] = lines[0]

    # Find email
    email_match = re.search(r"[\w.+-]+@[\w-]+\.[\w.]+", text)
    if email_match:
        result["basic_info"]["email"] = email_match.group()

    # Find phone
    phone_match = re.search(r"[\+]?[\d\s\-\(\)]{10,}", text)
    if phone_match:
        result["basic_info"]["phone"] = phone_match.group().strip()

    # Extract sections
    section_keywords = {
        "education": ["education", "academic", "degree", "university", "college", "school"],
        "experience": ["experience", "work", "employment", "job", "career", "internship"],
        "skills": ["skills", "technical", "competencies", "proficiencies", "technologies"],
        "projects": ["projects", "portfolio", "personal projects"],
        "certifications": ["certifications", "certificates", "licenses", "credentials"],
    }

    current_section = None
    section_content = []

    for line in lines:
        line_lower = line.lower()

        # Check if this line is a section header
        is_header = False
        for section, keywords in section_keywords.items():
            if any(keyword in line_lower for keyword in keywords):
                if len(line) < 50:  # Likely a header, not content
                    is_header = True
                    # Save previous section content
                    if current_section and section_content:
                        result[current_section] = section_content
                    current_section = section
                    section_content = []
                    break

        if not is_header and current_section:
            section_content.append(line)

    # Save last section
    if current_section and section_content:
        result[current_section] = section_content

    # Extract skills from skill section
    if result["skills"]:
        skills_text = " ".join(result["skills"])
        # Common skill separators
        skill_list = re.split(r"[,;•|/\n]+", skills_text)
        result["skills"] = [s.strip() for s in skill_list if s.strip() and len(s.strip()) > 1]

    return result
