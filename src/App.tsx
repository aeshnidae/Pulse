import "./App.css";
import { useEffect } from "react";

// State and context
import { startTimeDaemon } from "./core/timeDaemon";
import { useAppStore } from "./state/useAppStore";

// UI
import { ClockFace } from "./components/ClockFace";
import { ProgressCircle } from "./components/ProgressCircle";

export default function App() {
  // Turn on the timeDaemon
  useEffect(() => {
    startTimeDaemon();
  }, []);

  const scale = useAppStore((state) => state.scale);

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
