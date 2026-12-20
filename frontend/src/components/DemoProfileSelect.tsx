import type { FinancialDraft } from "@/lib/accounting-inputs";
import { DEMO_PROFILES } from "@/lib/demo-profiles";

interface Props {
  draft: FinancialDraft;
  onSelect: (draft: FinancialDraft) => void;
}

export default function DemoProfileSelect({ draft, onSelect }: Props) {
  // Derived from the inputs, so editing a ratio returns the dropdown to its placeholder.
  const selected = DEMO_PROFILES.find((p) => JSON.stringify(p.draft.values) === JSON.stringify(draft.values));
  return (
    <div>
      <label htmlFor="demo-profile" className="text-xs text-brand-muted">Demo profile (optional)</label>
      <select
        id="demo-profile"
        value={selected?.label ?? ""}
        onChange={(event) => {
          const profile = DEMO_PROFILES.find((p) => p.label === event.target.value);
          if (profile) onSelect(profile.draft);
        }}
        className="mt-1 w-full border border-brand-border rounded-lg px-3 py-2 text-sm text-brand-charcoal bg-white"
      >
        <option value="" disabled>Fill ratios from a demo</option>
        {DEMO_PROFILES.map(({ label }) => <option key={label}>{label}</option>)}
      </select>
    </div>
  );
}
