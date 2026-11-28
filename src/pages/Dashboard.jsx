import {
  BriefcaseBusiness,
  Trophy,
  GraduationCap,
  Bookmark,
  ArrowUpRight,
  Clock,
  MapPin,
  Sparkles,
  TrendingUp,
  CalendarDays,
  Search,
  ChevronRight
} from "lucide-react";

function Dashboard() {
  const stats = [
    {
      title: "Total Opportunities",
      value: "2,450+",
      change: "+12.8%",
      icon: BriefcaseBusiness,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      title: "AI Matches",
      value: "128",
      change: "+18.2%",
      icon: Sparkles,
      color: "text-violet-400",
      bg: "bg-violet-500/10",
    },
    {
      title: "Saved Opportunities",
      value: "24",
      change: "+4 this week",
      icon: Bookmark,
      color: "text-cyan-400",
      bg: "bg-cyan-500/10",
    },
    {
      title: "Applications",
      value: "08",
      change: "3 pending",
      icon: TrendingUp,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
    },
  ];

  const opportunities = [
    {
      title: "Software Development Intern",
      company: "Microsoft",
      type: "Internship",
      location: "Remote",
      skills: ["React", "JavaScript", "DSA"],
      match: "96%",
      color: "text-blue-400",
      logo: "M",
    },
    {
      title: "Google Summer of Code",
      company: "Google",
      type: "Open Source",
      location: "Remote",
      skills: ["Python", "Git", "Open Source"],
      match: "92%",
      color: "text-emerald-400",
      logo: "G",
    },
    {
      title: "AI Innovation Challenge",
      company: "Tech Innovation",
      type: "Competition",
      location: "Online",
      skills: ["AI/ML", "Python", "Research"],
      match: "88%",
      color: "text-violet-400",
      logo: "A",
    },
  ];

  return (
    <div className="min-h-screen bg-[#0B0C14] text-white p-8">

      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row md:items-center
      justify-between gap-5 mb-9">

        <div>
          <p className="text-violet-400 text-sm font-medium mb-2">
            FRIDAY, NOVEMBER 28, 2026
          </p>

          <h1 className="text-3xl font-bold tracking-tight">
            Welcome back, Student 👋
          </h1>

          <p className="text-gray-400 mt-2">
            Your next big opportunity is just around the corner.
          </p>
        </div>

        <button className="flex items-center gap-2 bg-violet-600
        hover:bg-violet-500 px-5 py-3 rounded-xl font-medium
        transition">
          <Search size={18} />
          Explore Opportunities
        </button>

      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4
      gap-5 mb-9">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div key={stat.title}
              className="bg-[#141521] border border-white/5
              rounded-2xl p-5 hover:border-violet-500/30
              transition duration-300">

              <div className="flex justify-between items-center">

                <div className={`w-11 h-11 rounded-xl ${stat.bg}
                flex items-center justify-center`}>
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

              <p className="text-emerald-400 text-xs mt-3">
                {stat.change}
              </p>

            </div>
          );
        })}

      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        {/* Recommended Opportunities */}
        <div className="xl:col-span-2 bg-[#141521]
        border border-white/5 rounded-2xl p-6">

          <div className="flex items-center justify-between mb-7">

            <div>
              <div className="flex items-center gap-2">
                <Sparkles size={19} className="text-violet-400" />
                <h2 className="text-xl font-bold">
                  Recommended for You
                </h2>
              </div>

              <p className="text-gray-500 text-sm mt-2">
                Opportunities matched with your profile
              </p>
            </div>

            <button className="text-violet-400 text-sm
            flex items-center gap-1 hover:text-violet-300">
              View all <ChevronRight size={16} />
            </button>

          </div>

          <div className="space-y-4">

            {opportunities.map((item) => (
              <div key={item.title}
                className="bg-[#1A1B29] border border-white/5
                rounded-xl p-5 hover:border-violet-500/30
                transition">

                <div className="flex flex-col sm:flex-row
                sm:items-start justify-between gap-4">

                  <div className="flex gap-4">

                    <div className="w-12 h-12 shrink-0 rounded-xl
                    bg-white/5 flex items-center justify-center
                    text-xl font-bold">
                      {item.logo}
                    </div>

                    <div>
                      <h3 className="font-semibold text-base">
                        {item.title}
                      </h3>

                      <p className="text-gray-400 text-sm mt-1">
                        {item.company}
                      </p>

                      <div className="flex flex-wrap gap-3 mt-3
                      text-xs text-gray-400">

                        <span className="flex items-center gap-1">
                          <BriefcaseBusiness size={13} />
                          {item.type}
                        </span>

                        <span className="flex items-center gap-1">
                          <MapPin size={13} />
                          {item.location}
                        </span>

                      </div>
                    </div>

                  </div>

                  <div className="sm:text-right">
                    <span className="text-emerald-400 text-lg
                    font-bold">
                      {item.match}
                    </span>

                    <p className="text-gray-500 text-xs">
                      Match score
                    </p>
                  </div>

                </div>

                <div className="flex flex-wrap gap-2 mt-5">

                  {item.skills.map((skill) => (
                    <span key={skill}
                      className="px-3 py-1 rounded-lg
                      bg-white/5 text-gray-300 text-xs">
                      {skill}
                    </span>
                  ))}

                </div>

              </div>
            ))}

          </div>

        </div>

        {/* Right Panel */}
        <div className="space-y-6">

          {/* AI Match Card */}
          <div className="bg-gradient-to-br from-violet-600/20
          to-blue-600/10 border border-violet-500/20
          rounded-2xl p-6">

            <div className="flex items-center gap-2 mb-4">
              <Sparkles size={20} className="text-violet-400" />
              <h2 className="font-bold">AI Profile Match</h2>
            </div>

            <div className="text-5xl font-bold mb-2">
              87<span className="text-2xl text-violet-400">%</span>
            </div>

            <p className="text-gray-400 text-sm">
              Your profile is looking strong. Improve your skills
              to unlock more opportunities.
            </p>

            <div className="w-full h-2 bg-white/10 rounded-full mt-5">
              <div className="h-2 w-[87%] bg-violet-500
              rounded-full"></div>
            </div>

            <button className="w-full mt-5 bg-violet-600/20
            hover:bg-violet-600/30 text-violet-300 py-3
            rounded-xl text-sm font-medium transition">
              Improve My Profile
            </button>

          </div>

          {/* Upcoming Deadlines */}
          <div className="bg-[#141521] border border-white/5
          rounded-2xl p-6">

            <div className="flex items-center justify-between mb-6">

              <h2 className="font-bold flex items-center gap-2">
                <CalendarDays size={19}
                  className="text-cyan-400" />
                Upcoming Deadlines
              </h2>

              <Clock size={17} className="text-gray-500" />

            </div>

            <div className="space-y-5">

              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl
                bg-red-500/10 flex items-center justify-center">
                  <Trophy size={19} className="text-red-400" />
                </div>

                <div className="flex-1">
                  <p className="text-sm font-medium">
                    Hackathon Registration
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Demo deadline
                  </p>
                </div>

                <span className="text-red-400 text-xs">
                  2 days
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl
                bg-blue-500/10 flex items-center justify-center">
                  <BriefcaseBusiness size={19}
                    className="text-blue-400" />
                </div>

                <div className="flex-1">
                  <p className="text-sm font-medium">
                    Internship Application
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Application closing
                  </p>
                </div>

                <span className="text-yellow-400 text-xs">
                  5 days
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl
                bg-emerald-500/10 flex items-center justify-center">
                  <GraduationCap size={19}
                    className="text-emerald-400" />
                </div>

                <div className="flex-1">
                  <p className="text-sm font-medium">
                    Scholarship Program
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Last date to apply
                  </p>
                </div>

                <span className="text-emerald-400 text-xs">
                  12 days
                </span>
              </div>

            </div>

          </div>

        </div>

      </div>

      {/* Footer */}
      <div className="mt-8 flex flex-col sm:flex-row
      justify-between gap-3 text-gray-600 text-xs">
        <p>© 2026 OpportunityRadar. Discover your future.</p>
        <p>Powered by AI · Built for Students</p>
      </div>

    </div>
  );
}

export default Dashboard;