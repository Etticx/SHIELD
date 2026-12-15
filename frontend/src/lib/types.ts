// =============================================================================
// SHIELD — Shared TypeScript types
// Mirror the Pydantic models in backend/main.py exactly.
// =============================================================================

// ---------------------------------------------------------------------------
// Evaluation metadata — collected via the identification gate modal
// ---------------------------------------------------------------------------
export interface EvaluationMeta {
  company_name: string;
  ssm_number:   string;
  loan_amount:  number;
  evaluator:    string;   // auto-filled from useAuth()
}

// ---------------------------------------------------------------------------
// Prediction response
// ---------------------------------------------------------------------------
export interface ShapFeature {
  label:      string;
  value:      number;
  shap_value: number;
  direction:  "risk" | "protective";
}

export interface AdvisoryReport {
  tone:               string;
  tone_level:         "high" | "low";   // high = distressed, low = healthy
  risk_drivers:       Array<{ label: string; shap_value: number }>;
  protective_factors: Array<{ label: string; shap_value: number }>;
  recommendation:     string;
  advisory_source:    "groq" | "rule-based" | "rate-limited";
}

export type HealthLabel = "Financially Healthy" | "Financially Distressed";

// Binary verdict at probability 0.5. Logs saved before the switch hold the old
// band names; only "High Risk"/"Critical Risk" were >= 0.5, so the rest map to healthy.
export function healthLabel(c: string): HealthLabel {
  return c === "Financially Distressed" || c === "High Risk" || c === "Critical Risk"
    ? "Financially Distressed"
    : "Financially Healthy";
}

export const isDistressed = (c: string) => healthLabel(c) === "Financially Distressed";

export interface PredictionResponse {
  probability:     number;
  probability_pct: number;
  classification:  HealthLabel;
  is_high_risk:    boolean;
  shap_base_value: number;
  shap_features:   ShapFeature[];
  advisory:        AdvisoryReport;
}

// ---------------------------------------------------------------------------
// Audit log entry — returned by GET /logs
// ---------------------------------------------------------------------------
export interface LogEntry {
  id:                  number;
  company_name:        string;
  ssm_number:          string;
  loan_amount:         number;
  evaluator:           string;
  evaluated_at:        string;   // ISO-8601
  probability_default: number;
  risk_classification: string;   // HealthLabel, or a legacy band name on old logs
  financial_inputs:    Record<string, number>;
  shap_breakdown:      ShapFeature[];
  advisory_report:     string;
}
