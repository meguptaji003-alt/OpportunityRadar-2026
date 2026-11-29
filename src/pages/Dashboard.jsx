import { useMemo } from "react";
import { useNavigate } from "react-router-dom";

import {
  BriefcaseBusiness,
  Bookmark,
  ArrowUpRight,
  Clock,
  MapPin,
  Sparkles,
  CalendarDays,
  Search,
  ChevronRight,
  UserRound,
  Target,
  Trophy,
} from "lucide-react";

function readStorage(key, fallback) {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch {
    return fallback;
  }
}

function Dashboard() {
  const navigate = useNavigate();

  const profile = readStorage("studentProfile", {});
  const savedOpportunities = readStorage("savedOpportunities", []);

  const studentName = profile.name || "Student";

  const skills = (profile.skills || "")
    .split(",")
    .map((skill) => skill.trim().toLowerCase())
    .filter(Boolean);

  // Calculate profile match for saved opportunities
  const recommendations = useMemo(() => {
    return savedOpportunities
      .map((item) => {
        const text = [
          item.title,
          item.description,
          ...(item.skills || []),
        ]
          .join(" ")
          .toLowerCase();

        const matchedSkills = skills.filter((skill) =>
          text.includes(skill)
        );

        const score =
          skills.length > 0
            ? Math.round((matchedSkills.length / skills.length) * 100)
            : 0;

        return {
          ...item,
          match: score,
          matchedSkills,
        };
      })
      .sort((a, b) => b.match - a.match)
      .slice(0, 3);
  }, [savedOpportunities, profile.skills]);

  const highMatches = recommendations.filter(
    (item) => item.match >= 50
  ).length;

  // Get upcoming deadlines from saved opportunities
  const deadlines = savedOpportunities
    .filter(
      (item) =>
        item.deadline &&
        item.deadline !== "Not specified" &&
        !isNaN(Date.parse(item.deadline))
    )
    .map((item) => ({
      ...item,
      date: new Date(item.deadline),
    }))
    .filter((item) => item.date >= new Date())
    .sort((a, b) => a.date - b.date)
    .slice(0, 3);

  const stats = [
    {
      title: "Saved Opportunities",
      value: savedOpportunities.length,
      subtitle: "Your bookmarks",
      icon: Bookmark,
      color: "text-cyan-400",
      bg: "bg-cyan-500/10",
    },
    {
      title: "Profile Matches",
      value: recommendations.length,
      subtitle: "Based on saved opportunities",
      icon: Sparkles,
      color: "text-violet-400",
      bg: "bg-violet-500/10",
    },
    {
      title: "High Matches",
      value: highMatches,
      subtitle: "Match score above 50%",
      icon: Target,
      color: "text-yellow-400",
      bg: "bg-yellow-500/10",
    },
    {
      title: "Applications",
      value: "Not tracked",
      subtitle: "Application tracking coming soon",
      icon: BriefcaseBusiness,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
  ];

  return (
    <main className="min-h-screen bg-[#0B0C14] text-white p-6 md:p-8">

      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 mb-9">
        <div>
          <p className="text-violet-400 text-sm font-medium mb-2">
            {new Date().toLocaleDateString("en-IN", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            }).toUpperCase()}
          </p>

          <h1 className="text-3xl font-bold tracking-tight">
            Welcome back, {studentName} 👋
          </h1>

          <p className="text-gray-400 mt-2">
            Your next big opportunity is just around the corner.
          </p>
        </div>

        <button
          onClick={() => navigate("/explore")}
          className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 px-5 py-3 rounded-xl font-medium transition"
        >
          <Search size={18} />
          Explore Opportunities
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-9">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="bg-[#141521] border border-white/5 rounded-2xl p-5 hover:border-violet-500/30 transition"
            >
              <div className="flex justify-between items-center">
                <div className={`w-11 h-11 rounded-xl ${stat.bg} flex items-center justify-center`}>
                  <Icon size={22} className={stat.color} />
                </div>

                <ArrowUpRight size={18} className="text-gray-500" />
              </div>

              <h2 className="text-3xl font-bold mt-5">
                {stat.value}
              </h2>

              <p className="text-gray-400 text-sm mt-1">
                {stat.title}
              </p>

              <p className="text-gray-500 text-xs mt-3">
                {stat.subtitle}
              </p>
            </div>
          );
        })}

      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* Recommendations */}
        <div className="xl:col-span-2 bg-[#141521] border border-white/5 rounded-2xl p-6">

          <div className="flex items-center justify-between mb-7">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles size={19} className="text-violet-400" />
                <h2 className="text-xl font-bold">
                  Recommended for You
                </h2>
              </div>

              <p className="text-gray-500 text-sm mt-2">
                Based on your saved opportunities and profile skills.
              </p>
            </div>

            <button
              onClick={() => navigate("/ai-matches")}
              className="text-violet-400 text-sm flex items-center gap-1 hover:text-violet-300"
            >
              View all <ChevronRight size={16} />
            </button>
          </div>

          <div className="space-y-4">

            {recommendations.length > 0 ? (
              recommendations.map((item, index) => (
                <div
                  key={item.id || index}
                  className="bg-[#1A1B29] border border-white/5 rounded-xl p-5 hover:border-violet-500/30 transition"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">

                    <div className="flex gap-4">
                      <div className="w-12 h-12 shrink-0 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-400">
                        <BriefcaseBusiness size={22} />
                      </div>

                      <div>
                        <h3 className="font-semibold text-base">
                          {item.title}
                        </h3>

                        <p className="text-gray-400 text-sm mt-1">
                          {item.company || "External Organization"}
                        </p>

                        <div className="flex flex-wrap gap-3 mt-3 text-xs text-gray-400">
                          <span className="flex items-center gap-1">
                            <BriefcaseBusiness size={13} />
                            {item.category || "Opportunity"}
                          </span>

                          <span className="flex items-center gap-1">
                            <MapPin size={13} />
                            {item.location || "Not specified"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="sm:text-right">
                      <span className="text-violet-400 text-lg font-bold">
                        {item.match}%
                      </span>

                      <p className="text-gray-500 text-xs">
                        Profile match
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {item.matchedSkills.length > 0 ? (
                      item.matchedSkills.map((skill) => (
                        <span
                          key={skill}
                          className="px-3 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 text-xs"
                        >
                          {skill}
                        </span>
                      ))
                    ) : (
                      <span className="text-gray-500 text-xs">
                        No direct skill matches found.
                      </span>
                    )}
                  </div>

                  {item.link && (
                    <button
                      onClick={() => window.open(item.link, "_blank", "noopener,noreferrer")}
                      className="mt-4 text-violet-400 text-sm flex items-center gap-2 hover:text-violet-300"
                    >
                      View Opportunity
                      <ArrowUpRight size={15} />
                    </button>
                  )}
                </div>
              ))
            ) : (
              <div className="text-center py-12">
                <Bookmark size={35} className="mx-auto text-gray-600 mb-4" />

                <h3 className="font-semibold text-lg">
                  No saved opportunities yet
                </h3>

                <p className="text-gray-500 text-sm mt-2">
                  Explore opportunities and bookmark the ones you like.
                </p>

                <button
                  onClick={() => navigate("/explore")}
                  className="mt-5 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500"
                >
                  Explore Now
                </button>
              </div>
            )}

          </div>
        </div>

        {/* Right Panel */}
        <div className="space-y-6">

          {/* Profile Card */}
          <div className="bg-gradient-to-br from-violet-600/20 to-blue-600/10 border border-violet-500/20 rounded-2xl p-6">

            <div className="flex items-center gap-2 mb-4">
              <UserRound size={20} className="text-violet-400" />
              <h2 className="font-bold">Your Student Profile</h2>
            </div>

            <h3 className="text-xl font-bold">
              {studentName}
            </h3>

            <p className="text-gray-400 text-sm mt-2">
              {profile.degree || "Degree not added"} · {profile.year || "Year not added"}
            </p>

            <p className="text-gray-400 text-sm mt-1">
              {profile.college || "College not added"}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {skills.length > 0 ? (
                skills.slice(0, 5).map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 rounded-lg bg-white/10 text-gray-300 text-xs"
                  >
                    {skill}
                  </span>
                ))
              ) : (
                <span className="text-gray-500 text-xs">
                  Add skills to your profile.
                </span>
              )}
            </div>

            <button
              onClick={() => navigate("/profile")}
              className="w-full mt-5 bg-violet-600/20 hover:bg-violet-600/30 text-violet-300 py-3 rounded-xl text-sm font-medium transition"
            >
              Improve My Profile
            </button>

          </div>

          {/* Upcoming Deadlines */}
          <div className="bg-[#141521] border border-white/5 rounded-2xl p-6">

            <div className="flex items-center justify-between mb-6">
              <h2 className="font-bold flex items-center gap-2">
                <CalendarDays size={19} className="text-cyan-400" />
                Upcoming Deadlines
              </h2>

              <Clock size={17} className="text-gray-500" />
            </div>

            <div className="space-y-5">

              {deadlines.length > 0 ? (
                deadlines.map((item, index) => (
                  <div key={item.id || index} className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center">
                      <Trophy size={18} className="text-cyan-400" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {item.title}
                      </p>

                      <p className="text-xs text-gray-500 mt-1">
                        {item.date.toLocaleDateString("en-IN")}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-sm">
                  No verified upcoming deadlines found in your bookmarks.
                </p>
              )}

            </div>

            <button
              onClick={() => navigate("/deadlines")}
              className="mt-6 text-violet-400 text-sm flex items-center gap-1 hover:text-violet-300"
            >
              View Deadlines <ChevronRight size={15} />
            </button>

          </div>

        </div>
      </div>

      {/* Footer */}
      <div className="mt-8 flex flex-col sm:flex-row justify-between gap-3 text-gray-600 text-xs">
        <p>© 2026 OpportunityRadar. Discover your future.</p>
        <p>Built for Students</p>
      </div>

    </main>
  );
}

export default Dashboard;