# Credit Risk Dashboard — Interview Preparation Guide

## 1. Project overview

**Credit Risk Dashboard** is a web application that estimates the probability that a loan applicant will default. It combines a React frontend, a FastAPI backend, and a saved machine-learning pipeline. A user can assess one applicant at a time or upload a CSV to summarize a portfolio.

### Short interview introduction

> I built a credit-risk dashboard with a React and Vite frontend and a FastAPI backend. The backend loads a trained XGBoost classification pipeline and returns a probability of default for each loan applicant. The UI turns that probability into Low, Medium, or High risk guidance. It also supports CSV batch scoring and displays portfolio counts, simple financial estimates, and charts. The model development and preprocessing are documented in a Jupyter notebook.

### What problem it addresses

Credit teams need a consistent way to review applicant information. This project demonstrates how a model can turn applicant and loan attributes into a risk estimate, and how that estimate can be presented for individual and portfolio review.

### Main capabilities

- Enter applicant information and request a single prediction.
- Upload a CSV and score multiple applicants in one request.
- Show predicted default probability, risk category, and recommendation.
- Summarize batch approvals, reviews, and rejections.
- Estimate revenue, capital loss, and portfolio profit for approved batch loans.
- Visualize the batch decision mix and loan amount versus predicted default probability.

## 2. Architecture

```text
Applicant / CSV
      │
      ▼
React + Vite frontend (frontend/)
      │  HTTP JSON or multipart CSV
      ▼
FastAPI application (backend/app/main.py)
      │
      ├── Pydantic request/response schemas (schemas.py)
      └── Saved preprocessing + XGBoost model
              (model/credit_model.joblib)
      │
      ▼
Prediction response / portfolio summary
      │
      ▼
React result card, summary metrics, and charts
```

### Components and responsibilities

| Part | Technology | Responsibility |
|---|---|---|
| User interface | React 18, Vite | Applicant form, batch CSV upload, loading/error states, results, and charts |
| API | FastAPI | Validates inputs, calls the model, calculates risk labels and batch summaries |
| Data validation | Pydantic | Defines the 11 input fields and typed response shapes |
| ML pipeline | scikit-learn pipeline with XGBoost classifier | Imputes and transforms features, then predicts default probability |
| Development/training | Jupyter, pandas, scikit-learn, XGBoost | Exploratory analysis, model comparison, training, and artifact export |
| Data | CSV files | Training/source dataset and example batch input |

## 3. Typical request flow

### Single applicant

1. The user completes the form in `CreditForm.jsx`.
2. The frontend checks that numeric values are present and non-negative, and that age and loan-to-income fraction are within its basic limits.
3. The form converts numeric strings to numbers and calls `predictLoanRisk` in `api.js`.
4. The browser sends JSON to `POST /predict`.
5. FastAPI validates the request as a `LoanApplication`, creates a one-row DataFrame, and calls `model.predict_proba`.
6. The API takes probability at index 1 as the probability of default, applies the risk thresholds, and returns JSON.
7. `ResultCard.jsx` shows the probability, risk label, and recommendation.

### Batch applicants

1. The user selects a `.csv` file in `BatchUpload.jsx`.
2. The frontend sends it as multipart form data to `POST /predict-batch`.
3. The API checks the extension, parses the CSV with pandas, and checks that all 11 expected feature columns exist.
4. The saved pipeline scores all rows. The API classifies each probability and computes counts, approval rate, average predicted default probability, and financial estimates.
5. The response includes per-applicant loan amount, probability, risk label, and recommendation, which the frontend uses for the charts.

## 4. Model and data

### Target and features

The notebook uses `loan_status` as the target, where `1` represents default and `0` represents non-default. It removes `loan_status` from the input features before training. The deployed model expects these 11 input fields:

| Feature | Meaning / example |
|---|---|
| `person_age` | Applicant age in years |
| `person_income` | Annual income |
| `person_home_ownership` | Ownership category such as RENT, OWN, or MORTGAGE |
| `person_emp_length` | Employment length in years |
| `loan_intent` | Loan purpose category |
| `loan_grade` | Grade A through G |
| `loan_amnt` | Requested loan amount |
| `loan_int_rate` | Interest rate, entered as a percentage such as 12.5 |
| `loan_percent_income` | Loan amount as a fraction of income, e.g. `0.25` for 25% |
| `cb_person_default_on_file` | Prior default indicator, Y or N |
| `cb_person_cred_hist_length` | Credit history length in years |

The source data file is `data/credit_risk_dataset.csv`. The example batch file is `data/batch_simulation_sample.csv`; the notebook creates a 500-row sample from the test split and omits the target column.

