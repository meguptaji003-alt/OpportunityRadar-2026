import { useState } from "react";
import {
  User,
  GraduationCap,
  Code,
  MapPin,
  BriefcaseBusiness,
  Save,
  CheckCircle,
  FileText,
  Sparkles,
  Loader2,
  AlertCircle,
  Award,
  Lightbulb,
  Target,
} from "lucide-react";

import ResumeUpload from "../components/ResumeUpload";

const opportunityOptions = [
  "Internships",
  "Hackathons",
  "Scholarships",
  "Competitions",
  "Full-time Jobs",
];

const API_URL =
  import.meta.env.VITE_RESUME_API_URL || "http://127.0.0.1:8001";

function Profile() {
  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem("studentProfile");

    return saved
      ? JSON.parse(saved)
      : {
          name: "",
          college: "",
          degree: "B.Tech",
          year: "3rd Year",
          skills: "",
          location: "India",
          opportunities: ["Internships", "Hackathons"],
        };
  });

  const [savedMessage, setSavedMessage] = useState(false);

  // ATS Analysis States
  const [analysis, setAnalysis] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleOpportunityChange = (option) => {
    setProfile((prev) => ({
      ...prev,
      opportunities: prev.opportunities.includes(option)
        ? prev.opportunities.filter((item) => item !== option)
        : [...prev.opportunities, option],
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();

    localStorage.setItem("studentProfile", JSON.stringify(profile));

    setSavedMessage(true);

    setTimeout(() => {
      setSavedMessage(false);
    }, 3000);
  };

  // Resume ATS Analysis
  const handleAnalyzeResume = async () => {
    setAnalysisError("");
    setAnalysis(null);

    const uploadedResume = localStorage.getItem("uploadedResume");

    if (!uploadedResume) {
      setAnalysisError("Please upload your resume first.");
      return;
    }

    let resumeData;

    try {
      resumeData = JSON.parse(uploadedResume);
    } catch {
      setAnalysisError("Resume information is invalid. Please upload again.");
      return;
    }

    if (!resumeData.resume_id) {
      setAnalysisError("Resume ID not found. Please upload your resume again.");
      return;
    }

    setAnalyzing(true);

    try {
      const response = await fetch(
        `${API_URL}/api/resume/analyze/${resumeData.resume_id}`,
        {
          method: "POST",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.detail || data.message || "Resume analysis failed.");
      }

      setAnalysis(data.analysis);
    } catch (error) {
      setAnalysisError(
        error.message || "Unable to analyze resume. Please try again."
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return "text-green-400";
    if (score >= 60) return "text-yellow-400";
    return "text-red-400";
  };

  return (
    <div className="min-h-screen p-6 md:p-8 text-white">

      {/* Header */}
      <div className="mb-8">
        <p className="text-sm text-violet-400 mb-2">
          PERSONALIZATION
        </p>

        <h1 className="text-3xl font-bold">
          Student Profile
        </h1>

        <p className="text-gray-400 mt-2">
          Build your profile to discover opportunities that match your goals.
        </p>
      </div>

      <form onSubmit={handleSave} className="max-w-4xl space-y-6">

        {/* Basic Information */}
        <div className="bg-[#151622] border border-white/10 rounded-2xl p-6">

          <div className="flex items-center gap-3 mb-6">
            <User className="text-violet-400" />
            <h2 className="text-xl font-semibold">
              Basic Information
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-5">

            <div>
              <label className="text-sm text-gray-400">
                Full Name
              </label>

              <input
                type="text"
                name="name"
                value={profile.name}
                onChange={handleChange}
                placeholder="Enter your name"
                required
                className="w-full mt-2 p-3 rounded-xl bg-[#0B0C14] border border-white/10 outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="text-sm text-gray-400">
                College / University
              </label>

              <input
                type="text"
                name="college"
                value={profile.college}
                onChange={handleChange}
                placeholder="Enter college name"
                className="w-full mt-2 p-3 rounded-xl bg-[#0B0C14] border border-white/10 outline-none focus:border-violet-500"
              />
            </div>

          </div>
        </div>

        {/* Education */}
        <div className="bg-[#151622] border border-white/10 rounded-2xl p-6">

          <div className="flex items-center gap-3 mb-6">
            <GraduationCap className="text-cyan-400" />
            <h2 className="text-xl font-semibold">
              Education Details
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-5">

            <div>
              <label className="text-sm text-gray-400">
                Degree
              </label>

              <select
                name="degree"
                value={profile.degree}
                onChange={handleChange}
                className="w-full mt-2 p-3 rounded-xl bg-[#0B0C14] border border-white/10 outline-none"
              >
                <option>B.Tech</option>
                <option>B.E.</option>
                <option>BCA</option>
                <option>MCA</option>
                <option>B.Sc</option>
                <option>M.Sc</option>
                <option>MBA</option>
                <option>Other</option>
              </select>
            </div>

            <div>
              <label className="text-sm text-gray-400">
                Current Year
              </label>

              <select
                name="year"
                value={profile.year}
                onChange={handleChange}
                className="w-full mt-2 p-3 rounded-xl bg-[#0B0C14] border border-white/10 outline-none"
              >
                <option>1st Year</option>
                <option>2nd Year</option>
                <option>3rd Year</option>
                <option>4th Year</option>
                <option>Graduate</option>
              </select>
            </div>

          </div>
        </div>

        {/* Skills */}
        <div className="bg-[#151622] border border-white/10 rounded-2xl p-6">

          <div className="flex items-center gap-3 mb-6">
            <Code className="text-green-400" />
            <h2 className="text-xl font-semibold">
              Technical Skills
            </h2>
          </div>

          <label className="text-sm text-gray-400">
            Your Skills
          </label>

          <textarea
            name="skills"
            value={profile.skills}
            onChange={handleChange}
            placeholder="Example: C++, Python, React, HTML, CSS, SQL"
            rows="3"
            className="w-full mt-2 p-3 rounded-xl bg-[#0B0C14] border border-white/10 outline-none focus:border-violet-500 resize-none"
          />

          <p className="text-xs text-gray-500 mt-2">
            Separate multiple skills using commas.
          </p>
        </div>

        {/* Preferences */}
        <div className="bg-[#151622] border border-white/10 rounded-2xl p-6">

          <div className="flex items-center gap-3 mb-6">
            <BriefcaseBusiness className="text-orange-400" />
            <h2 className="text-xl font-semibold">
              Opportunity Preferences
            </h2>
          </div>

          <p className="text-sm text-gray-400 mb-4">
            What opportunities are you interested in?
          </p>

          <div className="grid sm:grid-cols-2 gap-3">

            {opportunityOptions.map((option) => (
              <label
                key={option}
                className="flex items-center gap-3 p-3 rounded-xl bg-[#0B0C14] border border-white/10 cursor-pointer hover:border-violet-500"
              >
                <input
                  type="checkbox"
                  checked={profile.opportunities.includes(option)}
                  onChange={() => handleOpportunityChange(option)}
                  className="accent-violet-500 w-4 h-4"
                />

                <span className="text-sm">
                  {option}
                </span>
              </label>
            ))}

          </div>
        </div>

        {/* Location */}
        <div className="bg-[#151622] border border-white/10 rounded-2xl p-6">

          <div className="flex items-center gap-3 mb-5">
            <MapPin className="text-pink-400" />
            <h2 className="text-xl font-semibold">
              Preferred Location
            </h2>
          </div>

          <input
            type="text"
            name="location"
            value={profile.location}
            onChange={handleChange}
            placeholder="Example: India, Remote, Jaipur"
            className="w-full p-3 rounded-xl bg-[#0B0C14] border border-white/10 outline-none focus:border-violet-500"
          />
        </div>

        {/* Resume Upload */}
        <ResumeUpload />

        {/* ATS Resume Analysis */}
        <div className="bg-[#151622] border border-white/10 rounded-2xl p-6">

          <div className="flex items-center gap-3 mb-5">
            <Sparkles className="text-violet-400" size={23} />

            <div>
              <h2 className="text-xl font-semibold">
                AI Resume Analyzer
              </h2>

              <p className="text-sm text-gray-400 mt-1">
                Analyze your resume and get an estimated ATS score.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAnalyzeResume}
            disabled={analyzing}
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed font-semibold transition"
          >
            {analyzing ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Analyzing Resume...
              </>
            ) : (
              <>
                <FileText size={18} />
                Analyze Resume
              </>
            )}
          </button>

          {/* Error */}
          {analysisError && (
            <div className="mt-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center gap-2 text-sm">
              <AlertCircle size={18} />
              {analysisError}
            </div>
          )}

          {/* Analysis Results */}
          {analysis && (
            <div className="mt-7 space-y-6">

              {/* ATS Score */}
              <div className="p-5 rounded-2xl bg-[#0B0C14] border border-white/10">

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

                  <div>
                    <p className="text-gray-400 text-sm">
                      Estimated ATS Score
                    </p>

                    <h3 className={`text-5xl font-bold mt-2 ${getScoreColor(analysis.ats_score)}`}>
                      {analysis.ats_score}
                      <span className="text-xl text-gray-500">/100</span>
                    </h3>
                  </div>

                  <Award
                    size={55}
                    className={getScoreColor(analysis.ats_score)}
                  />

                </div>

                <div className="w-full h-3 bg-gray-700 rounded-full mt-5 overflow-hidden">
                  <div
                    className="h-full bg-violet-500 rounded-full transition-all duration-700"
                    style={{
                      width: `${Math.min(100, Math.max(0, analysis.ats_score))}%`,
                    }}
                  />
                </div>

                <p className="text-sm text-gray-400 mt-4">
                  {analysis.candidate_summary}
                </p>

                <p className="text-xs text-yellow-500 mt-3">
                  This is an estimated score based on rule-based analysis,
                  not a guaranteed score from an employer's ATS.
                </p>
              </div>

              {/* Score Breakdown */}
              <div>
                <h3 className="font-semibold mb-4">
                  Score Breakdown
                </h3>

                <div className="grid sm:grid-cols-2 gap-3">

                  {Object.entries(analysis.score_breakdown || {}).map(
                    ([key, value]) => (
                      <div
                        key={key}
                        className="p-4 rounded-xl bg-[#0B0C14] border border-white/10"
                      >
                        <div className="flex justify-between gap-3">
                          <span className="text-sm text-gray-400 capitalize">
                            {key.replaceAll("_", " ")}
                          </span>

                          <span className="font-semibold text-violet-400">
                            {value}
                          </span>
                        </div>
                      </div>
                    )
                  )}

                </div>
              </div>

              {/* Technical Skills */}
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Code size={18} className="text-green-400" />
                  Detected Technical Skills
                </h3>

                <div className="flex flex-wrap gap-2">

                  {analysis.technical_skills?.length > 0 ? (
                    analysis.technical_skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-3 py-2 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400 text-sm"
                      >
                        {skill}
                      </span>
                    ))
                  ) : (
                    <p className="text-gray-500 text-sm">
                      No technical skills detected.
                    </p>
                  )}

                </div>
              </div>

              {/* Recommended Roles */}
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Target size={18} className="text-cyan-400" />
                  Recommended Roles
                </h3>

                <div className="flex flex-wrap gap-2">

                  {analysis.recommended_roles?.map((role) => (
                    <span
                      key={role}
                      className="px-3 py-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-sm"
                    >
                      {role}
                    </span>
                  ))}

                </div>
              </div>

              {/* Strengths */}
              <div>
                <h3 className="font-semibold mb-3 text-green-400">
                  Resume Strengths
                </h3>

                <div className="space-y-2">

                  {analysis.strengths?.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-2 text-sm text-gray-300"
                    >
                      <CheckCircle
                        size={17}
                        className="text-green-400 mt-0.5 shrink-0"
                      />
                      {item}
                    </div>
                  ))}

                </div>
              </div>

              {/* Missing Keywords */}
              <div>
                <h3 className="font-semibold mb-3 text-yellow-400">
                  Missing Keywords
                </h3>

                <div className="flex flex-wrap gap-2">

                  {analysis.missing_keywords?.length > 0 ? (
                    analysis.missing_keywords.map((keyword) => (
                      <span
                        key={keyword}
                        className="px-3 py-2 rounded-lg bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 text-sm"
                      >
                        {keyword}
                      </span>
                    ))
                  ) : (
                    <p className="text-gray-500 text-sm">
                      No missing keywords detected.
                    </p>
                  )}

                </div>
              </div>

              {/* Improvement Suggestions */}
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Lightbulb size={18} className="text-orange-400" />
                  Improvement Suggestions
                </h3>

                <div className="space-y-3">

                  {analysis.improvement_suggestions?.map((item, index) => (
                    <div
                      key={index}
                      className="p-3 rounded-xl bg-[#0B0C14] border border-white/10 text-sm text-gray-300"
                    >
                      {index + 1}. {item}
                    </div>
                  ))}

                </div>
              </div>

            </div>
          )}

        </div>

        {/* Save Button */}
        <div className="flex items-center gap-4 pb-8">

          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 font-semibold transition"
          >
            <Save size={18} />
            Save Profile
          </button>

          {savedMessage && (
            <span className="flex items-center gap-2 text-green-400 text-sm">
              <CheckCircle size={18} />
              Profile saved successfully!
            </span>
          )}

        </div>

      </form>
    </div>
  );
}

export default Profile;