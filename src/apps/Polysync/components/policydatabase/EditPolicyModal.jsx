import { useEffect, useState } from "react";
import api from "../../api/client";

export default function EditPolicyModal({ policy, onClose, onSuccess }) {
  const [policyName, setPolicyName] = useState("");
  const [selectedCountries, setSelectedCountries] = useState([]);
  const [newFile, setNewFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [COUNTRY_LIST, setCOUNTRY_LIST] = useState([]);

  // Load country list (once)
  useEffect(() => {
    const loadCountries = async () => {
      try {
        const res = await api.get("/countries");
        setCOUNTRY_LIST(res.data || []);
      } catch (err) {
        console.error("Failed to load countries", err);
      }
    };

    loadCountries();
  }, []);

  // Init from passed policy
  useEffect(() => {
    if (policy) {
      setPolicyName(policy.policy_name || "");
      setSelectedCountries(policy.countries || []);
    }
  }, [policy]);

  // Debug (optional)
  useEffect(() => {
    console.log("Country List Updated:", COUNTRY_LIST);
  }, [COUNTRY_LIST]);

  const toggleCountry = (code) => {
    setSelectedCountries(prev =>
      prev.includes(code)
        ? prev.filter(c => c !== code)
        : [...prev, code]
    );
  };

  const handleSave = async () => {
    try {
      setSaving(true);

      const formData = new FormData();
      formData.append("policy_id",policy.policy_id);
      formData.append("policy_name", policyName);
      formData.append("countries", selectedCountries.join(","));
      formData.append("policy_status",policy.status);
      formData.append("policy_sub_status",policy.sub_status);

      if (newFile) {
        formData.append("file", newFile);
      }
      await api.post("/policies",formData);

    } catch (err) {
      console.error("Update failed", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <h3>Edit Policy</h3>
        <p style={styles.subText}>
          Update policy name and applicable countries
        </p>

        {/* Policy Name */}
        <label>Policy Name</label>
        <input
          value={policyName}
          onChange={e => setPolicyName(e.target.value)}
          style={styles.input}
        />

        {/* Current Document */}
        <label>Current Document</label>
        <div style={styles.currentDoc}>{policy.file_name}</div>

        {/* Upload New */}
        <br/>

        <label>Upload New Document (Optional)</label>
        <input
          type="file"
          accept="application/pdf"
          onChange={e => setNewFile(e.target.files[0])}
        />

        {/* Countries */}
        <br/>
        <br/>
        <label>Applicable Countries</label>
        <div style={styles.countryGrid}>
          {COUNTRY_LIST.map(c => (
            <label key={c.code}>
              <input
                type="checkbox"
                checked={selectedCountries.includes(c.code)}
                onChange={() => toggleCountry(c.code)}
              />
              {c.label}
            </label>
          ))}
        </div>

        {/* Selected */}
        <div style={styles.selected}>
          Selected:
          {selectedCountries.map(c => (
            <span key={c} style={styles.tag}>{c} </span>
          ))}
        </div>

        {/* Footer */}
        <div style={styles.footer}>
          <button onClick={onClose}>Cancel</button>
          <button
            onClick={handleSave}
            disabled={saving}
            style={styles.saveBtn}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.4)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000
  },
  modal: {
    background: "#fff",
    borderRadius: "14px",
    padding: "24px",
    width: "420px"
  },
  input: {
    width: "100%",
    padding: "8px",
    marginBottom: "12px"
  },
  countryGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "8px",
    marginBottom: "16px"
  },
  footer: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "12px"
  },
  saveBtn: {
    background: "#7c3aed",
    color: "#fff",
    border: "none",
    padding: "8px 16px",
    borderRadius: "20px"
  },
  subText: {
    color: "#6b7280",
    fontSize: "14px"
  }
};
