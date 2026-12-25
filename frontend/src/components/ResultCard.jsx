const RISK_COLORS = {
  Low: "#16a34a",
  Medium: "#f59e0b",
  High: "#ef4444",
};

const RECOMMENDATION_STYLES = {
  Approve: "badge badge-approve",
  Review: "badge badge-review",
  Reject: "badge badge-reject",
};

export default function ResultCard({ result }) {
  if (!result) {
    return (
      <div className="result-card placeholder">
        <p>Submit applicant details to see the risk assessment.</p>
      </div>
    );
  }

  const { default_probability, risk_label, recommendation } = result;
  const pct = Math.round(default_probability * 100);
  const color = RISK_COLORS[risk_label] || "#94a3b8";

  return (
    <div className="result-card">
      <h2>Risk Assessment</h2>

      <div className="gauge-wrap">
        <svg viewBox="0 0 120 70" className="gauge">
          <path
            className="gauge-arc-bg"
            d="M10,60 A50,50 0 0,1 110,60"
            fill="none"
            strokeWidth="12"
          />
          <path
            className="gauge-arc-fill"
            d="M10,60 A50,50 0 0,1 110,60"
            fill="none"
            stroke={color}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={`${(pct / 100) * 157} 157`}
          />
        </svg>
        <div className="gauge-value" style={{ color }}>
          {pct}%
        </div>
        <div className="gauge-caption">Default Probability</div>
      </div>

      <div className="metrics-row">
        <div className="metric">
          <span className="metric-label">Risk Level</span>
          <span className="metric-value" style={{ color }}>
            {risk_label}
          </span>
        </div>
        <div className="metric">
          <span className="metric-label">Recommendation</span>
          <span className={RECOMMENDATION_STYLES[recommendation] || "badge"}>
            {recommendation}
          </span>
        </div>
      </div>
    </div>
  );
}
