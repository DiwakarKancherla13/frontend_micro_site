import { useState, useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
// @ts-ignore - JSX modules without types
import Sidebar from "../components/Sidebar.jsx";
// @ts-ignore
import HomePage from "../Pages/HomePage.jsx";
// @ts-ignore
import CheckPolicy from "../Pages/CheckPolicy.jsx";
// @ts-ignore
import Conflicts from "../Pages/ConflictsPolicy.jsx";
// @ts-ignore
import PolicyDatabase from "../Pages/PolicyDatabase.jsx";
// @ts-ignore
import ReadabilityAnalysis from "../Pages/ReadabilityAnalysis.jsx";
// @ts-ignore
import ChatPage from "../Pages/ChatPage.jsx";
import "../styles.css";

export default function PolysyncIndex() {
  const [isSidebarVisible, setIsSidebarVisible] = useState(true);
  const location = useLocation();
  const [pageTitle, setPageTitle] = useState("Dashboard");
  const [activeRole, setActiveRole] = useState("Approver");

  useEffect(() => {
    const path = location.pathname;
    if (path === "/Polysync" || path === "/Polysync/") setPageTitle("Dashboard");
    else if (path.endsWith("/check_policy")) setPageTitle("Check Policy");
    else if (path.endsWith("/conflicts")) setPageTitle("Conflicts");
    else if (path.endsWith("/policy_db")) setPageTitle("Policy Database");
    else if (path.endsWith("/readability")) setPageTitle("Readability");
    else if (path.endsWith("/chat_assistant")) setPageTitle("Chat Assistant");
  }, [location]);

  return (
    <div data-app="polysync" style={{ display: "flex", height: "100vh", overflow: "hidden", backgroundColor: "#f8fafc" }}>
      <div
        style={{
          width: isSidebarVisible ? "280px" : "0px",
          transition: "width 0.3s ease",
          overflow: "hidden",
          flexShrink: 0,
        }}
      >
        <Sidebar activeRole={activeRole} setActiveRole={setActiveRole} />
      </div>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "auto", backgroundColor: "#ffffff" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            padding: "10px 20px",
            borderBottom: "1px solid #e2e8f0",
            backgroundColor: "#fff",
            gap: "15px",
          }}
        >
          <button
            onClick={() => setIsSidebarVisible((v) => !v)}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              padding: "5px",
              borderRadius: "4px",
            }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect width="18" height="18" x="3" y="3" rx="2"></rect>
              <path d="M9 3v18"></path>
            </svg>
          </button>
          <h2 style={{ margin: 0, fontSize: "1.25rem", fontWeight: 600 }}>{pageTitle}</h2>
        </div>

        <div style={{ padding: "20px", flex: 1 }}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/check_policy" element={<CheckPolicy />} />
            <Route path="/conflicts" element={<Conflicts />} />
            <Route path="/policy_db" element={<PolicyDatabase activeRole={activeRole} setActiveRole={setActiveRole} />} />
            <Route path="/readability" element={<ReadabilityAnalysis />} />
            <Route path="/chat_assistant" element={<ChatPage />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}
