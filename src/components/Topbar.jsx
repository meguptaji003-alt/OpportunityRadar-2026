import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Search,
  Bell,
  ChevronDown,
  Command,
} from "lucide-react";

function Topbar() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  // Get student profile
  const getProfile = () => {
    try {
      return JSON.parse(localStorage.getItem("studentProfile")) || {};
    } catch {
      return {};
    }
  };

  const profile = getProfile();

  const studentName = profile.name || "Student";

  // Search functionality
  const handleSearch = (e) => {
    e.preventDefault();

    if (!search.trim()) {
      navigate("/explore");
      return;
    }

    navigate(`/explore?search=${encodeURIComponent(search.trim())}`);
  };

  return (
    <header className="h-20 border-b border-white/10 bg-[#10111A]/80 backdrop-blur-xl flex items-center justify-between px-8">

      {/* Search Bar */}
      <form
        onSubmit={handleSearch}
        className="relative w-96"
      >
        <Search
          size={19}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
        />

        <input
          type="text"
          placeholder="Search opportunities, skills..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-[#191A26] border border-white/10 rounded-xl py-3 pl-11 pr-16 text-sm text-white placeholder-gray-500 outline-none focus:border-violet-500/60 transition"
        />

        <button
          type="submit"
          className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 text-gray-500 text-xs bg-white/5 px-2 py-1 rounded-md hover:text-white"
          title="Search"
        >
          <Command size={12} />
          K
        </button>
      </form>

      {/* Right Section */}
      <div className="flex items-center gap-6">

        {/* Notification */}
        <button
          type="button"
          className="relative text-gray-400 hover:text-white transition"
          title="Notifications"
        >
          <Bell size={21} />

          <span className="absolute -top-1 -right-1 w-2 h-2 bg-violet-500 rounded-full border-2 border-[#10111A]"></span>
        </button>

        {/* Divider */}
        <div className="h-9 w-px bg-white/10"></div>

        {/* Profile */}
        <button
          type="button"
          onClick={() => navigate("/profile")}
          className="flex items-center gap-3 hover:opacity-80 transition"
          title="Open Profile"
        >
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-blue-500 flex items-center justify-center text-white font-bold">
            {studentName.charAt(0).toUpperCase()}
          </div>

          <div className="text-left">
            <p className="text-sm text-white font-medium">
              {studentName}
            </p>

            <p className="text-xs text-gray-500">
              Student
            </p>
          </div>

          <ChevronDown size={16} className="text-gray-500" />
        </button>

      </div>
    </header>
  );
}

export default Topbar;
