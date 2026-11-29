import { useState } from "react";
import {
  Bookmark,
  BriefcaseBusiness,
  MapPin,
  CalendarDays,
  Trash2,
} from "lucide-react";

function Saved() {
  const [saved, setSaved] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("savedOpportunities") || "[]"
      );
    } catch {
      return [];
    }
  });

  const removeSaved = (id) => {
    const updatedSaved = saved.filter((item) => item.id !== id);

    setSaved(updatedSaved);

    localStorage.setItem(
      "savedOpportunities",
      JSON.stringify(updatedSaved)
    );
  };

  return (
    <main className="p-8 text-white">

      <div className="mb-8">
        <p className="text-violet-400 text-sm font-semibold mb-2">
          YOUR COLLECTION
        </p>

        <h1 className="text-3xl font-bold mb-2">
          Saved Opportunities
        </h1>

        <p className="text-gray-400">
          Keep track of opportunities you are interested in.
        </p>
      </div>

      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-semibold">
          Your Bookmarks
        </h2>

        <span className="text-sm text-gray-400">
          {saved.length} saved
        </span>
      </div>

      {saved.length === 0 ? (
        <div className="bg-[#151622] border border-white/10 rounded-2xl p-12 text-center">
          <Bookmark size={40} className="mx-auto text-gray-500 mb-4" />

          <h2 className="text-xl font-semibold mb-2">
            No saved opportunities yet
          </h2>

          <p className="text-gray-400">
            Explore opportunities and bookmark the ones you like.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {saved.map((item) => (
            <div
              key={item.id}
              className="bg-[#151622] border border-white/10 rounded-2xl p-6"
            >
              <div className="flex justify-between items-start mb-5">
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-xl bg-violet-500/15 flex items-center justify-center text-violet-400">
                    <BriefcaseBusiness size={23} />
                  </div>

                  <div>
                    <h3 className="font-semibold text-lg">
                      {item.title}
                    </h3>

                    <p className="text-gray-400 text-sm mt-1">
                      {item.company}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => removeSaved(item.id)}
                  title="Remove bookmark"
                  className="p-2 rounded-lg text-red-400 hover:bg-red-500/10"
                >
                  <Trash2 size={20} />
                </button>
              </div>

              <div className="flex flex-wrap gap-2 mb-5">
                <span className="text-xs bg-violet-500/10 text-violet-400 px-3 py-1.5 rounded-lg">
                  {item.category}
                </span>

                {item.skills.map((skill) => (
                  <span
                    key={skill}
                    className="text-xs bg-white/5 text-gray-400 px-3 py-1.5 rounded-lg"
                  >
                    {skill}
                  </span>
                ))}
              </div>

              <div className="flex justify-between text-sm text-gray-400 border-t border-white/10 pt-4">
                <span className="flex items-center gap-2">
                  <MapPin size={16} />
                  {item.location}
                </span>

                <span className="flex items-center gap-2">
                  <CalendarDays size={16} />
                  {item.deadline}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

    </main>
  );
}

export default Saved;