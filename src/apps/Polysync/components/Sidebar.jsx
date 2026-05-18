import { useState } from "react";
import UserMenu from "./UserMenu";
import { useNavigate, useLocation } from "react-router-dom";


function SidebarHeader() {
  return (
    <div style={styles.headerContainer}>
      {/* Top logos */}
      <div style={styles.topRow}>
        <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" style={{flexShrink:0}}>
          <rect width="28" height="28" rx="6" fill="#1a3c5e"/>
          <rect x="4" y="16" width="4" height="8" fill="white"/>
          <rect x="10" y="12" width="4" height="12" fill="white"/>
          <rect x="16" y="8" width="4" height="16" fill="white"/>
          <rect x="3" y="6" width="22" height="2" fill="#4a9eff"/>
          <polygon points="14,3 11,6 17,6" fill="#4a9eff"/>
        </svg>
        <h2>PoliSync</h2>
      </div>
      <div style={styles.divider} />

      <div style={styles.poweredBy}>
        <span style={styles.poweredText}><strong>POWERED BY</strong></span>
        <div style={styles.bottomRow}>
          
          <img
            src="/polysync-assets/images/Firstsource-logo.svg"
            alt="Firstsource"
            style={styles.partner}
          />
        </div>
      </div>
    </div>
  );
}

function Sidebar({ activeRole, setActiveRole }) {
    const [hovered, setHovered] = useState(null);
    const navigate = useNavigate();
    const location = useLocation();

    const getItemStyle = (name, path) => ({
    ...styles.menuItem,
    ...(hovered === name ? styles.menuItemHover : {}),
    ...(location.pathname === path || location.pathname.startsWith(path + "/")
        ? styles.menuItemActive
        : {}),
    });

  return (
    <div style={styles.sidebar}>
      <SidebarHeader />
      
      <div style={styles.menu}>
        {/* dashboard */}
        <div
          style={getItemStyle("dashboard","/Polysync")}
          onMouseEnter={() => setHovered("dashboard")}
          onMouseLeave={() => setHovered(null)}
          onClick={() => navigate("/Polysync")}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"
            viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 13m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" />
            <path d="M13.45 11.55l2.05 -2.05" />
            <path d="M6.4 20a9 9 0 1 1 11.2 0z" />
          </svg>
          dashboard
        </div>
        {/* Check Policy */}
        <div
          style={getItemStyle("Check Policy","/Polysync/check_policy")}
          onMouseEnter={() => setHovered("Check Policy")}
          onMouseLeave={() => setHovered(null)}
          onClick={() => navigate("/Polysync/check_policy")}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"
            viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 3v4a1 1 0 0 0 1 1h4" />
            <path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" />
            <path d="M9 15l2 2l4 -4" />
          </svg>
          Check Policy
        </div>
        {/* Conflicts */}
        <div
          style={getItemStyle("Conflicts","/Polysync/conflicts")}
          onMouseEnter={() => setHovered("Conflicts")}
          onMouseLeave={() => setHovered(null)}
          onClick={() => navigate("/Polysync/conflicts")}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"
            viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 9v4" />
            <path d="M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636 -2.87l-8.106 -13.536a1.914 1.914 0 0 0 -3.274 0z" />
            <path d="M12 16h.01" />
          </svg>
          Conflicts
        </div>

        {/* Policy Database */}
        <div
          style={getItemStyle("Policy Database","/Polysync/policy_db")}
          onMouseEnter={() => setHovered("Policy Database")}
          onMouseLeave={() => setHovered(null)}
          onClick={() => navigate("/Polysync/policy_db")}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="tabler-icon tabler-icon-library ">
          <path d="M7 3m0 2.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667z"></path><path d="M4.012 7.26a2.005 2.005 0 0 0 -1.012 1.737v10c0 1.1 .9 2 2 2h10c.75 0 1.158 -.385 1.5 -1"></path>
          <path d="M11 7h5"></path><path d="M11 10h6"></path><path d="M11 13h3"></path>
          </svg>
          Policy Database
        </div>

        {/* Readability */}
        <div
          style={getItemStyle("Readability","/Polysync/readability")}
          onMouseEnter={() => setHovered("Readability")}
          onMouseLeave={() => setHovered(null)}
          onClick={() => navigate("/Polysync/readability")}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"
            viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 3v4a1 1 0 0 0 1 1h4" />
            <path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" />
            <path d="M9 17l0 -5" />
            <path d="M12 17l0 -1" />
            <path d="M15 17l0 -3" />
          </svg>
          Readability
        </div>

        {/* Chat Assistant */}
        <div
          style={getItemStyle("Chat Assistant","/Polysync/chat_assistant")}
          onMouseEnter={() => setHovered("Chat Assistant")}
          onMouseLeave={() => setHovered(null)}
          onClick={() => navigate("/Polysync/chat_assistant")}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="tabler-icon tabler-icon-library ">
          <path d="M7 3m0 2.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667z"></path>
          <path d="M4.012 7.26a2.005 2.005 0 0 0 -1.012 1.737v10c0 1.1 .9 2 2 2h10c.75 0 1.158 -.385 1.5 -1"></path>
          <path d="M11 7h5"></path><path d="M11 10h6"></path><path d="M11 13h3"></path>
          </svg>
          Chat Assistant
        </div>

        
        {/* Admin */}
        {/* <div
          style={getItemStyle("Admin","/admin")}
          onMouseEnter={() => setHovered("Admin")}
          onMouseLeave={() => setHovered(null)}
          onClick={() => navigate("/Polysync/admin")}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="tabler-icon tabler-icon-settings ">
          <path d="M10.325 4.317c.426 -1.756 2.924 -1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543 -.94 3.31 .826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756 .426 1.756 2.924 0 3.35a1.724 1.724 0 0 0 -1.066 2.573c.94 1.543 -.826 3.31 -2.37 2.37a1.724 1.724 0 0 0 -2.572 1.065c-.426 1.756 -2.924 1.756 -3.35 0a1.724 1.724 0 0 0 -2.573 -1.066c-1.543 .94 -3.31 -.826 -2.37 -2.37a1.724 1.724 0 0 0 -1.065 -2.572c-1.756 -.426 -1.756 -2.924 0 -3.35a1.724 1.724 0 0 0 1.066 -2.573c-.94 -1.543 .826 -3.31 2.37 -2.37c1 .608 2.296 .07 2.572 -1.065z"></path>
          <path d="M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0"></path>
          </svg>
          Admin
        </div> */}
      </div>
      
      <div style={styles.footer}>
        <UserMenu activeRole={activeRole}
        setActiveRole={setActiveRole} />
      </div>
    </div>
  );
}

