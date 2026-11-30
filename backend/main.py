from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import os
import requests
import json
import time

from google import genai
from pydantic import BaseModel
from dotenv import load_dotenv

from urllib.parse import (
    urlparse,
    parse_qs,
    urlencode,
    urlunparse
)

# Load environment variables
load_dotenv()


# ==========================================
# INITIALIZE FASTAPI
# ==========================================

app = FastAPI(
    title="OpportunityRadar API",
    description="Backend API for discovering student opportunities",
    version="1.3.0"
)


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
# URL CLEANING FUNCTION
# ==========================================

def clean_url(url):

    if not url:
        return None

    try:
        parsed = urlparse(url)

        if parsed.hostname and "google." in parsed.hostname:

            params = parse_qs(parsed.query)

            actual_url = (
                params.get("q", [None])[0]
                or params.get("url", [None])[0]
            )

            if actual_url:
                url = actual_url
                parsed = urlparse(url)

        if parsed.scheme not in ["http", "https"]:
            return None

        if not parsed.hostname:
            return None

        query_params = parse_qs(parsed.query)

        tracking_params = [
            "utm_source",
            "utm_medium",
            "utm_campaign",
            "utm_term",
            "utm_content",
            "gclid",
            "fbclid"
        ]

        for param in tracking_params:
            query_params.pop(param, None)

        clean_query = urlencode(query_params, doseq=True)

        cleaned = urlunparse((
            parsed.scheme,
            parsed.netloc,
            parsed.path,
            parsed.params,
            clean_query,
            ""
        ))

        return cleaned

    except Exception:
        return None


# ==========================================
# DUPLICATE CHECKING FUNCTION
# ==========================================

def get_unique_key(url):

    parsed = urlparse(url)

    domain = parsed.netloc.lower().replace("www.", "")
    path = parsed.path.rstrip("/").lower()
    query = parsed.query.lower()

    return domain + path + "?" + query


# ==========================================
# OPPORTUNITY ANALYSIS MODEL
# ==========================================

class OpportunityAnalysisRequest(BaseModel):

    title: str
    description: str


# ==========================================
# GEMINI AI ANALYSIS API
# ==========================================

@app.post("/api/opportunities/analyze")
def analyze_opportunity(opportunity: OpportunityAnalysisRequest):

    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        return {
            "success": False,
            "error": "Gemini API key not found"
        }

    try:

        client = genai.Client(api_key=api_key)

        prompt = f"""
        Analyse this student opportunity.

        Title: {opportunity.title}
        Description: {opportunity.description}

        Extract:
        1. Required skills
        2. Eligibility criteria
        3. Application deadline
        4. Opportunity summary

        If information is missing, write "Not specified".

        Return only valid JSON:

        {{
            "required_skills": ["skill1", "skill2"],
            "eligibility": "eligibility details",
            "deadline": "deadline or Not specified",
            "summary": "short summary"
        }}
        """

        response = None

        for attempt in range(3):

            try:

                response = client.models.generate_content(
                    model="gemini-3.5-flash-lite",
                    contents=prompt,
                    config={
                        "response_mime_type": "application/json"
                    }
                )

                break

            except Exception as error:

                if "503" in str(error) and attempt < 2:
                    time.sleep(3)
                else:
                    raise error

        if response is None or not response.text:

            return {
                "success": False,
                "error": "Gemini returned an empty response"
            }

        result = json.loads(response.text)

        return {
            "success": True,
            "ai_analysis": result
        }

    except Exception as error:

        return {
            "success": False,
            "error": "Gemini analysis failed",
            "details": str(error)
        }


# ==========================================
# HOME API
# ==========================================

@app.get("/")
def home():

    return {
        "message": "Welcome to OpportunityRadar API!",
        "status": "Backend is running"
    }


# ==========================================
# HEALTH CHECK API
# ==========================================

@app.get("/api/health")
def health_check():

    return {
        "status": "healthy",
        "project": "OpportunityRadar"
    }


# ==========================================
# GOOGLE SEARCH API
# SCRAPINGDOG INTEGRATION 1
# ==========================================

