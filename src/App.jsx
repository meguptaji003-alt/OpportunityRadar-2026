import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Sidebar from "./components/Sidebar.jsx";
import Topbar from "./components/Topbar.jsx";

import Dashboard from "./pages/Dashboard.jsx";
import Explore from "./pages/Explore.jsx";
import AIMatches from "./pages/AIMatches.jsx";
import Saved from "./pages/Saved.jsx";
import Deadlines from "./pages/deadlines.jsx";
import Profile from "./pages/Profile.jsx";

function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen bg-[#0B0C14]">

        <Sidebar />

        <div className="flex-1 min-w-0">
          <Topbar />

          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/ai-matches" element={<AIMatches />} />
            <Route path="/saved" element={<Saved />} />
            <Route path="/deadlines" element={<Deadlines />} />
            <Route path="/profile" element={<Profile />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>

        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;