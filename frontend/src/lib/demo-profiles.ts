import { ACCOUNTING_FIELDS } from "./accounting-inputs";
import type { FinancialDraft } from "./accounting-inputs";

/** `ratios` follow the ACCOUNTING_FIELDS order. */
function demo(label: string, ratios: number[]): { label: string; draft: FinancialDraft } {
  return {
    label,
    draft: {
      values: Object.fromEntries(
        Object.keys(ACCOUNTING_FIELDS).map((key, i) => [key, String(ratios[i])]),
      ) as FinancialDraft["values"],
    },
  };
}

// SMEs from the model's hold-out test set; labels describe the deployed model's score, not the actual outcome.
export const DEMO_PROFILES = [
  demo("Healthy, very low risk", [0.8436, 0.855, 0.9509, 0.068, 0.932, 0.0567, 0.2768]),
  demo("Healthy, some risk", [0.8395, 0.7891, 0.9292, 0.1148, 0.8852, 0.0327, 0.279]),
  demo("Distressed, borderline", [0.8408, 0.8021, 0.9361, 0.1867, 0.8133, 0.0187, 0.286]),
  demo("Distressed, high risk", [0.832, 0.6855, 0.8875, 0.1084, 0.8916, 0.0348, 0.2786]),
  demo("Distressed, very high risk", [0.828, 0.7125, 0.9002, 0.2019, 0.7981, 0.017, 0.2889]),
];
