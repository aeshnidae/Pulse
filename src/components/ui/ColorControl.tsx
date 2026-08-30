import { useEffect, useState } from "react";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";

// A labeled color picker that only commits after the user pauses,
// so dragging the picker doesn't spam the store with updates.
//
// It keeps a local "draft" for instant feedback and debounces the
// commit through the generic useDebouncedValue hook — the same
// pattern any future picker-style control can reuse.
interface ColorControlProps {
  label: string;
  value: string;
  onChange: (color: string) => void;
  /** Wait time after the last change before committing. */
  delayMs?: number;
}

export function ColorControl({
  label,
  value,
  onChange,
  delayMs = 120,
}: ColorControlProps) {
  const [draft, setDraft] = useState(value);
  const debounced = useDebouncedValue(draft, delayMs);

  // Keep the draft in sync if the store value changes externally
  // (e.g. during hydration) while this control is mounted.
  useEffect(() => {
    setDraft(value);
  }, [value]);

  // Commit once the user pauses — but only if something changed,
  // so this effect never echoes back into the store.
  useEffect(() => {
    if (debounced !== value) onChange(debounced);
  }, [debounced, value, onChange]);

  return (
    <label className="flex items-center gap-1 cursor-pointer">
      <span className="text-xs leading-none text-white/70">{label}</span>
      <input
        type="color"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        className="size-5 cursor-pointer rounded border border-white/20 bg-transparent p-0"
        aria-label={label}
      />
    </label>
  );
}