import { ReactNode } from "react";
import { MinusIcon, PlusIcon } from "@animateicons/react/lucide";
import { clampStep } from "../../models/appearance";

// A generic "- value +" control.
//
// The stepper itself owns the clamping: given min/max/step it can
// never emit an out-of-range value, no matter how the caller uses
// it. Every future numeric customization reuses this instead of
// re-inventing plus/minus buttons with copy-pasted constraints.
interface NumericStepperProps {
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  /** The control's name, used for accessibility labels. */
  label: string;
  /** Optional content rendered between the buttons (e.g. icon + value). */
  center?: ReactNode;
  /** Icon size in px — pass the widget scale through here. */
  iconSize?: number;
  accentColor?: string;
}

export function NumericStepper({
  value,
  min,
  max,
  step,
  onChange,
  label,
  center,
  iconSize = 16,
  accentColor = "#f45b48",
}: NumericStepperProps) {
  // Step from the CURRENT value so rapid clicking works from any
  // starting point; clampStep keeps us inside [min, max].
  const adjust = (delta: number) => {
    onChange(clampStep(value + delta, min, max, step));
  };

  return (
    <div className="flex items-center justify-between w-full px-1">
      <button
        type="button"
        onClick={() => adjust(-step)}
        className="flex items-center justify-center size-6 rounded hover:bg-white/10"
        aria-label={`Decrease ${label}`}
      >
        <MinusIcon size={iconSize} color={accentColor} />
      </button>

      {center ?? (
        <span className="text-xs leading-none text-white/90">
          {value.toFixed(1)}
        </span>
      )}

      <button
        type="button"
        onClick={() => adjust(step)}
        className="flex items-center justify-center size-6 rounded hover:bg-white/10"
        aria-label={`Increase ${label}`}
      >
        <PlusIcon size={iconSize} color={accentColor} />
      </button>
    </div>
  );
}