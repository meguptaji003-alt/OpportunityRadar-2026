import {
  LayoutDashboard,
  Compass,
  Sparkles,
  Bookmark,
  CalendarDays,
  UserRound,
  Settings,
  Radar,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

import { useState } from "react";

function Sidebar() {
  const [activeItem, setActiveItem] = useState("Overview");
  const [collapsed, setCollapsed] = useState(false);

  const menuItems = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "Explore", icon: Compass },
    { name: "AI Matches", icon: Sparkles },
    { name: "Saved", icon: Bookmark },
    { name: "Deadlines", icon: CalendarDays },
  ];

  return (
    <aside
      className={`h-screen bg-[#10111A] border-r border-white/10 
      flex flex-col transition-all duration-300
      ${collapsed ? "w-20" : "w-64"}`}
    >
      {/* Logo */}
      <div className="h-20 flex items-center px-6 border-b border-white/10">

        <div className="w-10 h-10 rounded-xl bg-gradient-to-br 
        from-violet-600 to-blue-500 flex items-center justify-center">

          <Radar size={23} className="text-white" />

        </div>

        {!collapsed && (
          <div className="ml-3">
            <h1 className="text-white text-lg font-bold">
              Opportunity<span className="text-violet-400">Radar</span>
            </h1>

            <p className="text-gray-500 text-xs">
              Discover your future
            </p>
          </div>
        )}

      </div>

      {/* Navigation */}
      <div className="flex-1 px-4 py-7">

        {!collapsed && (
          <p className="text-gray-500 text-xs font-semibold uppercase 
          tracking-widest mb-5 px-3">
            Workspace
          </p>
        )}

        <nav className="space-y-2">

          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeItem === item.name;

            return (
              <button
                key={item.name}
                onClick={() => setActiveItem(item.name)}
                title={collapsed ? item.name : ""}
                className={`w-full flex items-center gap-3 px-3 py-3 
                rounded-xl transition-all duration-200
                ${
                  isActive
                    ? "bg-violet-600/20 text-violet-400 border border-violet-500/20"
                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >

                <Icon size={20} />

                {!collapsed && (
                  <span className="text-sm font-medium">
                    {item.name}
                  </span>
                )}

                {isActive && !collapsed && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full 
                  bg-violet-400"></span>
                )}

              </button>
            );
          })}

        </nav>

        {!collapsed && (
          <div className="mt-10">

            <p className="text-gray-500 text-xs font-semibold uppercase 
            tracking-widest mb-5 px-3">
              Account
            </p>

            <button
              onClick={() => setActiveItem("Profile")}
              className="w-full flex items-center gap-3 px-3 py-3 
              rounded-xl text-gray-400 hover:bg-white/5 
              hover:text-white transition"
            >
              <UserRound size={20} />
              <span className="text-sm">My Profile</span>
            </button>

            <button
              onClick={() => setActiveItem("Settings")}
              className="w-full flex items-center gap-3 px-3 py-3 
              rounded-xl text-gray-400 hover:bg-white/5 
              hover:text-white transition"
            >
              <Settings size={20} />
              <span className="text-sm">Settings</span>
            </button>

          </div>
        )}

      </div>

      {/* Collapse Button */}
      <div className="p-4 border-t border-white/10">

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-full flex items-center justify-center gap-2 
          py-3 rounded-xl text-gray-400 hover:bg-white/5 
          hover:text-white transition"
        >

          {collapsed ? (
            <ChevronRight size={20} />
          ) : (
            <>
              <ChevronLeft size={20} />
              <span className="text-sm">Collapse Sidebar</span>
            </>
          )}

        </button>

      </div>

    </aside>
  );
}

export default Sidebar;