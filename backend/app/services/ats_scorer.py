import json
import re
from typing import Optional
from collections import Counter


def calculate_ats_score(resume_data: dict, jd_text: str) -> dict:
    """
    Calculate ATS match score using hybrid approach:
    1. Keyword/skill overlap (deterministic)
    2. Section completeness
    3. Experience relevance
    """

    # Extract skills from resume
    resume_skills = set()
    if resume_data.get("skills"):
        for skill in resume_data["skills"]:
            if isinstance(skill, str):
                resume_skills.add(skill.lower().strip())
            elif isinstance(skill, list):
                for s in skill:
                    resume_skills.add(s.lower().strip())

    # Extract keywords from JD
    jd_keywords = extract_keywords(jd_text)
    jd_skills = extract_skills_from_jd(jd_text)

    # Calculate skill match
    skill_matches = resume_skills.intersection(jd_skills)
    skill_match_ratio = len(skill_matches) / max(len(jd_skills), 1)

    # Calculate keyword coverage
    keyword_matches = sum(1 for kw in jd_keywords if kw.lower() in json.dumps(resume_data).lower())
    keyword_coverage = keyword_matches / max(len(jd_keywords), 1)

    # Section completeness
    section_scores = calculate_section_scores(resume_data)

    # Overall score calculation (weighted)
    scores = {
        "skills_match": min(skill_match_ratio * 100, 100),
        "keyword_coverage": min(keyword_coverage * 100, 100),
        "experience_relevance": section_scores.get("experience", 50),
        "education_fit": section_scores.get("education", 70),
        "overall_quality": section_scores.get("overall", 60),
    }

    # Weighted average
    weights = {
        "skills_match": 0.30,
        "keyword_coverage": 0.25,
        "experience_relevance": 0.25,
        "education_fit": 0.10,
        "overall_quality": 0.10,
    }

    overall_score = sum(scores[k] * weights[k] for k in weights)
    overall_score = min(int(overall_score), 100)

    # Find missing keywords
    missing_keywords = [kw for kw in jd_keywords if kw.lower() not in json.dumps(resume_data).lower()]

    # Generate suggestions
    suggestions = generate_suggestions(scores, missing_keywords, resume_data, jd_text)

    return {
        "ats_score": overall_score,
        "missing_keywords": missing_keywords[:15],
        "suggestions": suggestions,
        "summary": generate_summary(overall_score, scores, missing_keywords),
        "section_scores": scores,
    }


def extract_keywords(text: str) -> list[str]:
    """Extract important keywords from job description."""
    # Common tech/soft skill keywords
    common_keywords = [
        "python", "javascript", "typescript", "react", "node.js", "fastapi", "django",
        "sql", "postgresql", "mongodb", "aws", "docker", "kubernetes", "git", "ci/cd",
        "machine learning", "ai", "api", "rest", "graphql", "html", "css", "tailwind",
        "java", "c++", "go", "rust", "ruby", "php", "swift", "kotlin",
        "agile", "scrum", "communication", "teamwork", "leadership", "problem-solving",
        "data analysis", "statistics", "excel", "tableau", "power bi",
        "cloud", "linux", "microservices", "devops", "testing", "automation",
        "frontend", "backend", "fullstack", "full-stack", "web development",
        "database", "redis", "elasticsearch", "kafka", "rabbitmq",
    ]

    text_lower = text.lower()
    found_keywords = [kw for kw in common_keywords if kw in text_lower]

    # Also extract capitalized words that might be skills/technologies
    words = re.findall(r'\b[A-Z][a-z]+(?:\s[A-Z][a-z]+)*\b', text)
    tech_words = [w for w in words if len(w) > 2 and w.lower() not in {"the", "and", "for", "with", "this", "that"}]
    found_keywords.extend([w.lower() for w in tech_words[:20]])

    return list(set(found_keywords))[:30]


def extract_skills_from_jd(jd_text: str) -> set[str]:
    """Extract skills/technologies mentioned in JD."""
    skill_patterns = [
        r"Python", r"JavaScript", r"TypeScript", r"React", r"Node\.?js?", r"Next\.?js?",
        r"FastAPI", r"Django", r"Flask", r"SQL", r"PostgreSQL", r"MongoDB", r"MySQL",
        r"AWS", r"GCP", r"Azure", r"Docker", r"Kubernetes", r"Git", r"CI/CD",
        r"Machine Learning", r"AI", r"REST API", r"GraphQL", r"HTML", r"CSS",
        r"Tailwind", r"Java", r"C\+\+", r"Go", r"Rust", r"Ruby", r"PHP",
        r"Agile", r"Scrum", r"Communication", r"Teamwork", r"Leadership",
        r"Data Analysis", r"Statistics", r"Excel", r"Tableau", r"Linux",
        r"Redis", r"Elasticsearch", r"Kafka", r"RabbitMQ", r"Microservices",
        r"DevOps", r"Testing", r"Automation", r"Full[\s-]?Stack", r"Frontend", r"Backend",
        r"Database", r"API", r"Cloud", r"REST", r"WebSocket", r"Docker",
    ]

    skills = set()
    for pattern in skill_patterns:
        matches = re.findall(pattern, jd_text, re.IGNORECASE)
        for match in matches:
            skills.add(match.lower().strip())

    return skills


def calculate_section_scores(resume_data: dict) -> dict:
    """Calculate scores for each resume section."""
    scores = {}

    # Education score
    education = resume_data.get("education", [])
    if education:
        scores["education"] = min(70 + len(education) * 10, 100)
    else:
        scores["education"] = 30

    # Experience score
    experience = resume_data.get("experience", [])
    if experience:
        scores["experience"] = min(60 + len(experience) * 15, 100)
    else:
        scores["experience"] = 20

    # Skills score
    skills = resume_data.get("skills", [])
    if skills:
        scores["overall"] = min(50 + len(skills) * 5, 100)
    else:
        scores["overall"] = 30

    return scores


def generate_suggestions(scores: dict, missing_keywords: list, resume_data: dict, jd_text: str) -> list[str]:
    """Generate actionable suggestions based on analysis."""
    suggestions = []

    if scores["skills_match"] < 70:
        suggestions.append("Add more relevant technical skills from the job description to your resume.")

    if scores["keyword_coverage"] < 60:
        suggestions.append(f"Incorporate these keywords from the JD: {', '.join(missing_keywords[:5])}")

    if scores["experience_relevance"] < 60:
        suggestions.append("Highlight experience that directly relates to the job requirements.")

    if not resume_data.get("projects"):
        suggestions.append("Add a projects section to showcase practical experience.")

    if scores["education_fit"] < 70:
        suggestions.append("Ensure your education section highlights relevant coursework or achievements.")

    if len(missing_keywords) > 5:
        suggestions.append("Your resume is missing several key terms from the job description. Consider adding them naturally.")

    if not suggestions:
        suggestions.append("Your resume looks good! Consider tailoring your bullet points to match specific requirements.")

    return suggestions[:8]


def generate_summary(overall_score: int, scores: dict, missing_keywords: list) -> str:
    """Generate a plain-language summary of the match."""
    if overall_score >= 80:
        strength = "strong"
    elif overall_score >= 60:
        strength = "moderate"
    else:
        strength = "weak"

    summary = f"Your resume has a {strength} match ({overall_score}/100) with this job description."

    if missing_keywords:
        summary += f" Key missing areas include: {', '.join(missing_keywords[:5])}."

    if scores["skills_match"] > 70:
        summary += " Your skills section is well-aligned."

    return summary