@app.get("/api/opportunities/search")
def search_opportunities(
    query: str = "software development internships for students 2026"
):

    api_key = os.getenv("SCRAPINGDOG_API_KEY")

    if not api_key:
        return {
            "success": False,
            "error": "Scrapingdog API key not found"
        }

    url = "https://api.scrapingdog.com/google"

    params = {
        "api_key": api_key,
        "query": query,
        "country": "in",
        "domain": "google.co.in",
        "language": "en",
        "advance_search": "false"
    }

    try:

        response = requests.get(url, params=params, timeout=60)

        if response.status_code != 200:
            return {
                "success": False,
                "error": "Scrapingdog request failed",
                "status_code": response.status_code
            }

        data = response.json()

        opportunities = []
        seen_urls = set()

        total_received = len(data.get("organic_results", []))

        for item in data.get("organic_results", []):

            title = (item.get("title") or "").strip()
            description = (item.get("snippet") or "").strip()

            cleaned_link = clean_url(item.get("link"))

            if not title or not cleaned_link:
                continue

            unique_key = get_unique_key(cleaned_link)

            if unique_key in seen_urls:
                continue

            seen_urls.add(unique_key)

            opportunities.append({
                "title": title,
                "link": cleaned_link,
                "description": description,
                "source": "Google Search via Scrapingdog"
            })

        return {
            "success": True,
            "query": query,
            "total_received": total_received,
            "total": len(opportunities),
            "duplicates_removed": total_received - len(opportunities),
            "opportunities": opportunities
        }

    except requests.RequestException as error:

        return {
            "success": False,
            "error": "Could not connect to Scrapingdog",
            "details": str(error)
        }

    except ValueError:

        return {
            "success": False,
            "error": "Invalid response received from Scrapingdog"
        }


# ==========================================
# GOOGLE JOBS API
# SCRAPINGDOG INTEGRATION 2
# ==========================================

@app.get("/api/opportunities/jobs")
def search_jobs(
    query: str = "software development internships for students in India"
):

    api_key = os.getenv("SCRAPINGDOG_API_KEY")

    if not api_key:
        return {
            "success": False,
            "error": "Scrapingdog API key not found"
        }

    url = "https://api.scrapingdog.com/google_jobs"

    params = {
        "api_key": api_key,
        "query": query,
        "country": "in",
        "domain": "google.co.in",
        "language": "en"
    }

    try:

        response = requests.get(url, params=params, timeout=60)

        if response.status_code != 200:
            return {
                "success": False,
                "error": "Google Jobs API request failed",
                "status_code": response.status_code
            }

        data = response.json()

        raw_jobs = data.get("jobs_results", [])

        jobs = []
        seen_jobs = set()

        for item in raw_jobs:

            title = (item.get("title") or "").strip()
            company = (item.get("company_name") or "").strip()
            location = (item.get("location") or "").strip()
            description = (item.get("description") or "").strip()

            job_id = item.get("job_id")

            apply_options = []

            for option in item.get("apply_options", []):

                cleaned_link = clean_url(option.get("link"))

                if cleaned_link:
                    apply_options.append({
                        "title": option.get("title"),
                        "link": cleaned_link
                    })

            unique_key = (
                str(job_id)
                if job_id
                else f"{title.lower()}|{company.lower()}|{location.lower()}"
            )

            if unique_key in seen_jobs:
                continue

            seen_jobs.add(unique_key)

            jobs.append({
                "title": title,
                "company": company,
                "location": location,
                "description": description,
                "via": item.get("via"),
                "job_id": job_id,
                "apply_options": apply_options,
                "share_link": item.get("share_link"),
                "job_highlights": item.get("job_highlights", []),
                "extensions": item.get(
                    "detected_extensions",
                    item.get("extensions", [])
                ),
                "source": "Google Jobs via Scrapingdog"
            })

        return {
            "success": True,
            "query": query,
            "total_received": len(raw_jobs),
            "total": len(jobs),
            "duplicates_removed": len(raw_jobs) - len(jobs),
            "jobs": jobs
        }

    except requests.RequestException as error:

        return {
            "success": False,
            "error": "Could not connect to Google Jobs API",
            "details": str(error)
        }

    except ValueError:

        return {
            "success": False,
            "error": "Invalid JSON response received from Google Jobs API"
        }

    except Exception as error:

        return {
            "success": False,
            "error": "Google Jobs processing failed",
            "details": str(error)
        }


# ==========================================
# GOOGLE NEWS API
# SCRAPINGDOG INTEGRATION 3
# ==========================================

