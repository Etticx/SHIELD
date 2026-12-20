import { ACCOUNTING_FIELDS } from "./accounting-inputs";
import type { FinancialDraft } from "./accounting-inputs";
import type { EvaluationMeta } from "./types";

export interface DemoProfile {
  label: string;
  meta: Omit<EvaluationMeta, "evaluator">;
  draft: FinancialDraft;
}

/** `ratios` follow the ACCOUNTING_FIELDS order. */
function demo(id: number, label: string, loan_amount: number, ratios: number[]): DemoProfile {
  return {
    label,
    meta: { company_name: `Demo SME ${id}`, ssm_number: `DEMO-00${id}`, loan_amount },
    draft: {
      values: Object.fromEntries(
        Object.keys(ACCOUNTING_FIELDS).map((key, i) => [key, String(ratios[i])]),
      ) as FinancialDraft["values"],
    },
  };
}

// Ratios are SMEs from the model's hold-out test set; labels describe the deployed model's score, not the actual outcome.
// Names, registration numbers and loan amounts are invented, and "Demo" keeps them recognisable in the audit log.
export const DEMO_PROFILES: DemoProfile[] = [
  demo(1, "Healthy, very low risk", 500000, [0.8436, 0.855, 0.9509, 0.068, 0.932, 0.0567, 0.2768]),
  demo(2, "Healthy, some risk", 350000, [0.8395, 0.7891, 0.9292, 0.1148, 0.8852, 0.0327, 0.279]),
  demo(3, "Distressed, borderline", 250000, [0.8408, 0.8021, 0.9361, 0.1867, 0.8133, 0.0187, 0.286]),
  demo(4, "Distressed, high risk", 400000, [0.832, 0.6855, 0.8875, 0.1084, 0.8916, 0.0348, 0.2786]),
  demo(5, "Distressed, very high risk", 750000, [0.828, 0.7125, 0.9002, 0.2019, 0.7981, 0.017, 0.2889]),
];
