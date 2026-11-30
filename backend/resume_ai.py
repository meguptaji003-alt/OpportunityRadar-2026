import re

from pathlib import Path
from uuid import UUID

from fastapi import APIRouter, HTTPException
from pypdf import PdfReader


# ==========================================
# CONFIGURATION
# ==========================================

BASE_DIR = Path(__file__).resolve().parent
UPLOAD_DIR = BASE_DIR / "uploads" / "resumes"

router = APIRouter()

SKILL_DATABASE = {
    "programming_languages": [
        "python", "java", "c++", "c", "javascript",
        "typescript", "php", "ruby", "go", "sql"
    ],

    "frameworks_tools": [
        "react", "node.js", "express", "fastapi",
        "django", "flask", "spring boot",
        "html", "css", "tailwind css",
        "bootstrap", "git", "github",
        "docker", "kubernetes", "firebase",
        "mysql", "mongodb", "postgresql",
        "supabase", "aws", "azure",
        "machine learning", "deep learning",
        "tensorflow", "pytorch", "pandas",
        "numpy", "scikit-learn"
    ]
}

ALL_SKILLS = (
    SKILL_DATABASE["programming_languages"]
    + SKILL_DATABASE["frameworks_tools"]
)

SECTION_KEYWORDS = {
    "education": ["education", "academic", "qualification"],
    "projects": ["projects", "project"],
    "experience": [
        "experience", "internship", "employment",
        "work history", "professional experience"
    ],
    "skills": ["skills", "technical skills", "technologies"]
}

SCORE_LIMITS = {
    "skills": 30,
    "projects_experience": 25,
    "education": 15,
    "structure": 15,
    "keywords": 15
}


# ==========================================
# PDF TEXT EXTRACTION
# ==========================================

def extract_resume_text(pdf_path):

    try:
        reader = PdfReader(str(pdf_path))

        if reader.is_encrypted:
            raise HTTPException(
                status_code=422,
                detail="Password-protected PDFs are not supported."
            )

        extracted_text = []

        for page in reader.pages:
            page_text = page.extract_text()

            if page_text:
                extracted_text.append(page_text)

        full_text = "\n".join(extracted_text).strip()

        if not full_text:
            raise HTTPException(
                status_code=422,
                detail="No readable text found. This PDF may be scanned."
            )

        if len(full_text) < 100:
            raise HTTPException(
                status_code=422,
                detail="Resume contains insufficient readable text."
            )

        return full_text[:30000]

    except HTTPException:
        raise

    except Exception as error:

        print("PDF Extraction Error:", str(error))

        raise HTTPException(
            status_code=422,
            detail="Unable to read this PDF file."
        )


# ==========================================
# TEXT UTILITIES
# ==========================================

def contains_keyword(text, keyword):

    pattern = (
        r"(?<![a-zA-Z0-9])"
        + re.escape(keyword)
        + r"(?![a-zA-Z0-9])"
    )

    return bool(re.search(pattern, text, re.IGNORECASE))


def extract_skills(text):

    found = []

    for skill in ALL_SKILLS:

        if contains_keyword(text, skill):
            found.append(skill)

    return found


def extract_section(text, keywords):

    lines = text.splitlines()

    captured = []
    collecting = False

    section_names = [
        keyword
        for values in SECTION_KEYWORDS.values()
        for keyword in values
    ]

    for line in lines:

        clean_line = line.strip().lower()

        if not clean_line:
            continue

        is_heading = any(
            clean_line.strip(" :|-") == heading
            for heading in section_names
        )

        if is_heading:

            if any(
                keyword in clean_line
                for keyword in keywords
            ):
                collecting = True
                continue

            elif collecting:
                break

        if collecting:
            captured.append(line.strip())

    return captured[:15]


# ==========================================
# RESUME ANALYSIS
# ==========================================

