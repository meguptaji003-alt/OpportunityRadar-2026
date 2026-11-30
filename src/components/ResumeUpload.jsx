import { useRef, useState, useEffect } from "react";

import {
  FileText,
  Upload,
  Trash2,
  CheckCircle,
  AlertCircle,
  Loader2,
} from "lucide-react";

// Local development fallback; production URL comes from Vercel env
const API_URL =
  import.meta.env.VITE_RESUME_API_URL || "http://127.0.0.1:8001";

const STORAGE_KEY = "uploadedResume";

function ResumeUpload() {
  const [resume, setResume] = useState(null);
  const [uploadedResume, setUploadedResume] = useState(null);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const fileInputRef = useRef(null);

  // Restore uploaded resume details after refresh
  useEffect(() => {
    const savedResume = localStorage.getItem(STORAGE_KEY);

    if (savedResume) {
      try {
        setUploadedResume(JSON.parse(savedResume));
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
  }, []);

  // Select PDF
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];

    setError("");

    if (!file) return;

    const extension = file.name.split(".").pop().toLowerCase();

    if (extension !== "pdf") {
      setError("Please upload only PDF files.");
      e.target.value = "";
      return;
    }

    if (file.type && file.type !== "application/pdf") {
      setError("Invalid PDF file type.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("File size must not exceed 5 MB.");
      e.target.value = "";
      return;
    }

    if (file.size === 0) {
      setError("Selected file is empty.");
      e.target.value = "";
      return;
    }

    setResume(file);
  };

  // Upload PDF to backend
  const handleUpload = async () => {
    if (!resume) {
      setError("Please select a PDF first.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const formData = new FormData();

      formData.append("file", resume);

      const response = await fetch(`${API_URL}/api/resume/upload`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Resume upload failed.");
      }

      const resumeData = {
        resume_id: data.resume_id,
        filename: data.original_filename,
        stored_filename: data.stored_filename,
        file_size: data.file_size,
        file_type: data.file_type,
      };

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(resumeData)
      );

      setUploadedResume(resumeData);
      setResume(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

    } catch (err) {
      setError(
        err.message || "Unable to connect to resume server."
      );
    } finally {
      setLoading(false);
    }
  };

  // Delete resume from backend
  const handleRemove = async () => {
    if (!uploadedResume?.resume_id) {
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete your uploaded resume?"
    );

    if (!confirmed) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/api/resume/${uploadedResume.resume_id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to delete resume.");
      }

      localStorage.removeItem(STORAGE_KEY);

      setUploadedResume(null);
      setResume(null);

    } catch (err) {
      setError(err.message || "Resume deletion failed.");
    } finally {
      setLoading(false);
    }
  };

  // Cancel selected file
  const handleCancelSelection = () => {
    setResume(null);
    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="bg-[#151622] border border-white/10 rounded-2xl p-6">

      {/* Header */}

      <div className="flex items-center gap-3 mb-5">

        <FileText className="text-violet-400" size={24} />

        <div>
          <h2 className="text-xl font-semibold text-white">
            Resume Upload
          </h2>

          <p className="text-sm text-gray-400">
            Upload your resume to get started.
          </p>
        </div>

      </div>

      {/* Uploaded Resume */}

      {uploadedResume && !resume ? (

        <div className="flex items-center justify-between gap-4 bg-[#0B0C14] border border-green-500/30 rounded-xl p-4">

          <div className="flex items-center gap-3 min-w-0">

            <FileText
              size={30}
              className="text-violet-400 shrink-0"
            />

            <div className="min-w-0">

              <p className="text-white font-medium truncate">
                {uploadedResume.filename}
              </p>

              <p className="text-gray-400 text-xs mt-1">
                {(uploadedResume.file_size / 1024 / 1024).toFixed(2)} MB
              </p>

              <p className="text-green-400 text-xs mt-1 flex items-center gap-1">
                <CheckCircle size={13} />
                Resume uploaded successfully
              </p>

            </div>

          </div>

          <button
            type="button"
            onClick={handleRemove}
            disabled={loading}
            className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg disabled:opacity-50"
            title="Delete Resume"
          >
            {loading ? (
              <Loader2 size={19} className="animate-spin" />
            ) : (
              <Trash2 size={19} />
            )}
          </button>

        </div>

      ) : (

        /* File Selection */

        <div className="border-2 border-dashed border-white/20 rounded-xl p-8 text-center hover:border-violet-500 transition">

          <Upload
            size={35}
            className="mx-auto text-violet-400 mb-4"
          />

          <p className="text-white font-medium mb-2">
            Upload your resume
          </p>

          <p className="text-gray-400 text-sm mb-5">
            PDF only (Maximum 5 MB)
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleFileChange}
            className="hidden"
            id="resume-upload"
            disabled={loading}
          />

          <label
            htmlFor="resume-upload"
            className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-semibold cursor-pointer transition ${
              loading ? "opacity-50 pointer-events-none" : ""
            }`}
          >
            <Upload size={18} />
            Choose Resume
          </label>

        </div>

      )}

      {/* Selected File */}

      {resume && (

        <div className="mt-4 bg-[#0B0C14] border border-violet-500/30 rounded-xl p-4">

          <div className="flex items-center justify-between gap-3">

            <div className="min-w-0">

              <p className="text-white font-medium truncate">
                {resume.name}
              </p>

              <p className="text-gray-400 text-xs mt-1">
                {(resume.size / 1024 / 1024).toFixed(2)} MB
              </p>

            </div>

            <button
              type="button"
              onClick={handleCancelSelection}
              disabled={loading}
              className="text-red-400 text-sm hover:text-red-300"
            >
              Cancel
            </button>

          </div>

          <button
            type="button"
            onClick={handleUpload}
            disabled={loading}
            className="w-full mt-4 flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-semibold transition disabled:opacity-50"
          >

            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload size={18} />
                Upload Resume
              </>
            )}

          </button>

        </div>

      )}

      {/* Error Message */}

      {error && (

        <p className="flex items-center gap-2 text-red-400 text-sm mt-4">
          <AlertCircle size={16} />
          {error}
        </p>

      )}

    </div>
  );
}

export default ResumeUpload;