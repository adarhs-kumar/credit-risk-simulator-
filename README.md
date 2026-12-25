# Credit Risk Dashboard

A React dashboard with a FastAPI backend for single-loan and CSV batch credit-risk predictions. The API loads its pre-trained model from `backend/app/model/credit_model.joblib`.

## Requirements

- Python 3.10 or later
- Node.js and npm

## Run locally

Open two terminals from the project folder.

### 1. Start the API

```bash
python -m venv .venv
source .venv/bin/activate  # Windows PowerShell: .venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m pip install fastapi "uvicorn[standard]" python-multipart
cd backend
uvicorn app.main:app --reload
```

The API runs at <http://127.0.0.1:8000>. Interactive API documentation is at <http://127.0.0.1:8000/docs>.

### 2. Start the frontend

In another terminal, from the project folder:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (usually <http://localhost:5173>).

## Batch CSV

Use `data/batch_simulation_sample.csv` as an example input. The CSV needs these columns:

`person_age`, `person_income`, `person_home_ownership`, `person_emp_length`, `loan_intent`, `loan_grade`, `loan_amnt`, `loan_int_rate`, `loan_percent_income`, `cb_person_default_on_file`, `cb_person_cred_hist_length`.

## Project layout

- `backend/app/` — FastAPI app, request/response schemas, and trained model
- `frontend/` — React and Vite application
- `data/` — example and source datasets
- `notebook/` — model development notebook
