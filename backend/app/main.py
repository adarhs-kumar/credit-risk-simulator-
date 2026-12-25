import joblib
import io
import pandas as pd
import numpy as np
from fastapi import File, UploadFile, HTTPException, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .schemas import LoanApplication, PredictionResponse, BatchSummary, BatchApplicantResult

app = FastAPI(title="Credit Risk Prediction API")

# allow React dev server to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # vite default port
    allow_methods=["*"],
    allow_headers=["*"],
)

model = joblib.load("app/model/credit_model.joblib")

def risk_label(prob: float) -> tuple[str, str]:
    if prob < 0.3:
        return "Low", "Approve"
    elif prob < 0.6:
        return "Medium", "Review"
    return "High", "Reject"

RECOVERY_RATE = 0.40  # assumption: recovered value on a defaulted loan

@app.post("/predict", response_model=PredictionResponse)
def predict(application: LoanApplication):
    df = pd.DataFrame([application.model_dump()])
    prob = model.predict_proba(df)[0][1]   # probability of default (class 1)
    label, rec = risk_label(prob)
    return PredictionResponse(
        default_probability=round(float(prob), 4),
        risk_label=label,
        recommendation=rec
    )

@app.post("/predict-batch", response_model=BatchSummary)
async def predict_batch(file: UploadFile = File(...)):
    if not file.filename.endswith(".csv"):
        raise HTTPException(400, "Please upload a CSV file")

    contents = await file.read()
    try:
        df = pd.read_csv(io.BytesIO(contents))
    except Exception:
        raise HTTPException(400, "Could not parse CSV")

    required_cols = list(LoanApplication.model_fields.keys())
    missing = [c for c in required_cols if c not in df.columns]
    if missing:
        raise HTTPException(400, f"CSV missing columns: {missing}")

    # Predict probabilities using the pre-trained pipeline
    probs = model.predict_proba(df[required_cols])[:, 1]

    # FIX 1: Impute missing interest rates strictly for the manual revenue calculation. 
    # (The ML pipeline handles its own imputation internally, but we need raw numeric values here)
    median_rate = df['loan_int_rate'].median()
    df['loan_int_rate'] = df['loan_int_rate'].fillna(median_rate if not pd.isna(median_rate) else 10.0)

    results, approved, rejected, review = [], 0, 0, 0
    total_revenue = 0.0
    total_capital_loss = 0.0

    for prob, row in zip(probs, df.itertuples()):
        label, rec = risk_label(float(prob))
        results.append(BatchApplicantResult(
            loan_amnt=int(row.loan_amnt),
            default_probability=round(float(prob), 4),
            risk_label=label, 
            recommendation=rec
        ))
        
        expected_interest = row.loan_amnt * (row.loan_int_rate / 100) * (1 - prob)
        expected_loss = row.loan_amnt * (1 - RECOVERY_RATE) * prob
        
        # FIX 2: Ensure revenue is accumulated properly without pulling in rejected loans
        if rec == "Approve":
            approved += 1
            total_revenue += expected_interest
            total_capital_loss += expected_loss
        elif rec == "Reject":
            rejected += 1
        else:
            review += 1

    total = len(df)
    
    # FIX 3: Guard against ZeroDivisionError and NaN edge cases for robust API responses
    approval_rate = round(approved / total, 4) if total > 0 else 0.0
    avg_default = round(float(probs.mean()), 4) if total > 0 else 0.0
    total_revenue = 0.0 if pd.isna(total_revenue) else total_revenue
    total_capital_loss = 0.0 if pd.isna(total_capital_loss) else total_capital_loss

    return BatchSummary(
        total_applicants=total, 
        approved_count=approved,
        rejected_count=rejected, 
        review_count=review,
        approval_rate=approval_rate,
        predicted_default_rate=avg_default,
        total_projected_revenue=round(total_revenue, 2),
        total_projected_capital_loss=round(total_capital_loss, 2),
        estimated_portfolio_profit=round(total_revenue - total_capital_loss, 2),
        results=results
    )

@app.get("/health")
def health():
    return {"status": "ok"}