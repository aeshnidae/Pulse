import { useEffect, useState } from "react";
import { TimeSelector } from "./TimeSelector";
import { PlayIcon, XIcon } from "@animateicons/react/lucide";
import { useAppStore } from "../../../state/useAppStore";
import { setQuickTask, stopQuickTask } from "../../../commands/uiCommands";

// Used when the user starts a task without typing a name, so the
// notification never reads "Time to ".
const FALLBACK_TASK_NAME = "your task";

export function QuickTask() {
  const isQuickTaskActive = useAppStore((state) => state.isQuickTaskActive);
  const themeColor = useAppStore((state) => state.appearance.themeColor);
  const scale = useAppStore((state) => state.appearance.scale);
  const storedTaskName = useAppStore((state) => state.quickTaskName);

  // Local draft for the input, seeded from the store. The store is the
  // source of truth: when it changes while this screen is mounted (e.g.
  // the task finishes and completeQuickTask clears the name), the input
  // follows — no more stale text after completion. Typing itself never
  // touches the store until the user presses Play.
  const [taskName, setTaskName] = useState<string>(storedTaskName);
  useEffect(() => {
    setTaskName(storedTaskName);
  }, [storedTaskName]);

  const defaultHours = useAppStore((state) => state.quickTaskDefaultHours);
  const defaultMinutes = useAppStore((state) => state.quickTaskDefaultMinutes);
  const [hours, setHours] = useState<number>(defaultHours);
  const [minutes, setMinutes] = useState<number>(defaultMinutes);

  const startQuickTask = () => {
    const name = taskName.trim() || FALLBACK_TASK_NAME;
    setQuickTask(name, hours, minutes);
  };

  return (
    // Flex-col (column) to stack items vertically
    <div
      className={`flex flex-col items-center justify-between bg-black/50 rounded-lg shadow-sm w-32 ${isQuickTaskActive ? "border-2 border-green-500/80" : ""}`}
    >
      {/* 1. Text Input Box (Task Description) */}
      <input
        type="text"
        placeholder=" Quick task..."
        value={taskName}
        onChange={(e) => setTaskName(e.target.value)}
        aria-label="Quick task name"
        // Added flex-grow to make it take up available width, and adjusted padding/margin for better spacing
        className="w-31 text-sm rounded-lg text-white text-center hover:bg-amber-800/10"
      />

      {/* Container for Time Selector and Button */}
      <div className="flex items-center justify-center w-full ">
        {/* 2. Time Selector  */}
        <TimeSelector
          hours={hours}
          minutes={minutes}
          onChange={(newHours, newMinutes) => {
            setHours(newHours);
            setMinutes(newMinutes);
          }}
        />

        {/* 3. Cancel / Start Buttons */}
        <button
          type="button"
          onClick={stopQuickTask}
          aria-label="Cancel quick task"
        >
          <XIcon size={20 * scale} color={themeColor} />
        </button>
        <button
          type="button"
          onClick={startQuickTask}
          aria-label="Start quick task"
        >
          <PlayIcon size={20 * scale} color={themeColor} />
        </button>
      </div>
    </div>
  );
}