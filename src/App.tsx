import "./App.css";
import { useEffect } from "react";

// State and hooks
import { startTimeDaemon } from "./core/timeDaemon";
import { useAppStore } from "./state/useAppStore";
import { useTauriWindowSync } from "./hooks/useTauriWindowSync";

// UI
import { ClockFace } from "./components/ClockFace";
import { ProgressCircle } from "./components/ProgressCircle";

// The widget's natural size at scale 1 — shared with the window-sync hook.
import { WIDGET_BASE_SIZE } from "./models/appearance";

export default function App() {
  const hasHydrated = useAppStore((state) => state.hasHydrated);
  const scale = useAppStore((state) => state.appearance.scale);

  // Start the daemon when hydrated
  useEffect(() => {
    if (hasHydrated) startTimeDaemon();
  }, [hasHydrated]);

  useEffect(() => {
    document.documentElement.style.fontSize = `${16 * scale}px`;
  }, [scale]);

  useTauriWindowSync();

  if (!hasHydrated) {
    return (
      <div
        data-tauri-drag-region
        className="relative w-screen h-screen flex items-center justify-center overflow-hidden select-none"
      >
        <div className="text-white/70 text-sm tracking-widest uppercase animate-pulse">
          Pulse
        </div>
      </div>
    );
  }

  const currentSize = WIDGET_BASE_SIZE * scale;

  return (
    <div
      data-tauri-drag-region
      className="relative w-screen h-screen flex items-center justify-center overflow-hidden select-none"
    >
      <div
        className="relative flex items-center justify-center"
        style={{ width: `${currentSize}px`, height: `${currentSize}px` }}
      >
        <ClockFace />
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <ProgressCircle />
        </div>
      </div>
    </div>
  );
}
