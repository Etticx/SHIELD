import { DEMO_PROFILES } from "@/lib/demo-profiles";
import type { DemoProfile } from "@/lib/demo-profiles";

interface Props {
  selected?: string; // company name of the loaded demo
  onSelect: (profile: DemoProfile) => void;
}

export default function DemoProfileSelect({ selected = "", onSelect }: Props) {
  return (
    <div className="w-full">
      <label htmlFor="demo-profile" className="text-xs text-brand-muted">Demo profile</label>
      <select
        id="demo-profile"
        value={selected}
        onChange={(event) => {
          const profile = DEMO_PROFILES.find((p) => p.meta.company_name === event.target.value);
          if (profile) onSelect(profile);
        }}
        className="mt-1 w-full border border-brand-border rounded-lg px-3 py-2 text-sm text-brand-charcoal bg-white"
      >
        <option value="" disabled>Choose a demo profile</option>
        {DEMO_PROFILES.map(({ label, meta }) => (
          <option key={meta.company_name} value={meta.company_name}>{meta.company_name}: {label}</option>
        ))}
      </select>
    </div>
  );
}
