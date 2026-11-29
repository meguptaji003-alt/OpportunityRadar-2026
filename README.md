# 🎯 OpportunityRadar

### Discover Opportunities. Build Your Future.

OpportunityRadar is a student-focused opportunity discovery platform that helps students find internships, hackathons, scholarships, competitions, and job opportunities based on their skills and interests.

Instead of searching across multiple websites, students can explore opportunities in one place and organize the ones they are interested in.

---

## 🚀 Problem Statement

Students often miss valuable opportunities because information is scattered across different websites and platforms. Finding relevant internships, hackathons, and scholarships takes time, and tracking deadlines can become difficult.

## 💡 Our Solution

OpportunityRadar provides a centralized platform where students can:

- Discover opportunities through live web search.
- Find opportunities related to their skills and interests.
- Save interesting opportunities.
- Manage their student profile.
- View relevant opportunities through profile-based matching.
- Keep track of important deadlines.

---

## ✨ Key Features

### 1. Explore Opportunities
Search for internships, hackathons, scholarships, competitions, and jobs using live web search results.

### 2. Profile-Based Matching
Get opportunity recommendations based on your skills, interests, and preferences using keyword-based matching.

### 3. Personalized Dashboard
View saved opportunities, profile information, and relevant recommendations.

### 4. Save Opportunities
Bookmark opportunities and access them later.

### 5. Deadline Tracking
View available deadline information for saved opportunities.

### 6. Student Profile
Create a profile containing your education, skills, location, and opportunity preferences.

---

## 🛠️ Technology Stack

**Frontend**
- React.js
- Vite
- Tailwind CSS
- Framer Motion
- Lucide React

**Backend**
- Python
- FastAPI

**Web Data**
- Scrapingdog Google Search API

**Other Technologies**
- JavaScript
- HTML5
- CSS3
- Local Storage

---

## ⚙️ Installation and Setup

### Prerequisites
- Node.js
- Python 3
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/meguptaji003-alt/OpportunityRadar-2026.git
cd OpportunityRadar-2026
```

### 2. Frontend Setup

```bash
npm install
npm run dev
```

The frontend will run at:

`http://localhost:5173`

### 3. Backend Setup

Open another terminal:

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install fastapi uvicorn python-dotenv requests google-genai
```

Start the backend:

```bash
python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

Backend API:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

---

## 🔑 Environment Variables

Create a `.env` file inside the `backend` folder.

Add your API credentials:

```env
SCRAPINGDOG_API_KEY=your_scrapingdog_api_key
GEMINI_API_KEY=your_gemini_api_key
```

Never upload your actual API keys to GitHub.

---

## 🔮 Future Scope

- Advanced AI-powered opportunity recommendations.
- Automated deadline extraction and reminders.
- User authentication and cloud-based profiles.
- Application tracking system.
- More opportunity data sources.
- Eligibility verification and personalized notifications.

---

## ⚠️ Important Note

OpportunityRadar retrieves web search results to help students discover opportunities. Search results and their eligibility requirements are not independently verified. Users should check the original source before applying.

Current profile matching uses keyword-based scoring and should be treated as an estimate rather than a guaranteed recommendation.

---

## 👨‍💻 Project

**OpportunityRadar – Discover Opportunities. Build Your Future.**