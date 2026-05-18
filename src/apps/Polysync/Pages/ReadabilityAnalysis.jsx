import { useEffect, useState } from "react";
import api from "../api/client";
import AnalysisPill from "../components/readabilityanalysis/AnalysisPill";
import HelpSheet from "../components/help/HelpSheet";
import { readabilityGuide } from "../content/pageGuides";
import "./readability.css";

export default function ReadabilityAnalysis() {
  const [policies, setPolicies] = useState([]);
  const [audiences, setAudiences] = useState([]);

  const [policyId, setPolicyId] = useState("");
  const [targetAudience, setTargetAudience] = useState("");

  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      const [policyRes, audienceRes, analysisRes] = await Promise.all([
        api.get("/policies"),
        api.get("/target-audiences"),
        api.get("/policy/readabilityAnalysis"),
      ]);

      setPolicies(policyRes.data);
      setAudiences(audienceRes.data);

      if (analysisRes.data?.sections?.length) {
        setAnalysis(analysisRes.data);
        setPolicyId(analysisRes.data.policy_id);
        setTargetAudience(analysisRes.data.target_audience);
      }
    } catch (err) {
      console.error(err);
    }
  };
  const clearAnalysis = async () => {
    const confirm = window.confirm(
      "Are you sure you want to clear all readability analysis data?",
    );
    if (!confirm) return;

    try {
      await api.delete("/policy/analysis/all");
      setAnalysis(null);
      alert("Analysis cleared successfully");
    } catch (err) {
      console.error(err);
      alert("Failed to clear analysis");
    }
  };

  const refreshPage = async () => {
    setLoading(true);
    try {
      await loadInitialData();
    } finally {
      setLoading(false);
    }
  };

  const runAnalysis = async () => {
    if (!policyId || !targetAudience) {
      alert("Please select policy and target audience");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/policy-readability", {
        policy_id: policyId,
        target_audience_ids: targetAudience,
      });

      if (!res.data?.sections?.length) {
        alert("No analysis available");
        setAnalysis(null);
      } else {
        setAnalysis(res.data);
      }
    } catch {
      alert("Failed to analyze readability");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="readability-page">
      {/* HEADER */}
      <div className="page-header">
        <div>
          <h2>Readability Analysis</h2>
          <p className="subtitle">
            Analyze and compare readability scores across policy documents and
            sections
          </p>
        </div>

        <div className="header-actions">
          <button className="guide-btn" onClick={() => setShowGuide(true)}>
            How It Works
          </button>

          <button className="secondary-btn" onClick={clearAnalysis}>
            Clear Analysis
          </button>

          <button className="secondary-btn" onClick={refreshPage}>
            ⟳ Refresh
          </button>
        </div>
      </div>

      {/* SELECT CARD */}
      <div className="card">
        <h3>Select Document</h3>
        <p className="hint">
          Choose a policy document to analyze for readability
        </p>

        <div className="row">
          <div className="field">
            <label>Policy Document</label>
            <select
              value={policyId}
              onChange={(e) => setPolicyId(e.target.value)}
            >
              <option value="">Select policy</option>
              {policies.map((p) => (
                <option key={p.policy_id} value={p.policy_id}>
                  {p.policy_name}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label className="purple">Target Audience</label>
            <select
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
            >
              <option value="">Select audience</option>
              {audiences.map((a) => (
                <option key={a.audience_id} value={a.audience_id}>
                  {a.audience_name}
                </option>
              ))}
            </select>
          </div>

          <button
            className="analyze-btn"
            onClick={runAnalysis}
            disabled={loading}
          >
            ▶ Analyze Readability
          </button>
        </div>
      </div>

      {/* RESULTS */}
      {analysis && (
        <div className="card">
          <h3>Bank Policy Comparison</h3>
          <p className="hint">
            Readability analysis comparison across different banks by section
          </p>
          <h4>
            {analysis.policy_name} ({analysis.target_audance_name})
          </h4>
          <div className="analysis-list">
            {analysis.sections.map((section) => (
              <div
                key={section.policy_section_id}
                className="policy-section-row"
              >
                {/* LEFT: Policy Section Name */}
                <div className="policy-section-name">
                  {section.section_name}
                </div>

                {/* RIGHT: Pills */}
                <div className="policy-section-pills">
                  {section.pills.map((pill) => (
                    <AnalysisPill
                      key={`${section.policy_section_id}-${pill.section_key}`}
                      section={pill}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <HelpSheet
        open={showGuide}
        onClose={() => setShowGuide(false)}
        title="How Readability Analysis Works"
        subtitle="Use this page to measure how easy a policy is to read for a selected audience."
        steps={readabilityGuide}
      />
    </div>
  );
}
