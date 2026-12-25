from pydantic import BaseModel

class LoanApplication(BaseModel):
    person_age: int
    person_income: int
    person_home_ownership: str      # e.g. "RENT", "OWN", "MORTGAGE"
    person_emp_length: float
    loan_intent: str                # e.g. "EDUCATION", "MEDICAL"
    loan_grade: str                 # "A".."G"
    loan_amnt: int
    loan_int_rate: float
    loan_percent_income: float
    cb_person_default_on_file: str  # "Y" / "N"
    cb_person_cred_hist_length: int

class PredictionResponse(BaseModel):
    default_probability: float
    risk_label: str                 # "Low" / "Medium" / "High"
    recommendation: str             # "Approve" / "Reject" / "Review"

class BatchApplicantResult(BaseModel):
    loan_amnt: int                  # NEW — needed for scatter plot
    default_probability: float
    risk_label: str
    recommendation: str

class BatchSummary(BaseModel):
    total_applicants: int
    approved_count: int
    rejected_count: int
    review_count: int
    approval_rate: float
    predicted_default_rate: float
    total_projected_revenue: float       # NEW
    total_projected_capital_loss: float  # NEW
    estimated_portfolio_profit: float
    results: list[BatchApplicantResult]