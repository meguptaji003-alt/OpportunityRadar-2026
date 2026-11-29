import { useState } from "react";
import {
  CalendarDays,
  Clock,
  AlertTriangle,
  CheckCircle,
  MapPin,
  Trash2,
} from "lucide-react";

function Deadlines() {
  const [opportunities, setOpportunities] = useState(() => {
    try {
      const stored = localStorage.getItem("savedOpportunities");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const getDaysRemaining = (deadline) => {
    const date = new Date(deadline);

    if (isNaN(date.getTime())) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const target = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate()
    );

    return Math.ceil((target - today) / (1000 * 60 * 60 * 24));
  };

  const validOpportunities = opportunities
    .map((item) => ({
      ...item,
      daysLeft: getDaysRemaining(item.deadline),
    }))
    .filter((item) => item.daysLeft !== null)
    .sort((a, b) => a.daysLeft - b.daysLeft);

  const upcoming = validOpportunities.filter(
    (item) => item.daysLeft > 3
  );

  const urgent = validOpportunities.filter(
    (item) => item.daysLeft >= 0 && item.daysLeft <= 3
  );

  const expired = validOpportunities.filter(
    (item) => item.daysLeft < 0
  );

  const removeOpportunity = (id) => {
    const updated = opportunities.filter((item) => item.id !== id);
    setOpportunities(updated);
    localStorage.setItem("savedOpportunities", JSON.stringify(updated));
  };

  const getDeadlineLabel = (days) => {
    if (days < 0) return `Expired ${Math.abs(days)} days ago`;
    if (days === 0) return "Deadline is today!";
    if (days === 1) return "1 day remaining";
    return `${days} days remaining`;
  };

  const stats = [
    {
      title: "Total Tracked",
      value: opportunities.length,
      icon: CalendarDays,
    },
    {
      title: "Upcoming",
      value: upcoming.length,
      icon: Clock,
    },
    {
      title: "Urgent",
      value: urgent.length,
      icon: AlertTriangle,
    },
    {
      title: "Expired",
      value: expired.length,
      icon: CheckCircle,
    },
  ];

  return (
    <div className="min-h-screen bg-[#0B0C14] text-white p-6 md:p-8">
      <div className="mb-8">
        <p className="text-sm text-violet-400 mb-2">STAY ON TRACK</p>
        <h1 className="text-3xl font-bold">Deadline Tracker</h1>
        <p className="text-gray-400 mt-2">
          Never miss an opportunity deadline.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="bg-[#151725] border border-white/10 rounded-xl p-5"
            >
              <Icon className="text-violet-400 mb-3" size={22} />
              <p className="text-gray-400 text-sm">{stat.title}</p>
              <h2 className="text-3xl font-bold mt-1">{stat.value}</h2>
            </div>
          );
        })}
      </div>

      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Your Deadlines</h2>
        <span className="text-sm text-gray-400">
          {validOpportunities.length} opportunities
        </span>
      </div>

      {validOpportunities.length === 0 ? (
        <div className="bg-[#151725] border border-white/10 rounded-xl p-12 text-center">
          <CalendarDays size={40} className="mx-auto text-gray-500 mb-4" />
          <h3 className="text-lg font-semibold">No deadlines to track</h3>
          <p className="text-gray-400 text-sm mt-2">
            Save opportunities from Explore to track their deadlines here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {validOpportunities.map((item) => (
            <div
              key={item.id}
              className="bg-[#151725] border border-white/10 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs bg-violet-500/20 text-violet-300 px-3 py-1 rounded-full">
                    {item.category}
                  </span>

                  {item.daysLeft >= 0 && item.daysLeft <= 3 && (
                    <span className="text-xs bg-red-500/20 text-red-400 px-3 py-1 rounded-full">
                      Urgent
                    </span>
                  )}

                  {item.daysLeft < 0 && (
                    <span className="text-xs bg-gray-500/20 text-gray-400 px-3 py-1 rounded-full">
                      Expired
                    </span>
                  )}
                </div>

                <h3 className="text-lg font-semibold">{item.title}</h3>

                <p className="text-gray-400 text-sm mt-1">
                  {item.company}
                </p>

                <div className="flex items-center gap-4 mt-3 text-sm text-gray-400">
                  <span className="flex items-center gap-1">
                    <MapPin size={14} />
                    {item.location}
                  </span>

                  <span className="flex items-center gap-1">
                    <CalendarDays size={14} />
                    {item.deadline}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between md:justify-end gap-5">
                <p
                  className={`text-sm font-semibold ${
                    item.daysLeft < 0
                      ? "text-gray-400"
                      : item.daysLeft <= 3
                      ? "text-red-400"
                      : "text-green-400"
                  }`}
                >
                  {getDeadlineLabel(item.daysLeft)}
                </p>

                <button
                  onClick={() => removeOpportunity(item.id)}
                  className="text-gray-500 hover:text-red-400 transition"
                  title="Remove from saved opportunities"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Deadlines;