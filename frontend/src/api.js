const API_BASE_URL = "http://127.0.0.1:8000";

export async function predictLoanRisk(payload) {
  const response = await fetch(`${API_BASE_URL}/predict`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let detail = "Prediction request failed.";
    try {
      const errBody = await response.json();
      detail = errBody.detail
        ? JSON.stringify(errBody.detail)
        : detail;
    } catch {
      // response wasn't JSON, keep default message
    }
    throw new Error(detail);
  }

  return response.json();
}

export async function predictBatch(file) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_BASE_URL}/predict-batch`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    let detail = "Batch prediction failed.";
    try {
      const errBody = await response.json();
      detail = errBody.detail ? JSON.stringify(errBody.detail) : detail;
    } catch {
      // ignore
    }
    throw new Error(detail);
  }

  return response.json();
}

