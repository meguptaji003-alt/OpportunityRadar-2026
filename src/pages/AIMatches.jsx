import { useState, useEffect } from "react";
import {
  Sparkles, Target, Zap, Briefcase, MapPin,
  CalendarDays, Loader2, AlertCircle,
  CheckCircle2, ArrowUpRight, RefreshCw
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const aliases = {
  "web development": [
    "web development", "front end", "frontend",
    "back end", "backend", "web developer",
    "html", "css", "javascript", "react", "website"
  ],
  "data structures and algorithms": [
    "data structures", "algorithms", "dsa",
    "problem solving", "competitive programming"
  ],
  "python libraries": [
    "python", "numpy", "pandas", "matplotlib",
    "scikit-learn", "machine learning"
  ],
  "communication skills": [
    "communication", "teamwork", "leadership",
    "presentation", "collaboration"
  ]
};

function getKeywords(skill) {
  const key = skill.toLowerCase().trim();
  return aliases[key] || [key];
}

function calculateMatch(item, profile) {
  const text = `${item.title || ""} ${item.description || ""}`.toLowerCase();

  const skills = (profile.skills || "")
    .split(",")
    .map(s => s.trim())
    .filter(Boolean);

  const matchedSkills = skills.filter(skill =>
    getKeywords(skill).some(keyword => text.includes(keyword))
  );

  const skillScore = skills.length
    ? (matchedSkills.length / skills.length) * 70
    : 0;

  const preferences = profile.opportunities || [];
  const title = (item.title || "").toLowerCase();

  let category = "Internship";

  if (title.includes("hackathon")) category = "Hackathon";
  else if (title.includes("scholarship")) category = "Scholarship";
  else if (title.includes("competition") || title.includes("challenge")) category = "Competition";
  else if (title.includes("full-time") || title.includes("full time")) category = "Full-time Jobs";

  const preferenceScore = preferences.includes(
    category === "Hackathon" ? "Hackathons" :
    category === "Scholarship" ? "Scholarships" :
    category === "Competition" ? "Competitions" :
    category === "Full-time Jobs" ? "Full-time Jobs" :
    "Internships"
  ) ? 20 : 0;

  const location = (profile.location || "").toLowerCase().trim();
  const locationMatch =
    !location ||
    text.includes(location) ||
    text.includes("remote") ||
    text.includes("online");

  const locationScore = locationMatch ? 10 : 0;

  return {
    score: Math.min(100, Math.round(skillScore + preferenceScore + locationScore)),
    matchedSkills,
    category
  };
}

function buildQuery(profile) {
  const skills = (profile.skills || "")
    .split(",")
    .map(s => s.trim())
    .filter(Boolean);

  const preferences = profile.opportunities || [];

  const skillQuery = skills.slice(0, 3).join(" OR ");
  const preferenceQuery = preferences
    .map(p => ({
      Internships: "internship",
      Hackathons: "hackathon",
      Scholarships: "scholarship",
      Competitions: "student competition",
      "Full-time Jobs": "entry level jobs"
    }[p]))
    .filter(Boolean)
    .join(" OR ");

  return `${skillQuery} ${preferenceQuery} students India 2026`;
}

export default function AIMatches() {
  const [profile, setProfile] = useState(null);
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadMatches = async () => {
    let savedProfile;

    try {
      savedProfile = JSON.parse(localStorage.getItem("studentProfile"));
    } catch {
      savedProfile = null;
    }

    if (!savedProfile) {
      setProfile(null);
      setLoading(false);
      return;
    }

    setProfile(savedProfile);
    setLoading(true);
    setError("");

    try {
      const query = buildQuery(savedProfile);

      const response = await fetch(
        `${API_URL}/api/opportunities/search?query=${encodeURIComponent(query)}`
      );

      if (!response.ok) throw new Error("Search server error");

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "Search failed");
      }

      const results = (data.opportunities || []).map((item, index) => {
        const result = calculateMatch(item, savedProfile);

        let company = "External Organization";

        try {
          company = new URL(item.link).hostname.replace("www.", "");
        } catch {}

        return {
          id: item.link || index,
          title: item.title || "Untitled Opportunity",
          description: item.description || "",
          link: item.link,
          company,
          category: result.category,
          score: result.score,
          matchedSkills: result.matchedSkills
        };
      });

      results.sort((a, b) => b.score - a.score);
      setOpportunities(results);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMatches();
  }, []);

  const average = opportunities.length
    ? Math.round(opportunities.reduce((sum, item) => sum + item.score, 0) / opportunities.length)
    : 0;

  const highMatches = opportunities.filter(item => item.score >= 80).length;

  if (!profile && !loading) {
    return (
      <main className="min-h-screen bg-[#0B0C14] text-white p-8">
        <h1 className="text-3xl font-bold">Complete Your Profile</h1>
        <p className="text-gray-400 mt-3">Add your skills to discover relevant opportunities.</p>
        <a href="/profile" className="inline-block mt-5 bg-violet-600 px-5 py-3 rounded-xl">
          Go to Profile
        </a>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#0B0C14] text-white p-6 md:p-8">

      <div className="flex flex-wrap justify-between gap-4 mb-8">
        <div>
          <div className="flex gap-2 items-center text-violet-400 mb-2">
            <Sparkles size={18} />
            PROFILE-BASED DISCOVERY
          </div>

          <h1 className="text-3xl font-bold">Your Opportunity Matches</h1>

          <p className="text-gray-400 mt-2">
            Personalized recommendations based on your skills.
          </p>

          <p className="text-gray-500 text-sm mt-2">
            {profile?.name} · {profile?.degree} · {profile?.year}
          </p>
        </div>

        <button
          onClick={loadMatches}
          disabled={loading}
          className="h-fit flex gap-2 items-center bg-violet-600 hover:bg-violet-500 px-5 py-3 rounded-xl disabled:opacity-50"
        >
          <RefreshCw size={17} /> Refresh Matches
        </button>
      </div>

      <div className="grid md:grid-cols-3 gap-5 mb-8">
        {[
          ["Total Opportunities", opportunities.length, Target],
          ["High Matches", highMatches, Zap],
          ["Average Match", `${average}%`, Sparkles]
        ].map(([label, value, Icon]) => (
          <div key={label} className="bg-[#141521] border border-white/10 rounded-2xl p-5">
            <div className="flex justify-between text-gray-400">
              {label}
              <Icon className="text-violet-400" />
            </div>
            <h2 className="text-3xl font-bold mt-4">{value}</h2>
          </div>
        ))}
      </div>

      <h2 className="text-xl font-bold mb-2">Recommended for You</h2>
      <p className="text-gray-500 text-sm mb-5">Sorted by profile matching score.</p>

      {loading && (
        <div className="text-center py-16 text-violet-400">
          <Loader2 className="animate-spin mx-auto mb-3" size={35} />
          Searching relevant opportunities...
        </div>
      )}

      {error && !loading && (
        <div className="p-5 rounded-xl bg-red-500/10 text-red-400">
          <AlertCircle className="inline mr-2" />
          {error}
          <button onClick={loadMatches} className="ml-4 underline">Retry</button>
        </div>
      )}

      {!loading && !error && opportunities.length === 0 && (
        <p className="text-gray-400 py-10">No opportunities found. Try refreshing.</p>
      )}

      {!loading && !error && opportunities.map(item => (
        <div key={item.id} className="bg-[#141521] border border-white/10 rounded-2xl p-5 mb-5 hover:border-violet-500/40">

          <div className="flex flex-col md:flex-row justify-between gap-5">
            <div className="flex gap-4">
              <div className="w-12 h-12 rounded-xl bg-violet-500/10 flex items-center justify-center">
                <Briefcase className="text-violet-400" />
              </div>

              <div>
                <h3 className="font-semibold text-lg">{item.title}</h3>
                <p className="text-gray-400 text-sm mt-1">
                  {item.company} · {item.category}
                </p>
                <p className="text-gray-500 text-xs mt-3 flex gap-2 items-center">
                  <MapPin size={14} /> {profile.location || "Location not specified"}
                  <CalendarDays size={14} /> Deadline not verified
                </p>
              </div>
            </div>

            <div className="min-w-28">
              <p className="text-gray-400 text-xs">Match Score</p>
              <h2 className="text-2xl font-bold text-violet-400 mt-1">{item.score}%</h2>
              <div className="w-full bg-white/10 h-2 rounded-full mt-2">
                <div
                  className="bg-gradient-to-r from-violet-600 to-cyan-400 h-2 rounded-full"
                  style={{ width: `${item.score}%` }}
                />
              </div>
            </div>
          </div>

          <div className="border-t border-white/10 mt-5 pt-4">
            <p className="text-gray-400 text-xs mb-3">Matching Skills</p>

            {item.matchedSkills.length ? (
              <div className="flex flex-wrap gap-2">
                {item.matchedSkills.map(skill => (
                  <span key={skill} className="bg-green-500/10 text-green-400 px-3 py-1 rounded-lg text-xs">
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-xs">No direct skill matches found.</p>
            )}
          </div>

          <div className="flex justify-between items-center mt-5 gap-3">
            <span className={`text-sm ${item.score >= 70 ? "text-green-400" : "text-yellow-400"}`}>
              {item.score >= 70 ? <CheckCircle2 className="inline mr-1" size={16} /> : <AlertCircle className="inline mr-1" size={16} />}
              {item.score >= 70 ? "Good profile match" : "Partial profile match"}
            </span>

            <a
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-violet-600 hover:bg-violet-500 px-5 py-2.5 rounded-xl text-sm flex items-center gap-2"
            >
              View Opportunity <ArrowUpRight size={16} />
            </a>
          </div>
        </div>
      ))}

      <p className="text-xs text-gray-500 mt-8">
        Scores are keyword-based estimates using profile skills and preferences.
        Search results and eligibility are not independently verified.
      </p>
    </main>
  );
}