### Training approach recorded in the notebook

- Performs basic data inspection and plots class balance, interest rate by loan status, and loan grade by loan status.
- Removes rows with age above 100 and employment length above 60 years as unrealistic outliers.
- Uses an 80/20 train/test split with `random_state=42` and stratification by target.
- Numeric preprocessing: median imputation followed by standard scaling.
- Categorical preprocessing: most-frequent imputation followed by one-hot encoding with unknown categories ignored.
- Trains a class-weighted Logistic Regression baseline and an XGBoost classifier.
- XGBoost settings shown in the notebook: 100 estimators, learning rate 0.1, max depth 5, `scale_pos_weight=3.5`, random state 42, and log-loss evaluation metric.
- Evaluates both candidates using ROC-AUC, classification report, and confusion matrix.
- Saves the full preprocessing-plus-XGBoost pipeline to `backend/app/model/credit_model.joblib`.

The notebook source contains the evaluation procedure, but it does not contain recorded metric outputs in its saved cells. Avoid quoting a model score unless you run the notebook and confirm the result.

### Why save the full pipeline?

The saved artifact contains preprocessing as well as the classifier. This keeps training-time transformations (imputation, scaling, and one-hot encoding) aligned with inference-time transformations. The API can pass the raw feature columns to the pipeline instead of rebuilding preprocessing separately.

## 5. Risk policy and response meaning

The API maps the predicted default probability to a simple rule:

| Probability of default | Risk label | Recommendation |
|---:|---|---|
| Below 0.30 | Low | Approve |
| 0.30 to below 0.60 | Medium | Review |
| 0.60 or above | High | Reject |

These are application-level thresholds in `risk_label()`; they are not learned model classes or calibrated decision boundaries. The model supplies a probability estimate, then the API applies this policy.

Single prediction response fields:

- `default_probability`: predicted probability, rounded to four decimal places.
- `risk_label`: Low, Medium, or High.
- `recommendation`: Approve, Review, or Reject.

## 6. Batch financial estimates

The batch endpoint calculates the following estimates for applicants recommended for approval:

- **Expected interest revenue** = `loan_amount × (interest_rate / 100) × (1 − default_probability)`
- **Expected capital loss** = `loan_amount × (1 − recovery_rate) × default_probability`
- **Estimated portfolio profit** = total expected interest revenue − total expected capital loss

The recovery rate is fixed at 40% in the backend. Applicants in Review or Reject categories are excluded from those two totals; only Approve recommendations contribute. Missing interest rates are filled with the batch median, or 10% if the whole column is missing. The API also returns counts, approval rate, average predicted default probability, and per-applicant results.

These are simplified illustrative estimates, not a full lending profitability model. They do not include term length, funding costs, servicing costs, fees, taxes, or actual repayment schedules.

## 7. API reference

| Method and path | Purpose | Input | Output |
|---|---|---|---|
| `GET /health` | Basic API health check | None | `{"status":"ok"}` |
| `POST /predict` | Score one applicant | JSON with the 11 feature fields | Probability, risk label, recommendation |
| `POST /predict-batch` | Score a CSV | Multipart upload field named `file` | Portfolio summary and per-applicant results |

FastAPI also provides interactive API documentation at `/docs` when the server is running.

## 8. Frontend structure

- `frontend/src/App.jsx` — Owns the single/batch tab selection and single-prediction loading, result, and error state.
- `frontend/src/api.js` — Sends requests to the API at `http://127.0.0.1:8000` and handles unsuccessful responses.
- `frontend/src/components/CreditForm.jsx` — Applicant form, dropdown options, basic client-side validation, and low/high risk presets.
- `frontend/src/components/ResultCard.jsx` — Shows the single applicant probability gauge and decision.
- `frontend/src/components/BatchUpload.jsx` — Uploads a CSV and displays portfolio summary metrics.
- `frontend/src/components/Charts.jsx` — Renders the decision donut chart and loan amount versus default probability scatter plot using SVG.
- `frontend/src/index.css` — Application styling.
- `frontend/src/main.jsx` — React entry point.

## 9. Backend structure

- `backend/app/main.py` — Loads the model, configures CORS, implements endpoints, risk thresholds, and batch calculations.
- `backend/app/schemas.py` — Defines Pydantic request and response models.
- `backend/app/model/credit_model.joblib` — Inference artifact generated by the notebook.
- `backend/app/model/credit_model.pkl` — Additional serialized model file present in the repository; the API currently loads the `.joblib` file.

The API CORS configuration currently allows `http://localhost:5173`, which is the default Vite development origin.

