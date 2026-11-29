import { useState } from "react";
import {
  User,
  GraduationCap,
  Code,
  MapPin,
  BriefcaseBusiness,
  Save,
  CheckCircle,
} from "lucide-react";

const opportunityOptions = [
  "Internships",
  "Hackathons",
  "Scholarships",
  "Competitions",
  "Full-time Jobs",
];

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