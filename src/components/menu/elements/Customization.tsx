import { useState } from "react";
import { MoveDiagonalIcon, BlendIcon } from "@animateicons/react/lucide";

// State + commands
import { useAppStore } from "../../../state/useAppStore";
import { setScale, setOpacity, setThemeColor } from "../../../commands/uiCommands";
import { APPEARANCE_CONFIG, AppearanceSettings } from "../../../models/appearance";

// Reusable controls
import { NumericStepper } from "../../ui/NumericStepper";
import { ColorControl } from "../../ui/ColorControl";

// Only the numeric appearance settings can be steered with +/-
type CustomizationMode = keyof Pick<AppearanceSettings, "scale" | "opacity">;

export function Customization() {
  // Subscribe to the whole appearance group so one render covers
  // every setting shown here.
  const appearance = useAppStore((state) => state.appearance);

  // Which setting the +/- buttons currently control.
  const [mode, setMode] = useState<CustomizationMode>("scale");

  const config = APPEARANCE_CONFIG[mode];
  const activeValue = appearance[mode];
  const ActiveIcon = mode === "scale" ? MoveDiagonalIcon : BlendIcon;

  // Route the stepper's value into the command for the active mode.
  const commit = (value: number) => {
    if (mode === "scale") {
      setScale(value);
    } else {
      setOpacity(value);
    }
  };

  return (
    <div className="flex flex-col items-center justify-between bg-black/50 rounded-lg shadow-sm w-32">
      {/* Row 1: - [icon + value] + — center toggles between scale/opacity */}
      <NumericStepper
        value={activeValue}
        min={config.min}
        max={config.max}
        step={config.step}
        onChange={commit}
        label={mode}
        accentColor={appearance.themeColor}
        iconSize={16 * appearance.scale}
        center={
          <button
            type="button"
            onClick={() => setMode(mode === "scale" ? "opacity" : "scale")}
            className="flex flex-col items-center justify-center py-1 hover:opacity-80"
            aria-label={`Toggle between scale and opacity (currently ${mode})`}
          >
            <ActiveIcon size={16 * appearance.scale} color={appearance.themeColor} />
            <span className="text-xs leading-none text-white/90">
              {activeValue.toFixed(1)}
            </span>
          </button>
        }
      />

      {/* Row 2: Theme color picker (debounced commit lives in ColorControl) */}
      <div className="flex items-center justify-center w-full pb-1">
        <ColorControl
          label="Color"
          value={appearance.themeColor}
          onChange={setThemeColor}
        />
      </div>
    </div>
  );
}