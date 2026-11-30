import { useState } from "react";
import {
  Bookmark,
  BriefcaseBusiness,
  MapPin,
  CalendarDays,
  Trash2,
  ExternalLink,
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

  const getValidLink = (link) => {
    if (!link || typeof link !== "string") return null;

    try {
      const url = new URL(link);
      if (url.protocol === "https:" || url.protocol === "http:") {
        return url.href;
      }
      return null;
    } catch {
      return null;
    }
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
          {saved.map((item) => {
            const opportunityLink = getValidLink(item.link);

            return (
              <div
                key={item.id}
                className="bg-[#151622] border border-white/10 rounded-2xl p-6 hover:border-violet-500/40 transition"
              >
                <div className="flex justify-between items-start mb-5">
                  <div className="flex gap-4">
                    <div className="w-12 h-12 rounded-xl bg-violet-500/15 flex items-center justify-center text-violet-400">
                      <BriefcaseBusiness size={23} />
                    </div>

                    <div>
                      {opportunityLink ? (
                        <a
                          href={opportunityLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-lg hover:text-violet-400 transition"
                        >
                          {item.title}
                          <ExternalLink
                            size={14}
                            className="inline ml-2"
                          />
                        </a>
                      ) : (
                        <h3 className="font-semibold text-lg">
                          {item.title}
                        </h3>
                      )}

                      <p className="text-gray-400 text-sm mt-1">
                        {item.company || "Company not specified"}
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
                  {item.category && (
                    <span className="text-xs bg-violet-500/10 text-violet-400 px-3 py-1.5 rounded-lg">
                      {item.category}
                    </span>
                  )}

                  {(Array.isArray(item.skills) ? item.skills : []).map(
                    (skill, index) => (
                      <span
                        key={index}
                        className="text-xs bg-white/5 text-gray-400 px-3 py-1.5 rounded-lg"
                      >
                        {skill}
                      </span>
                    )
                  )}
                </div>

                <div className="flex flex-wrap justify-between gap-3 text-sm text-gray-400 border-t border-white/10 pt-4">
                  <span className="flex items-center gap-2">
                    <MapPin size={16} />
                    {item.location || "Location not specified"}
                  </span>

                  <span className="flex items-center gap-2">
                    <CalendarDays size={16} />
                    {item.deadline || "Deadline not specified"}
                  </span>
                </div>

                {opportunityLink ? (
                  <a
                    href={opportunityLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 w-full flex justify-center items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white py-3 rounded-xl font-medium transition"
                  >
                    View Opportunity
                    <ExternalLink size={16} />
                  </a>
                ) : (
                  <p className="mt-4 text-xs text-gray-500">
                    Original opportunity link is unavailable.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}

export default Saved;