@app.get("/api/opportunities/news")
def search_news(
    query: str = "internships hackathons scholarships for students India"
):

    api_key = os.getenv("SCRAPINGDOG_API_KEY")

    if not api_key:
        return {
            "success": False,
            "error": "Scrapingdog API key not found"
        }

    url = "https://api.scrapingdog.com/google_news"

    params = {
        "api_key": api_key,
        "query": query,
        "results": 10,
        "country": "in",
        "domain": "google.co.in",
        "language": "en"
    }

    try:

        response = requests.get(url, params=params, timeout=60)

        if response.status_code != 200:
            return {
                "success": False,
                "error": "Google News API request failed",
                "status_code": response.status_code
            }

        data = response.json()

        raw_news = data.get("news_results", [])

        news = []

        for item in raw_news:

            article_url = clean_url(item.get("url"))

            if not article_url:
                continue

            news.append({
                "title": item.get("title", ""),
                "description": item.get("snippet", ""),
                "source": item.get("source", ""),
                "date": item.get("lastUpdated", ""),
                "link": article_url,
                "favicon": item.get("favicon", "")
            })

        return {
            "success": True,
            "query": query,
            "total_received": len(raw_news),
            "total": len(news),
            "news": news
        }

    except requests.RequestException as error:

        return {
            "success": False,
            "error": "Could not connect to Google News API",
            "details": str(error)
        }

    except ValueError:

        return {
            "success": False,
            "error": "Invalid JSON response received from Google News API"
        }

    except Exception as error:

        return {
            "success": False,
            "error": "Google News processing failed",
            "details": str(error)
        }


# ==========================================
# LINKEDIN JOBS API
# SCRAPINGDOG INTEGRATION 4
# ==========================================

@app.get("/api/opportunities/linkedin")
def search_linkedin_jobs(
    field: str = "software developer intern",
    location: str = "India",
    page: int = 1,
    sort_by: str = "week",
    exp_level: str = "internship"
):

    api_key = os.getenv("SCRAPINGDOG_API_KEY")

    if not api_key:
        return {
            "success": False,
            "error": "Scrapingdog API key not found"
        }

    url = "https://api.scrapingdog.com/jobs"

    params = {
        "api_key": api_key,
        "field": field,
        "location": location,
        "page": page,
        "sort_by": sort_by,
        "exp_level": exp_level
    }

    try:

        response = requests.get(
            url,
            params=params,
            timeout=60
        )

        if response.status_code != 200:
            return {
                "success": False,
                "error": "LinkedIn Jobs API request failed",
                "status_code": response.status_code
            }

        data = response.json()

        return {
            "success": True,
            "query": field,
            "location": location,
            "total": len(data) if isinstance(data, list) else None,
            "jobs": data
        }

    except requests.RequestException as error:

        return {
            "success": False,
            "error": "Could not connect to LinkedIn Jobs API",
            "details": str(error)
        }

    except ValueError:

        return {
            "success": False,
            "error": "Invalid JSON response received"
        }

    except Exception as error:

        return {
            "success": False,
            "error": "LinkedIn Jobs processing failed",
            "details": str(error)
        }


# ==========================================
# GOOGLE SCHOLAR API
# SCRAPINGDOG INTEGRATION 5
# ==========================================

@app.get("/api/opportunities/scholar")
def search_scholar(
    query: str = "artificial intelligence machine learning research",
    page: int = 0,
    results: int = 10,
    year_from: int = 2020,
    year_to: int = 2026
):

    api_key = os.getenv("SCRAPINGDOG_API_KEY")

    if not api_key:
        return {
            "success": False,
            "error": "Scrapingdog API key not found"
        }

    url = "https://api.scrapingdog.com/google_scholar"

    params = {
        "api_key": api_key,
        "query": query,
        "language": "en",
        "page": page,
        "results": results,
        "as_ylo": year_from,
        "as_yhi": year_to
    }

    try:

        response = requests.get(
            url,
            params=params,
            timeout=60
        )

        if response.status_code != 200:
            return {
                "success": False,
                "error": "Google Scholar API request failed",
                "status_code": response.status_code
            }

        data = response.json()

        raw_papers = data.get("scholar_results", [])

        papers = []

        for item in raw_papers:

            paper_url = clean_url(item.get("title_link"))

            citation_data = item.get("inline_links", {}).get(
                "cited_by", {}
            )

            papers.append({

                "title": item.get("title", ""),

                "link": paper_url,

                "description": item.get("snippet", ""),

                "authors": item.get("authors", []),

                "publication_info": item.get("displayed_link", ""),

                "paper_id": item.get("id"),

                "citations": citation_data.get(
                    "total", "Not available"
                ),

                "resources": item.get("resources", []),

                "source": "Google Scholar via Scrapingdog"

            })

        return {

            "success": True,

            "query": query,

            "total_received": len(raw_papers),

            "total": len(papers),

            "papers": papers,

            "related_searches": data.get("related_searches", []),

            "pagination": data.get("pagination", {})

        }

    except requests.RequestException as error:

        return {

            "success": False,

            "error": "Could not connect to Google Scholar API",

            "details": str(error)

        }

    except ValueError:

        return {

            "success": False,

            "error": "Invalid JSON response received from Google Scholar API"

        }

    except Exception as error:

        return {

            "success": False,

            "error": "Google Scholar processing failed",

            "details": str(error)

        }