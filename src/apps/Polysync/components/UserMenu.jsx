import { useState, useEffect, useRef } from "react";

function UserMenu({ activeRole, setActiveRole }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  return (
    <div style={styles.footerWrapper} ref={ref}>
      {/* USER ROW */}
      <div style={styles.userRow}>
        <div style={styles.avatar}>CN</div>

        <div style={styles.userInfo}>
          <div style={styles.userName}>shadcn</div>
          <div style={styles.userRole}>{activeRole.toLowerCase()}</div>
        </div>

        <div style={styles.dots} onClick={() => setOpen(!open)}>
          ⋮
        </div>
      </div>

      {/* DROPDOWN */}
      {open && (
        <div style={styles.dropdown}>
          <div style={styles.profile}>
            <div style={styles.avatarLarge}>CN</div>
            <div>
              <div style={styles.dropdownName}>shadcn</div>
              <div style={styles.email}>m@example.com</div>
            </div>
          </div>

          <Divider />

          <div style={styles.sectionTitle}>Switch Role</div>

          {["Author", "Reviewer", "Approver"].map((role) => (
            <div
              key={role}
              style={{
                ...styles.item,
                ...(activeRole === role ? styles.activeItem : {}),
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.backgroundColor = "#f1f5f9")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.backgroundColor =
                  activeRole === role ? "#e0f2fe" : "transparent")
              }
              onClick={() => setActiveRole(role)}
            >
              {role} {activeRole === role && "✓"}
            </div>
          ))}

          <Divider />

          {["Account", "Billing", "Notifications"].map((item) => (
            <div
              key={item}
              style={styles.item}
              onMouseEnter={(e) =>
                (e.currentTarget.style.backgroundColor = "#f1f5f9")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.backgroundColor = "transparent")
              }
            >
              {item}
            </div>
          ))}

          <Divider />

          <div
            style={{ ...styles.item, color: "#dc2626" }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor = "#fee2e2")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.backgroundColor = "transparent")
            }
          >
            Log out
          </div>
        </div>
      )}
    </div>
  );
}

const Divider = () => <div style={styles.divider} />;

export default UserMenu;

const styles = {
  footerWrapper: {
    position: "relative",
    padding: "8px",
    marginTop: "28vh",
  },

  userRow: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    
  },

  avatar: {
    width: "32px",
    height: "32px",
    borderRadius: "50%",
    backgroundColor: "#e5e7eb",
    color: "#020617",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "600",
  },

  avatarLarge: {
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    backgroundColor: "#e5e7eb",
    color: "#020617",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "600",
  },

  userInfo: {
    flex: 1,
  },

  userName: {
    fontWeight: "600",
    fontSize: "14px",
    color: "#0f0f0fff",
  },

  userRole: {
    fontSize: "12px",
    color: "#22c55e",
  },

  dots: {
    cursor: "pointer",
    fontSize: "18px",
    color: "#c8c9cbff",
  },

  dropdown: {
    position: "absolute",
    bottom: "110%",
    right: "0",
    width: "180px",
    backgroundColor: "#ffffff",
    borderRadius: "10px",
    boxShadow: "0 10px 25px rgba(0,0,0,0.15)",
    padding: "10px",
    zIndex: 100,
    color: "#020617",
  },

  profile: {
    display: "flex",
    gap: "10px",
    alignItems: "center",
  },

  dropdownName: {
    fontWeight: "600",
  },

  email: {
    fontSize: "12px",
    color: "#64748b",
  },

  sectionTitle: {
    fontSize: "11px",
    fontWeight: "600",
    color: "#64748b",
    marginBottom: "4px",
  },

  item: {
    padding: "6px 8px",
    borderRadius: "6px",
    cursor: "pointer",
    transition: "background 0.2s",
  },

  activeItem: {
    backgroundColor: "#e0f2fe",
    color: "#0369a1",
  },
};
