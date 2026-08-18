import "./App.css";
import { useEffect } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";

// State and context
import { startTimeDaemon } from "./core/timeDaemon";
import { useAppStore } from "./state/useAppStore";
import { changeTauriSize } from "./services/changeTauriSize";
import { changeTauriPosition } from "./services/changeTauriPosition";

// UI
import { ClockFace } from "./components/ClockFace";
import { ProgressCircle } from "./components/ProgressCircle";

export default function App() {
  const hasHydrated = useAppStore((state) => state.hasHydrated);
  const scale = useAppStore((state) => state.scale);
  const windowX = useAppStore((state) => state.windowX);
  const windowY = useAppStore((state) => state.windowY);

  // Turn on the timeDaemon once settings have been hydrated from disk, so it
  // reads the correct persisted state (beeper, quick task, etc.).
  useEffect(() => {
    if (hasHydrated) {
      startTimeDaemon();
    }
  }, [hasHydrated]);

  // The window is created at the default 200x200, but the persisted scale may
  // be larger. Resize the window to match the restored scale so the content
  // fits. No-op in the browser (invoke fails silently).
  useEffect(() => {
    if (hasHydrated) {
      changeTauriSize(200 * scale, 200 * scale);
    }
  }, [hasHydrated, scale]);

  // Restore the persisted window position once settings have been hydrated.
  useEffect(() => {
    if (hasHydrated && windowX != null && windowY != null) {
      changeTauriPosition(windowX, windowY);
    }
  }, [hasHydrated, windowX, windowY]);

  // Capture the window position when it moves, so it can be restored next
  // launch. Debounced while dragging; flushed immediately on close request.
  useEffect(() => {
    if (!hasHydrated) return;

    const appWindow = getCurrentWindow();
    let moveTimer: ReturnType<typeof setTimeout> | null = null;

    const recordPosition = () => {
      appWindow.outerPosition().then(({ x, y }) => {
        useAppStore.setState({ windowX: x, windowY: y });
      });
    };

    const flushPosition = () => {
      if (moveTimer) {
        clearTimeout(moveTimer);
        moveTimer = null;
      }
      recordPosition();
    };

    const unlistenMoved = appWindow.onMoved(() => {
      if (moveTimer) clearTimeout(moveTimer);
      moveTimer = setTimeout(recordPosition, 150);
    });

    const unlistenClose = appWindow.onCloseRequested(() => {
      // Don't cancel the close; just try to persist the last position
      // before the window goes away. The debounced move handler might not
      // have fired yet, so write immediately.
      flushPosition();
      // Best-effort: we don't await the write here.
    });

    return () => {
      if (moveTimer) clearTimeout(moveTimer);
      unlistenMoved.then((fn) => fn());
      unlistenClose.then((fn) => fn());
    };
  }, [hasHydrated]);

  // Show a simple loading screen until persisted settings are restored.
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

  return (
    <div
      data-tauri-drag-region
      className="relative w-screen h-screen flex items-center justify-center overflow-hidden select-none"
    >
      {/* Image is here just to test the widget in a browser with some background view. */}
      {/* <img
        src="./src/assets/backdropTest.webp"
        alt=""
        className="fixed inset-0 w-screen h-screen object-cover pointer-events-none z-[-1]"
      /> */}

      <div
        className="relative flex items-center justify-center"
        style={{ transform: `scale(${scale})` }}
      >
        <ClockFace />
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <ProgressCircle />
        </div>
      </div>
    </div>
  );
}
