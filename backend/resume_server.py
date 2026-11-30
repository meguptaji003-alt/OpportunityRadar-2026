from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from pathlib import Path
from uuid import uuid4, UUID
from io import BytesIO
import zipfile

from resume_ai import router as resume_ai_router


# ==========================================
# CONFIGURATION
# ==========================================

BASE_DIR = Path(__file__).resolve().parent

UPLOAD_DIR = BASE_DIR / "uploads" / "resumes"

MAX_FILE_SIZE = 5 * 1024 * 1024

ALLOWED_EXTENSIONS = {
    ".pdf": "application/pdf",
    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
}

UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


# ==========================================
# INITIALIZE FASTAPI
# ==========================================

app = FastAPI(
    title="OpportunityRadar Resume API",
    description="Resume upload, storage and AI analysis",
    version="1.1.0"
)

# Register AI analysis routes
app.include_router(resume_ai_router)


# ==========================================
# CORS CONFIGURATION
# ==========================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://opportunity-radar-mehul-2026-sigma.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==========================================
# FILE VALIDATION
# ==========================================

def validate_file_content(content, extension):

    if extension == ".pdf":

        if not content.startswith(b"%PDF-"):
            raise HTTPException(
                status_code=400,
                detail="Invalid PDF file."
            )

    elif extension == ".docx":

        try:
            with zipfile.ZipFile(BytesIO(content)) as archive:

                if "word/document.xml" not in archive.namelist():
                    raise HTTPException(
                        status_code=400,
                        detail="Invalid DOCX file."
                    )

        except zipfile.BadZipFile:
            raise HTTPException(
                status_code=400,
                detail="Invalid DOCX file."
            )


# ==========================================
# HEALTH CHECK
# ==========================================

@app.get("/")
def home():

    return {
        "success": True,
        "message": "OpportunityRadar Resume API is running."
    }


@app.get("/api/resume/health")
def health_check():

    return {
        "success": True,
        "message": "Resume service is healthy."
    }


# ==========================================
# UPLOAD RESUME
# ==========================================

@app.post("/api/resume/upload")
async def upload_resume(file: UploadFile = File(...)):

    original_filename = file.filename or ""

    extension = Path(original_filename).suffix.lower()

    if extension not in ALLOWED_EXTENSIONS:

        raise HTTPException(
            status_code=400,
            detail="Only PDF and DOCX files are allowed."
        )

    content = await file.read(MAX_FILE_SIZE + 1)

    if len(content) == 0:

        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty."
        )

    if len(content) > MAX_FILE_SIZE:

        raise HTTPException(
            status_code=400,
            detail="File size must not exceed 5 MB."
        )

    validate_file_content(content, extension)

    resume_id = str(uuid4())

    stored_filename = resume_id + extension

    file_path = UPLOAD_DIR / stored_filename

    try:

        with open(file_path, "xb") as saved_file:
            saved_file.write(content)

    except OSError:

        raise HTTPException(
            status_code=500,
            detail="Unable to save resume."
        )

    finally:

        await file.close()

    return {
        "success": True,
        "message": "Resume uploaded and saved successfully.",
        "resume_id": resume_id,
        "original_filename": original_filename,
        "stored_filename": stored_filename,
        "file_type": ALLOWED_EXTENSIONS[extension],
        "file_size": len(content),
        "storage_location": "uploads/resumes"
    }


# ==========================================
# DELETE RESUME
# ==========================================

@app.delete("/api/resume/{resume_id}")
def delete_resume(resume_id: str):

    try:
        resume_id = str(UUID(resume_id))

    except ValueError:

        raise HTTPException(
            status_code=400,
            detail="Invalid resume ID."
        )

    matching_files = [
        UPLOAD_DIR / f"{resume_id}.pdf",
        UPLOAD_DIR / f"{resume_id}.docx"
    ]

    for file_path in matching_files:

        if file_path.is_file():

            try:
                file_path.unlink()

                return {
                    "success": True,
                    "message": "Resume deleted successfully.",
                    "resume_id": resume_id
                }

            except OSError:

                raise HTTPException(
                    status_code=500,
                    detail="Unable to delete resume."
                )

    raise HTTPException(
        status_code=404,
        detail="Resume not found."
    )


# ==========================================
# RUN SERVER
# ==========================================

if __name__ == "__main__":

    import uvicorn

    uvicorn.run(
        "resume_server:app",
        host="127.0.0.1",
        port=8001,
        reload=True
    )