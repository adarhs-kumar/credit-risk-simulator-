import { useState } from "react";

const HOME_OWNERSHIP_OPTIONS = ["RENT", "OWN", "MORTGAGE", "OTHER"];
const LOAN_INTENT_OPTIONS = [
  "EDUCATION",
  "MEDICAL",
  "VENTURE",
  "PERSONAL",
  "DEBTCONSOLIDATION",
  "HOMEIMPROVEMENT",
];
const LOAN_GRADE_OPTIONS = ["A", "B", "C", "D", "E", "F", "G"];
const DEFAULT_ON_FILE_OPTIONS = ["Y", "N"];

const initialFormState = {
  person_age: "",
  person_income: "",
  person_home_ownership: HOME_OWNERSHIP_OPTIONS[0],
  person_emp_length: "",
  loan_intent: LOAN_INTENT_OPTIONS[0],
  loan_grade: LOAN_GRADE_OPTIONS[0],
  loan_amnt: "",
  loan_int_rate: "",
  loan_percent_income: "",
  cb_person_default_on_file: DEFAULT_ON_FILE_OPTIONS[1],
  cb_person_cred_hist_length: "",
};

const NUMERIC_FIELDS = [
  "person_age",
  "person_income",
  "person_emp_length",
  "loan_amnt",
  "loan_int_rate",
  "loan_percent_income",
  "cb_person_cred_hist_length",
];

const FIELD_LABELS = {
  person_age: "Age (years)",
  person_income: "Annual Income ($)",
  person_home_ownership: "Home Ownership",
  person_emp_length: "Employment Length (years)",
  loan_intent: "Loan Intent",
  loan_grade: "Loan Grade",
  loan_amnt: "Loan Amount ($)",
  loan_int_rate: "Interest Rate (%)",
  loan_percent_income: "Loan % of Income",
  cb_person_default_on_file: "Prior Default on File",
  cb_person_cred_hist_length: "Credit History Length (years)",
};

function validate(form) {
  const errors = {};
  for (const field of NUMERIC_FIELDS) {
    const value = form[field];
    if (value === "" || value === null) {
      errors[field] = "Required";
      continue;
    }
    const num = Number(value);
    if (Number.isNaN(num)) {
      errors[field] = "Must be a number";
    } else if (num < 0) {
      errors[field] = "Must be positive";
    }
  }
  if (form.person_age && Number(form.person_age) > 100) {
    errors.person_age = "Enter a realistic age";
  }
  if (form.loan_percent_income && Number(form.loan_percent_income) > 1) {
    errors.loan_percent_income = "Enter as a fraction, e.g. 0.25 for 25%";
  }
  return errors;
}

const PRESETS = {
  "Low Risk": {
    person_age: 35,
    person_income: 95000,
    person_home_ownership: "MORTGAGE",
    person_emp_length: 8,
    loan_intent: "HOMEIMPROVEMENT",
    loan_grade: "A",
    loan_amnt: 8000,
    loan_int_rate: 6.5,
    loan_percent_income: 0.08,
    cb_person_default_on_file: "N",
    cb_person_cred_hist_length: 12,
  },
  "High Risk": {
    person_age: 22,
    person_income: 18000,
    person_home_ownership: "RENT",
    person_emp_length: 0.5,
    loan_intent: "DEBTCONSOLIDATION",
    loan_grade: "E",
    loan_amnt: 15000,
    loan_int_rate: 19.5,
    loan_percent_income: 0.55,
    cb_person_default_on_file: "Y",
    cb_person_cred_hist_length: 2,
  },
};

export default function CreditForm({ onSubmit, isLoading }) {
  const [form, setForm] = useState(initialFormState);
  const [errors, setErrors] = useState({});

  function loadPreset(name) {
    const preset = PRESETS[name];
    const stringified = Object.fromEntries(
      Object.entries(preset).map(([k, v]) => [k, String(v)])
    );
    setForm(stringified);
    setErrors({});
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const validationErrors = validate(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const payload = {
      ...form,
      person_age: Number(form.person_age),
      person_income: Number(form.person_income),
      person_emp_length: Number(form.person_emp_length),
      loan_amnt: Number(form.loan_amnt),
      loan_int_rate: Number(form.loan_int_rate),
      loan_percent_income: Number(form.loan_percent_income),
      cb_person_cred_hist_length: Number(form.cb_person_cred_hist_length),
    };
    onSubmit(payload);
  }

  function renderNumberInput(name) {
    return (
      <div className="field" key={name}>
        <label htmlFor={name}>{FIELD_LABELS[name]}</label>
        <input
          id={name}
          name={name}
          type="number"
          step="any"
          value={form[name]}
          onChange={handleChange}
          className={errors[name] ? "input-error" : ""}
        />
        {errors[name] && <span className="error-text">{errors[name]}</span>}
      </div>
    );
  }

  function renderSelect(name, options) {
    return (
      <div className="field" key={name}>
        <label htmlFor={name}>{FIELD_LABELS[name]}</label>
        <select
          id={name}
          name={name}
          value={form[name]}
          onChange={handleChange}
        >
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>
    );
  }

  return (
    <form className="credit-form" onSubmit={handleSubmit}>
      <h2>
        Loan Applicant Details
        <span className="presets-row">
          <button
            type="button"
            className="preset-btn"
            onClick={() => loadPreset("Low Risk")}
          >
            Load Low Risk
          </button>
          <button
            type="button"
            className="preset-btn"
            onClick={() => loadPreset("High Risk")}
          >
            Load High Risk
          </button>
        </span>
      </h2>
      <div className="form-grid">
        {renderNumberInput("person_age")}
        {renderNumberInput("person_income")}
        {renderSelect("person_home_ownership", HOME_OWNERSHIP_OPTIONS)}
        {renderNumberInput("person_emp_length")}
        {renderSelect("loan_intent", LOAN_INTENT_OPTIONS)}
        {renderSelect("loan_grade", LOAN_GRADE_OPTIONS)}
        {renderNumberInput("loan_amnt")}
        {renderNumberInput("loan_int_rate")}
        {renderNumberInput("loan_percent_income")}
        {renderSelect("cb_person_default_on_file", DEFAULT_ON_FILE_OPTIONS)}
        {renderNumberInput("cb_person_cred_hist_length")}
      </div>
      <button type="submit" disabled={isLoading} className="submit-btn">
        {isLoading ? "Assessing..." : "Assess Credit Risk"}
      </button>
    </form>
  );
}
