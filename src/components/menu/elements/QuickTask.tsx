import { useState } from "react";
import { TimeSelector } from "./TimeSelector";
import { PlayIcon, XIcon } from "@animateicons/react/lucide";
import { useAppStore } from "../../../state/useAppStore";
import { setQuickTask, stopQuickTask } from "../../../commands/uiCommands";

export function QuickTask() {
  const isQuickTaskActive = useAppStore((state) => state.isQuickTaskActive);
  const themeColor = useAppStore((state) => state.appearance.themeColor);
  const scale = useAppStore((state) => state.appearance.scale);
  const defaultTaskName = useAppStore((state) => state.quickTaskName);
  const [taskName, setTaskName] = useState<string>(defaultTaskName);

  const defaultHours = useAppStore((state) => state.quickTaskDefaultHours);
  const defaultMinutes = useAppStore((state) => state.quickTaskDefaultMinutes);
  const [hours, setHours] = useState<number>(defaultHours);
  const [minutes, setMinutes] = useState<number>(defaultMinutes);

  const prepQuickTask = () => {
    console.log(`Task: "${taskName}" scheduled for ${hours}:${minutes}`);
    setQuickTask(taskName, hours, minutes);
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

        {/* 3. Start / Stop Button */}
        <button type="button" onClick={stopQuickTask}>
          <XIcon size={20 * scale} color={themeColor} />
        </button>
        <button type="button" onClick={prepQuickTask}>
          <PlayIcon size={20 * scale} color={themeColor} />
        </button>
      </div>
    </div>
  );
}
