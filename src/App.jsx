import Sidebar from "./components/Sidebar.jsx";
import Topbar from "./components/Topbar.jsx";
import Dashboard from "./pages/Dashboard.jsx";

function App() {
  return (
    <div className="flex min-h-screen bg-[#0B0C14]">

      {/* Sidebar */}
      <Sidebar />

      {/* Main Application */}
      <div className="flex-1 min-w-0">

        {/* Top Navigation */}
        <Topbar />

        {/* Dashboard */}
        <Dashboard />

      </div>

    </div>
  );
}

export default App;