## 10. Running locally

Start the backend from the `backend` directory because the model is loaded using a relative path:

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python -m pip install fastapi "uvicorn[standard]" python-multipart
cd backend
uvicorn app.main:app --reload
```

In a second terminal, start the frontend:

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL (usually `http://localhost:5173`). The backend runs at `http://127.0.0.1:8000`; its interactive docs are at `http://127.0.0.1:8000/docs`.

## 11. Design choices to explain in an interview

- **Pipeline encapsulates preprocessing and model:** this reduces the risk of inconsistent transformations between model training and serving.
- **Stratified split:** keeps the target class ratio similar in the training and test sets, which matters when defaults are less common.
- **Class imbalance handling:** the notebook uses class weights for Logistic Regression and `scale_pos_weight` for XGBoost.
- **Probability plus rules:** returning a probability preserves more information than returning only a hard class; thresholds make a simple, explainable demo policy.
- **Separate single and batch paths:** JSON is convenient for a single form submission, while multipart file upload is suitable for CSV input.
- **Typed API schemas:** Pydantic makes the expected input and output shape explicit and produces API documentation.
- **Batch summary:** turns individual predictions into portfolio-level counts and illustrative financial measures.

## 12. Limitations and responsible interpretation

- A prediction is an estimate, not a guarantee that an applicant will or will not default.
- The project is a demonstration and should not be used as a production lending decision system without validation, governance, monitoring, and appropriate human review.
- The notebook specifies evaluation metrics but the saved notebook output does not provide metric values in this repository snapshot.
- The frontend performs some checks, but backend schema validation mostly checks data types; more server-side range and category validation would improve robustness.
- The CSV endpoint checks for required columns but does not fully validate value ranges or impose a file-size limit.
- The CORS allowlist and API URL are fixed for local development.
- Batch profit and loss figures use simplifying assumptions and are not accounting or realized financial results.
- Serialized joblib/pickle artifacts should only be loaded from trusted sources. Model artifacts can also depend on compatible Python and library versions.

## 13. Good next improvements

- Add backend validation for realistic ranges, allowed categories, missing values, and empty CSV files.
- Add a configurable API base URL and environment-specific CORS settings.
- Add automated tests for endpoint schemas, threshold boundaries, malformed uploads, and financial calculations.
- Record and report evaluation results, including ROC-AUC, precision, recall, confusion matrix, and threshold trade-offs.
- Check probability calibration and fairness across relevant groups before considering real decisions.
- Add model/version metadata and monitor prediction quality and data drift.
- Make recovery rate and financial assumptions explicit configuration rather than fixed constants.
- Consider file size limits and clearer row-level error reporting for CSV uploads.

## 14. Interview questions and concise answers

### What does the model predict?

It estimates the probability of `loan_status = 1`, which the notebook defines as default. The API uses the positive-class probability returned by `predict_proba`.

### Why use XGBoost?

The notebook compares it with a Logistic Regression baseline. XGBoost can model nonlinear relationships and feature interactions, and `scale_pos_weight` is used to address class imbalance. The notebook saves the XGBoost pipeline for inference. I would support a claim that it performs better with the actual recorded evaluation metrics rather than assuming it.

### What happens when the model sees a new category?

The categorical one-hot encoder is configured with `handle_unknown="ignore"`, so an unseen category does not cause encoding to fail.

### How are risk levels decided?

The model returns a probability. The backend maps probabilities below 0.30 to Low/Approve, from 0.30 to below 0.60 to Medium/Review, and 0.60 or higher to High/Reject.

### How do you handle imbalance?

The train/test split is stratified. The Logistic Regression baseline uses balanced class weights, and the XGBoost model uses `scale_pos_weight=3.5`.

### What would you improve before production?

I would validate the model and its calibration on representative, recent data; evaluate threshold and fairness trade-offs; add robust backend and upload validation; configure deployment settings; add tests and monitoring; and replace the illustrative portfolio formulas with a complete financial model.

## 15. Repository map

```text
README.md                         Local setup and brief project description
INTERVIEW_PREP.md                 This interview preparation guide
backend/app/main.py               FastAPI endpoints and business rules
backend/app/schemas.py            Request and response schemas
backend/app/model/                Saved model artifacts
data/credit_risk_dataset.csv      Source/training dataset
data/batch_simulation_sample.csv  Example batch input
frontend/src/                     React UI, API client, and charts
notebook/main.ipynb               Exploration, training, evaluation, export
requirements.txt                  Python package pins
frontend/package.json             Frontend scripts and dependencies
```