def analyze_resume_content(text):

    lower_text = text.lower()

    skills = extract_skills(text)

    languages = [
        skill for skill in SKILL_DATABASE["programming_languages"]
        if skill in skills
    ]

    frameworks = [
        skill for skill in SKILL_DATABASE["frameworks_tools"]
        if skill in skills
    ]

    education = extract_section(
        text,
        SECTION_KEYWORDS["education"]
    )

    projects = extract_section(
        text,
        SECTION_KEYWORDS["projects"]
    )

    experience = extract_section(
        text,
        SECTION_KEYWORDS["experience"]
    )

    # ======================================
    # ATS SCORE CALCULATION
    # ======================================

    skill_score = min(len(skills) * 4, 30)

    project_score = 0

    if projects:
        project_score += 15

    if experience:
        project_score += 10

    education_score = 15 if education else 0

    structure_score = 0

    for section in SECTION_KEYWORDS.values():

        if any(
            contains_keyword(lower_text, keyword)
            for keyword in section
        ):
            structure_score += 3

    structure_score = min(structure_score, 15)

    keyword_score = min(
        len(set(skills)) * 2,
        15
    )

    breakdown = {
        "skills": skill_score,
        "projects_experience": project_score,
        "education": education_score,
        "structure": structure_score,
        "keywords": keyword_score
    }

    ats_score = sum(breakdown.values())

    # ======================================
    # IMPROVEMENT SUGGESTIONS
    # ======================================

    suggestions = []

    if not skills:
        suggestions.append(
            "Add a dedicated technical skills section."
        )

    if not projects:
        suggestions.append(
            "Include relevant academic or personal projects."
        )

    if not experience:
        suggestions.append(
            "Add internships, practical experience or relevant activities."
        )

    if not education:
        suggestions.append(
            "Include your education and academic qualifications."
        )

    if not contains_keyword(lower_text, "summary"):
        suggestions.append(
            "Consider adding a professional summary."
        )

    if not contains_keyword(lower_text, "github"):
        suggestions.append(
            "Add your GitHub profile if you have relevant repositories."
        )

    if not contains_keyword(lower_text, "linkedin"):
        suggestions.append(
            "Add your LinkedIn profile."
        )

    if not suggestions:
        suggestions.append(
            "Continue improving project descriptions with measurable outcomes."
        )

    # ======================================
    # MISSING KEYWORDS
    # ======================================

    missing_keywords = [
        keyword
        for keyword in [
            "problem solving",
            "communication",
            "teamwork",
            "data structures",
            "algorithms",
            "database management"
        ]
        if not contains_keyword(text, keyword)
    ]

    # ======================================
    # RECOMMENDED ROLES
    # ======================================

    roles = []

    if any(
        skill in skills
        for skill in ["python", "machine learning", "tensorflow"]
    ):
        roles.append("Python Developer")

    if any(
        skill in skills
        for skill in ["react", "javascript", "html", "css"]
    ):
        roles.append("Frontend Developer")

    if any(
        skill in skills
        for skill in ["node.js", "fastapi", "django", "flask"]
    ):
        roles.append("Backend Developer")

    if any(
        skill in skills
        for skill in ["machine learning", "pandas", "numpy"]
    ):
        roles.append("Data / Machine Learning Intern")

    if not roles:
        roles.append("Software Development Intern")

    # ======================================
    # STRENGTHS
    # ======================================

    strengths = []

    if len(skills) >= 5:
        strengths.append("Good technical skill coverage.")

    if projects:
        strengths.append("Projects section is present.")

    if experience:
        strengths.append("Practical experience is documented.")

    if education:
        strengths.append("Education details are available.")

    if not strengths:
        strengths.append(
            "Resume text was successfully extracted."
        )

    # ======================================
    # SUMMARY
    # ======================================

    candidate_summary = (
        f"Resume analysis identified {len(skills)} technical skills, "
        f"{len(projects)} project-section entries and "
        f"{len(experience)} experience-section entries. "
        f"The estimated ATS score is {ats_score}/100."
    )

    return {
        "ats_score": ats_score,
        "score_breakdown": breakdown,
        "candidate_summary": candidate_summary,

        "technical_skills": skills,
        "programming_languages": languages,
        "frameworks_tools": frameworks,

        "education": education,
        "projects": projects,
        "experience": experience,

        "strengths": strengths,
        "missing_keywords": missing_keywords,
        "improvement_suggestions": suggestions,

        "recommended_roles": roles,
        "internship_matching_skills": skills
    }


# ==========================================
# RESUME ANALYSIS API
# ==========================================

@router.post("/api/resume/analyze/{resume_id}")
def analyze_resume(resume_id: str):

    try:
        resume_id = str(UUID(resume_id))

    except (ValueError, TypeError, AttributeError):

        raise HTTPException(
            status_code=400,
            detail="Invalid resume ID."
        )

    pdf_path = UPLOAD_DIR / f"{resume_id}.pdf"

    if not pdf_path.is_file():

        raise HTTPException(
            status_code=404,
            detail="Uploaded PDF resume not found."
        )

    resume_text = extract_resume_text(pdf_path)

    analysis = analyze_resume_content(resume_text)

    return {
        "success": True,
        "message": "Resume analyzed successfully.",
        "resume_id": resume_id,
        "analysis_method": "Rule-based ATS analysis",
        "analysis": analysis
    }