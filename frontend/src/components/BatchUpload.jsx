import { useState } from "react";
import { predictBatch } from "../api.js";
import { DonutChart, ScatterPlot } from "./Charts.jsx";

export default function BatchUpload() {
  const [file, setFile] = useState(null);
  const [summary, setSummary] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleUpload() {
    if (!file) return;
    setIsLoading(true);
    setError(null);
    setSummary(null);
    try {
      const data = await predictBatch(file);
      setSummary(data);
    } catch (err) {
      setError(err.message || "Batch upload failed.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="batch-wrap">
      <div className="credit-form">
        <h2>Batch Portfolio Simulation</h2>
        <p className="batch-hint">
          Upload a CSV with the same 11 columns as the single-applicant form
          (one row per loan applicant) to simulate a full branch's daily
          decisions.
        </p>
        <input
          type="file"
          accept=".csv"
          onChange={(e) => setFile(e.target.files[0])}
          className="file-input"
        />
        <button
          className="submit-btn"
          onClick={handleUpload}
          disabled={!file || isLoading}
        >
          {isLoading ? "Simulating..." : "Run Portfolio Simulation"}
        </button>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {summary && (
        <div className="result-card">
          <h2>Portfolio Summary — {summary.total_applicants} Applicants</h2>
          <div className="summary-grid">
            <div className="summary-card">
              <span className="summary-value">
                {(summary.approval_rate * 100).toFixed(1)}%
              </span>
              <span className="summary-label">Approval Rate</span>
            </div>
            <div className="summary-card">
              <span className="summary-value">
                {(summary.predicted_default_rate * 100).toFixed(1)}%
              </span>
              <span className="summary-label">Predicted Default Rate</span>
            </div>
            <div
              className="summary-card"
              style={{
                color:
                  summary.estimated_portfolio_profit >= 0
                    ? "#16a34a"
                    : "#ef4444",
              }}
            >
              <span className="summary-value">
                ${summary.estimated_portfolio_profit?.toLocaleString() ?? "0"}
              </span>
              <span className="summary-label">Est. Portfolio Profit</span>
            </div>
          </div>

          <div className="summary-grid two-col">
            <div className="summary-card" style={{ color: "#16a34a" }}>
              <span className="summary-value">
                ${summary.total_projected_revenue?.toLocaleString() ?? "0"}
              </span>
              <span className="summary-label">
                Projected Revenue (approved good loans)
              </span>
            </div>
            <div className="summary-card" style={{ color: "#ef4444" }}>
              <span className="summary-value">
                ${summary.total_projected_capital_loss?.toLocaleString() ?? "0"}
              </span>
              <span className="summary-label">
                Projected Capital Loss (approved bad loans)
              </span>
            </div>
          </div>

          <div className="charts-row">
            <div className="chart-box">
              <h3>Accept vs Reject Breakdown</h3>
              <DonutChart
                approved={summary.approved_count}
                review={summary.review_count}
                rejected={summary.rejected_count}
              />
            </div>
            <div className="chart-box">
              <h3>Loan Amount vs Default Probability</h3>
              <ScatterPlot points={summary.results} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
