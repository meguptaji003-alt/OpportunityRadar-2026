import {
  Search,
  Bell,
  ChevronDown,
  Command
} from "lucide-react";

function Topbar() {
  return (
    <header className="h-20 border-b border-white/10 bg-[#10111A]/80
    backdrop-blur-xl flex items-center justify-between px-8">

      {/* Search Bar */}
      <div className="relative w-96">

        <Search
          size={19}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
        />

        <input
          type="text"
          placeholder="Search opportunities, skills..."
          className="w-full bg-[#191A26] border border-white/10
          rounded-xl py-3 pl-11 pr-16 text-sm text-white
          placeholder-gray-500 outline-none
          focus:border-violet-500/60 transition"
        />

        <div className="absolute right-3 top-1/2 -translate-y-1/2
        flex items-center gap-1 text-gray-500 text-xs
        bg-white/5 px-2 py-1 rounded-md">

          <Command size={12} />
          K

        </div>

      </div>

      {/* Right Section */}
      <div className="flex items-center gap-6">

        {/* Notification */}
        <button className="relative text-gray-400 hover:text-white transition">

          <Bell size={21} />

          <span className="absolute -top-1 -right-1 w-2 h-2
          bg-violet-500 rounded-full border-2 border-[#10111A]">
          </span>

        </button>

        {/* Divider */}
        <div className="h-9 w-px bg-white/10"></div>

        {/* Profile */}
        <button className="flex items-center gap-3">

          <div className="w-10 h-10 rounded-full
          bg-gradient-to-br from-violet-500 to-blue-500
          flex items-center justify-center text-white font-bold">
            M
          </div>

          <div className="text-left">
            <p className="text-sm text-white font-medium">
              Student
            </p>

            <p className="text-xs text-gray-500">
              Free Plan
            </p>
          </div>

          <ChevronDown size={16} className="text-gray-500" />

        </button>

      </div>

    </header>
  );
}

export default Topbar;