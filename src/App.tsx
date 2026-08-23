import "./App.css";
import { useEffect } from "react";

// State and hooks
import { startTimeDaemon } from "./core/timeDaemon";
import { useAppStore } from "./state/useAppStore";
import { useTauriWindowSync } from "./hooks/useTauriWindowSync";

// UI
import { ClockFace } from "./components/ClockFace";
import { ProgressCircle } from "./components/ProgressCircle";

const BASE_SIZE = 200;

export default function App() {
  const hasHydrated = useAppStore((state) => state.hasHydrated);
  const scale = useAppStore((state) => state.scale);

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

  const currentSize = BASE_SIZE * scale;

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
