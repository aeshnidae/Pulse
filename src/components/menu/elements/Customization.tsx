import { useEffect, useRef, useState } from "react";
import {
  MinusIcon,
  PlusIcon,
  MoveDiagonalIcon,
  BlendIcon,
} from "@animateicons/react/lucide";
import { useAppStore } from "../../../state/useAppStore";
import {
  setScale,
  setOpacity,
  setThemeColor,
} from "../../../commands/uiCommands";

type CustomizationMode = "scale" | "opacity";

export function Customization() {
  // Reactive subscriptions to the store so the component stays in sync
  const scale = useAppStore((state) => state.scale);
  const opacity = useAppStore((state) => state.opacity);
  const themeColor = useAppStore((state) => state.themeColor);

  // Which setting the +/- buttons currently control
  const [mode, setMode] = useState<CustomizationMode>("scale");

  // Debounce the color picker: dragging fires many onChange events, so we
  // wait until the user pauses before committing the final color to the store.
  const colorTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    return () => {
      if (colorTimer.current) clearTimeout(colorTimer.current);
    };
  }, []);

  const handleColorChange = (color: string) => {
    if (colorTimer.current) clearTimeout(colorTimer.current);
    colorTimer.current = setTimeout(() => {
      setThemeColor(color);
    }, 120);
  };

  const activeValue = mode === "scale" ? scale : opacity;
  const activeLabel = mode === "scale" ? "Scale" : "Opacity";

  const adjust = (delta: number) => {
    if (mode === "scale") {
      setScale(scale + delta);
    } else {
      setOpacity(opacity + delta);
    }
  };

  return (
    <div className="flex flex-col items-center justify-between bg-black/50 rounded-lg shadow-sm w-32">
      {/* Row 1: - [icon + value] +  (toggles between scale/opacity) */}
      <div className="flex items-center justify-between w-full px-1">
        <button
          type="button"
          onClick={() => adjust(-0.1)}
          className="flex items-center justify-center size-6 rounded hover:bg-white/10"
          aria-label={`Decrease ${activeLabel}`}
        >
          <MinusIcon size={16 * scale} color={themeColor} />
        </button>

        <button
          type="button"
          onClick={() => setMode(mode === "scale" ? "opacity" : "scale")}
          className="flex flex-col items-center justify-center py-1 hover:opacity-80"
          aria-label={`Toggle between scale and opacity (currently ${activeLabel})`}
        >
          {mode === "scale" ? (
            <MoveDiagonalIcon size={16 * scale} color={themeColor} />
          ) : (
            <BlendIcon size={16 * scale} color={themeColor} />
          )}
          <span className="text-xs leading-none text-white/90">
            {activeValue.toFixed(1)}
          </span>
        </button>

        <button
          type="button"
          onClick={() => adjust(0.1)}
          className="flex items-center justify-center size-6 rounded hover:bg-white/10"
          aria-label={`Increase ${activeLabel}`}
        >
          <PlusIcon size={16 * scale} color={themeColor} />
        </button>
      </div>

      {/* Row 2: Theme color picker */}
      <div className="flex items-center justify-center w-full pb-1">
        <label className="flex items-center gap-1 cursor-pointer">
          <span className="text-xs leading-none text-white/70">Color</span>
          <input
            type="color"
            value={themeColor}
            onChange={(e) => handleColorChange(e.target.value)}
            className="size-5 cursor-pointer rounded border border-white/20 bg-transparent p-0"
            aria-label="Theme color"
          />
        </label>
      </div>
    </div>
  );
}
