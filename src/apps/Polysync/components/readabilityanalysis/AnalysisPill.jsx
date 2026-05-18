import { useState } from "react";

export default function AnalysisPill({ section }) {
  const [open, setOpen] = useState(false);

  return (
    <div className={`pill ${section.status}`}>
      <div className="pill-header" onClick={() => setOpen(!open)}>
        <span className="pill-title">
          <span className={`chevron ${open ? "open" : ""}`}>›</span>
          {section.section_name}
        </span>
        <span className="pill-score">{section.score}</span>
      </div>

      {open && (
        <div className="pill-body">
          {section.details.map((d, i) => (
            <div key={i} className="detail-row">
              <span className="detail-label">{d.label}</span>
              <span className="detail-value">{d.value}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
