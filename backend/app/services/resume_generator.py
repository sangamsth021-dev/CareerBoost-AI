import json
from typing import Optional


def generate_tailored_resume(resume_data: dict, jd_text: str, analysis: dict) -> dict:
    """
    Generate tailored resume content based on JD and analysis.
    Returns optimized summary, reordered skills, and revised bullet points.
    """

    # Generate optimized summary
    optimized_summary = generate_optimized_summary(resume_data, jd_text)

    # Reorder skills based on JD relevance
    reordered_skills = reorder_skills(resume_data.get("skills", []), jd_text)

    # Revise bullet points for most relevant roles
    revised_experience = revise_experience_bullets(resume_data.get("experience", []), jd_text)

    return {
        "optimized_summary": optimized_summary,
        "reordered_skills": reordered_skills,
        "revised_experience": revised_experience,
        "original_resume": resume_data,
    }


def generate_optimized_summary(resume_data: dict, jd_text: str) -> str:
    """Generate an optimized professional summary tailored to the JD."""
    basic_info = resume_data.get("basic_info", {})
    skills = resume_data.get("skills", [])
    experience = resume_data.get("experience", [])

    name = basic_info.get("name", "Professional")
    top_skills = skills[:5] if skills else []

    # Extract key requirements from JD
    jd_requirements = extract_key_requirements(jd_text)

    summary_parts = []

    if top_skills:
        summary_parts.append(f"Skilled professional with expertise in {', '.join(top_skills[:3])}")

    if experience:
        summary_parts.append(f"with {len(experience)}+ years of relevant experience")

    if jd_requirements:
        summary_parts.append(f"seeking to leverage strengths in {', '.join(jd_requirements[:3])}")

    summary = " ".join(summary_parts) + "." if summary_parts else f"Experienced professional with a strong technical background."

    # Add value proposition
    summary += " Committed to delivering high-quality solutions and driving innovation."

    return summary


def reorder_skills(skills: list, jd_text: str) -> list[str]:
    """Reorder skills to prioritize those mentioned in the JD."""
    if not skills:
        return []

    jd_lower = jd_text.lower()

    # Score each skill based on JD relevance
    scored_skills = []
    for skill in skills:
        if isinstance(skill, str):
            score = 1 if skill.lower() in jd_lower else 0
            scored_skills.append((skill, score))

    # Sort by score (JD-relevant first)
    scored_skills.sort(key=lambda x: x[1], reverse=True)

    return [s[0] for s in scored_skills]


def revise_experience_bullets(experience: list, jd_text: str) -> list[dict]:
    """Revise experience bullet points to highlight JD-relevant aspects."""
    revised = []

    for exp in experience:
        if isinstance(exp, dict):
            revised_exp = exp.copy()
        else:
            revised_exp = {"description": str(exp)}

        # Add suggestion to highlight relevant achievements
        if "description" in revised_exp:
            revised_exp["suggestion"] = "Consider adding metrics and quantifiable achievements that align with the job requirements."
        elif "bullets" in revised_exp:
            revised_exp["suggestion"] = "Reorder bullets to put the most relevant experience first."

        revised.append(revised_exp)

    return revised


def extract_key_requirements(jd_text: str) -> list[str]:
    """Extract key requirements from job description."""
    requirements = []

    # Common requirement patterns
    patterns = [
        r"experience (?:in|with) ([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)",
        r"proficiency in ([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)",
        r"knowledge of ([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)",
        r"familiarity with ([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)",
        r"skills? in ([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)",
    ]

    import re
    for pattern in patterns:
        matches = re.findall(pattern, jd_text)
        requirements.extend(matches)

    # Remove duplicates and limit
    return list(set(requirements))[:5]
