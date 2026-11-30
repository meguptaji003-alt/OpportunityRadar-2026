import { useState, useEffect } from "react";

import {
  Search,
  MapPin,
  CalendarDays,
  Bookmark,
  BriefcaseBusiness,
  Filter,
  Check,
  ExternalLink,
  Loader2,
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function Explore() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [saved, setSaved] = useState(() => {
    try {
      const stored = localStorage.getItem("savedOpportunities");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const categories = [
    "All",
    "Internship",
    "Hackathon",
    "Competition",
    "Scholarship",
  ];

  // Generate category-based search queries
  const getCategoryQuery = (selectedCategory, searchTerm = search) => {
    const categoryQueries = {
      All: "internships hackathons scholarships competitions",
      Internship: "internships for college students",
      Hackathon: "student hackathons",
      Competition: "student coding and innovation competitions",
      Scholarship: "scholarships for college students",
    };

    const baseQuery = categoryQueries[selectedCategory];

    return `${searchTerm.trim() ? searchTerm.trim() + " " : ""}${baseQuery} India 2026`;
  };

  // Fetch live opportunities from FastAPI
  const fetchOpportunities = async (query, selectedCategory = "All") => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/api/opportunities/search?query=${encodeURIComponent(
  query
)}`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch opportunities");
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "API request failed");
      }

      const formattedData = data.opportunities.map((item) => {
        let company = "External Organization";

        try {
          company = new URL(item.link).hostname
            .replace("www.", "")
            .split(".")[0];
        } catch {
          company = "External Organization";
        }

        const text = `${item.title || ""} ${
          item.description || ""
        }`.toLowerCase();

        let detectedCategory = selectedCategory;

        if (selectedCategory === "All") {
          detectedCategory = "Internship";

          if (text.includes("hackathon")) {
            detectedCategory = "Hackathon";
          } else if (
            text.includes("scholarship") ||
            text.includes("fellowship")
          ) {
            detectedCategory = "Scholarship";
          } else if (
            text.includes("competition") ||
            text.includes("challenge")
          ) {
            detectedCategory = "Competition";
          }
        }

        return {
          id: `live-${item.link}`,
          title: item.title || "Untitled Opportunity",
          company,
          category: detectedCategory,
          location: "India / Online",
          deadline: "Not specified",
          skills: [],
          type: "Web Search Result",
          description: item.description || "",
          link: item.link,
          source: item.source,
        };
      });

      setOpportunities(formattedData);
    } catch (err) {
      setError(err.message);
      setOpportunities([]);
    } finally {
      setLoading(false);
    }
  };

  // Initial API call
  useEffect(() => {
  fetchOpportunities(
    getCategoryQuery("All"),
    "All"
  );
}, []);

  // Search button
  const handleSearch = (e) => {
    e.preventDefault();
    fetchOpportunities(getCategoryQuery(category), category);
  };

  // Category-based live search
  const handleCategoryChange = (selectedCategory) => {
    setCategory(selectedCategory);

    fetchOpportunities(
      getCategoryQuery(selectedCategory),
      selectedCategory
    );
  };

  // Save or remove opportunity
  const toggleSave = (item) => {
    const alreadySaved = saved.some(
      (savedItem) => savedItem.id === item.id
    );

    const updatedSaved = alreadySaved
      ? saved.filter((savedItem) => savedItem.id !== item.id)
      : [...saved, item];

    setSaved(updatedSaved);

    localStorage.setItem(
      "savedOpportunities",
      JSON.stringify(updatedSaved)
    );
  };

  // Filter displayed opportunities
  const filteredOpportunities = opportunities.filter((item) => {
    return category === "All" || item.category === category;
  });

  return (
    <main className="p-8 text-white">

      <div className="mb-8">
        <p className="text-violet-400 text-sm font-semibold mb-2">
          LIVE OPPORTUNITY DISCOVERY
        </p>

        <h1 className="text-3xl font-bold mb-2">
          Explore Opportunities
        </h1>

        <p className="text-gray-400">
          Discover opportunities collected from web search.
        </p>
      </div>

      {/* Search Bar */}
      <form
        onSubmit={handleSearch}
        className="flex items-center gap-3 bg-[#151622] border border-white/10 rounded-xl px-4 py-4 mb-6"
      >
        <Search className="text-gray-400" size={21} />

        <input
          type="text"
          placeholder="Search internships, companies or skills..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-transparent outline-none w-full text-white placeholder-gray-500"
        />

        <button
          type="submit"
          disabled={loading}
          className="bg-violet-600 hover:bg-violet-700 px-5 py-2 rounded-lg text-sm disabled:opacity-50"
        >
          Search
        </button>
      </form>

      {/* Category Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-8">
        <Filter size={19} className="text-gray-400" />

        {categories.map((item) => (
          <button
            key={item}
            onClick={() => handleCategoryChange(item)}
            disabled={loading}
            className={`px-5 py-2 rounded-lg text-sm transition ${
              category === item
                ? "bg-violet-600 text-white"
                : "bg-[#151622] text-gray-400 border border-white/10 hover:border-violet-500"
            } disabled:opacity-50`}
          >
            {item}
          </button>
        ))}
      </div>

      {/* Results Count */}
      <div className="flex justify-between items-center mb-5">
        <h2 className="text-lg font-semibold">
          Search Results
        </h2>

        <span className="text-sm text-gray-400">
          {filteredOpportunities.length} results
        </span>
      </div>

      {/* Loading */}
      {loading && (
        <div className="text-center py-16 text-violet-400">
          <Loader2 size={35} className="animate-spin mx-auto mb-4" />
          Fetching live opportunities...
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-6 text-center">
          <p className="text-red-400">{error}</p>

          <button
            onClick={() =>
              fetchOpportunities(
                getCategoryQuery(category),
                category
              )
            }
            className="mt-4 bg-violet-600 px-5 py-2 rounded-lg"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Opportunity Cards */}
      {!loading && !error && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

          {filteredOpportunities.map((item) => {
            const isSaved = saved.some(
              (savedItem) => savedItem.id === item.id
            );

            return (
              <div
                key={item.id}
                className="bg-[#151622] border border-white/10 rounded-2xl p-6 hover:border-violet-500/50 transition"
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
                    onClick={() => toggleSave(item)}
                    className="p-2 rounded-lg text-violet-400"
                    title="Save opportunity"
                  >
                    <Bookmark
                      size={21}
                      fill={isSaved ? "currentColor" : "none"}
                    />
                  </button>

                </div>

                <div className="flex flex-wrap gap-2 mb-5">

                  <span className="text-xs bg-violet-500/10 text-violet-400 px-3 py-1.5 rounded-lg">
                    {item.category}
                  </span>

                  <span className="text-xs bg-white/5 text-gray-300 px-3 py-1.5 rounded-lg">
                    {item.type}
                  </span>

                </div>

                <p className="text-sm text-gray-400 mb-5">
                  {item.description}
                </p>

                <div className="flex flex-wrap justify-between gap-3 text-sm text-gray-400 border-t border-white/10 pt-4">

                  <span className="flex items-center gap-2">
                    <MapPin size={16} />
                    {item.location}
                  </span>

                  <span className="flex items-center gap-2">
                    <CalendarDays size={16} />
                    {item.deadline}
                  </span>

                </div>

                <div className="flex gap-3 mt-5">

                  <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-700 rounded-lg py-3 text-sm font-semibold"
                  >
                    View Opportunity
                    <ExternalLink size={15} />
                  </a>

                  <button
                    onClick={() => toggleSave(item)}
                    className={`px-4 rounded-lg ${
                      isSaved
                        ? "bg-green-500/10 text-green-400"
                        : "bg-white/5 text-gray-300"
                    }`}
                  >
                    {isSaved ? <Check size={18} /> : <Bookmark size={18} />}
                  </button>

                </div>

              </div>
            );
          })}

        </div>
      )}

      {!loading && !error && filteredOpportunities.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          No opportunities found. Try another category or search.
        </div>
      )}

      <p className="text-xs text-gray-500 mt-8">
        Results are collected through Scrapingdog Google Search API.
        Listings, eligibility and deadlines are not independently verified.
      </p>

      <p className="text-sm text-gray-400 mt-3">
        <Bookmark size={15} className="inline mr-2" />
        {saved.length} opportunities saved
      </p>

    </main>
  );
}

export default Explore;