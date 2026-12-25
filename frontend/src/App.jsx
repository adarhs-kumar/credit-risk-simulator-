import { useState } from "react";
import CreditForm from "./components/CreditForm.jsx";
import ResultCard from "./components/ResultCard.jsx";
import BatchUpload from "./components/BatchUpload.jsx";
import { predictLoanRisk } from "./api.js";

export default function App() {
  const [tab, setTab] = useState("single"); // "single" | "batch"
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState(null);

  async function handleSubmit(payload) {
    setIsLoading(true);
    setApiError(null);
    setResult(null);
    try {
      const data = await predictLoanRisk(payload);
      setResult(data);
    } catch (err) {
      setApiError(
        err.message ||
          "Could not reach the prediction API. Is the FastAPI server running?"
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="logo-dot">🦜</div>
        <div>
          <h1>Credit Risk Dashboard</h1>
          <p>Predictive loan approval risk assessment</p>
        </div>
      </header>

      <div className="tab-row">
        <button
          className={tab === "single" ? "tab-btn active" : "tab-btn"}
          onClick={() => setTab("single")}
        >
          Single Applicant
        </button>
        <button
          className={tab === "batch" ? "tab-btn active" : "tab-btn"}
          onClick={() => setTab("batch")}
        >
          Batch Portfolio
        </button>
      </div>

      {tab === "single" ? (
        <main className="dashboard-grid">
          <CreditForm onSubmit={handleSubmit} isLoading={isLoading} />
          <div className="results-panel">
            {apiError && <div className="error-banner">{apiError}</div>}
            <ResultCard result={result} />
          </div>
        </main>
      ) : (
        <BatchUpload />
      )}
    </div>
  );
}
