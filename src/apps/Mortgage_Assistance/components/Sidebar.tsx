import React from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const BASE = "/Mortgage_Assistance";

const adminItems = [
  { label: "BPM", to: `${BASE}/bpm`, icon: "📋" },
  { label: "LMS", to: `${BASE}/lms`, icon: "🏦" },
  { label: "MIR", to: `${BASE}/mir`, icon: "📄" },
  { label: "MSP", to: `${BASE}/msp`, icon: "🖥" },
  { label: "Evaluator-Data", to: `${BASE}/evaluators`, icon: "👥" },
  { label: "Evaluators", to: `${BASE}/users`, icon: "👤" },
];

const evaluatorItems = [
  { label: "BPM", to: `${BASE}/bpm`, icon: "📋" },
  { label: "LMS", to: `${BASE}/lms`, icon: "🏦" },
  { label: "MIR", to: `${BASE}/mir`, icon: "📄" },
  { label: "MSP", to: `${BASE}/msp`, icon: "🖥" },
];

const Sidebar: React.FC = () => {
  const location = useLocation();
  const { role, logout } = useAuth();
  const navigate = useNavigate();
  const navItems = role === "admin" ? adminItems : evaluatorItems;

  const handleLogout = () => {
    logout(); // clears state + localStorage
    navigate("/Mortgage_Assistance/login", { replace: true }); // redirect to login
  };

  return (
    <aside className="fixed top-0 left-0 h-screen w-60 bg-usb-navy flex flex-col z-20">
      {/* Logo area */}
      <div className="h-16 flex items-center px-4 border-b border-white/10"></div>

      {/* Nav links */}
      <nav className="flex-1 py-4 space-y-1 px-2">
        {navItems.map((item) => {
          const isActive =
            location.pathname === item.to || location.pathname.startsWith(item.to + "/");
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "bg-white/10 border-l-4 border-usb-red text-white pl-2"
                  : "text-blue-200 hover:bg-white/5 hover:text-white"
              }`}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-white/10">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-blue-200 hover:bg-white/5 hover:text-white transition-colors mb-2"
        >
          <span>🚪</span>
          <span>Logout</span>
        </button>
        <p className="text-xs text-blue-300">Mortgage Assistance POC</p>
        <p className="text-xs text-blue-400">v1.0.0</p>
      </div>
    </aside>
  );
};

export default Sidebar;