export default Sidebar;

/* ================= STYLES ================= */

const styles = {
  /* Sidebar */
  sidebar: {
    width: "280px",
    height: "200vh",
    backgroundColor: "#f8fafc",
    borderRight: "1px solid #e2e8f0",
    color: "#ffffff",
    display: "flex",
    flexDirection: "column",
  },

  /* Header */
  headerContainer: {
    textAlign: "center",
  },
  topRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "5px",
    color:"#000000",
  },
  polsync: {
    height: "18px",
    objectFit: "contain"
  },
  bankLogo: {
    height: "28px",
    objectFit: "contain",
  },
  divider: {
    margin: "14px 0",
    height: "2px",
    backgroundColor: "#f2f1f1ff",
  },
  poweredBy: {
    display: "flex",
    flexDirection: "column",
    gap: "2px",
    alignItems: "center"
  },
  poweredText: {
    fontSize: "8px",
    color: "#94a3b8",
    letterSpacing: "1px",
  },
  bottomRow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  partner: {
    height: "20px",
    objectFit: "contain",
    padding:"2px",
  },
  separator: {
    fontSize: "14px",
    color: "#64748b",
  },

  /* Menu */
  menu: {
    display: "flex",
    flexDirection: "column",
    padding: "1px",
    color: "#000000"
  },
  menuItem: {
    padding: "4px 6px",
    borderRadius: "6px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "4px",
    color: "#000000",          // text + icon color
    transition: "background 0.2s, color 0.2s",
    },
    menuItemHover: {
        backgroundColor: "#e5e7eb",
    },
    menuItemActive: {
        backgroundColor: "#3b82f6",
        color: "#ffffff",
    },

};
