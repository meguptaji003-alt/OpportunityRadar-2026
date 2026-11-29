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


# Initialize FastAPI
app = FastAPI(
    title="OpportunityRadar API",
    description="Backend API for discovering student opportunities",
    version="1.0.0"
)


# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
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

        # Handle Google redirect URLs
        if parsed.hostname and "google." in parsed.hostname:
            params = parse_qs(parsed.query)

            actual_url = (
                params.get("q", [None])[0]
                or params.get("url", [None])[0]
            )

            if actual_url:
                url = actual_url
                parsed = urlparse(url)

        # Allow only HTTP and HTTPS
        if parsed.scheme not in ["http", "https"]:
            return None

        if not parsed.hostname:
            return None

        # Remove tracking parameters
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

        clean_query = urlencode(
            query_params,
            doseq=True
        )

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

        Extract the following information:

        1. Required skills
        2. Eligibility criteria
        3. Application deadline
        4. Opportunity summary

        If information is missing, write "Not specified".

        Return only valid JSON in this format:

        {{
            "required_skills": ["skill1", "skill2"],
            "eligibility": "eligibility details",
            "deadline": "deadline or Not specified",
            "summary": "short summary"
        }}
        """

        response = None

        # Retry mechanism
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
# LIVE OPPORTUNITY SEARCH API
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

        response = requests.get(
            url,
            params=params,
            timeout=60
        )

        if response.status_code != 200:

            return {
                "success": False,
                "error": "Scrapingdog request failed",
                "status_code": response.status_code
            }

        data = response.json()

        opportunities = []
        seen_urls = set()

        total_received = len(
            data.get("organic_results", [])
        )

        for item in data.get("organic_results", []):

            title = (
                item.get("title") or ""
            ).strip()

            description = (
                item.get("snippet") or ""
            ).strip()

            original_link = item.get("link")

            cleaned_link = clean_url(original_link)

            # Remove invalid results
            if not title or not cleaned_link:
                continue

            # Remove duplicate opportunities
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
            "duplicates_removed": (
                total_received - len(opportunities)
            ),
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