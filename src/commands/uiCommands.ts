import { useAppStore } from "../state/useAppStore";
import { calculateEndTime } from "../utils/timeLogic";
import { changeTauriSize } from "../services/changeTauriSize";

export const toggleMenuCommand = () => {
  useAppStore.setState((state) => ({
    isMenuActive: !state.isMenuActive,
  }));
};

export const setQuickTask = (
  taskName: string,
  hours: number,
  minutes: number,
) => {
  const now = new Date();
  const quickTaskEnd = calculateEndTime(now, hours, minutes);
  useAppStore.setState({
    isQuickTaskActive: true,
    quickTaskName: taskName,
    quickTaskStart: now,
    quickTaskEnd: quickTaskEnd,
    quickTaskDefaultHours: hours,
    quickTaskDefaultMinutes: minutes,
  });
};

export const stopQuickTask = () => {
  useAppStore.setState({
    isQuickTaskActive: false,
    quickTaskName: "",
  });
};

export const toggleBeeperCommand = () => {
  useAppStore.setState((state) => {
    const isBeeperActive = !state.isBeeperActive;
    return {
      isBeeperActive,
      // Reset the scheduled beep when turning off, so re-enabling
      // schedules a fresh beep from that point instead of firing a stale one.
      beeperNextBeep: isBeeperActive ? state.beeperNextBeep : null,
    };
  });
};

export const setBeeper = (hours: number, minutes: number) => {
  useAppStore.setState({
    beeperIntervalHours: hours,
    beeperIntervalMinutes: minutes,
    beeperNextBeep: null,
  });
};

// Clamp a value to a min/max range and round to the given step.
const clampStep = (value: number, min: number, max: number, step: number) => {
  const clamped = Math.min(max, Math.max(min, value));
  return Math.round(clamped / step) * step;
};

export const setScale = async (value: number) => {
  const newScale = clampStep(value, 0.5, 2.0, 0.1);
  await changeTauriSize(200 * newScale, 200 * newScale);
  useAppStore.setState({
    scale: newScale,
  });
};

export const setOpacity = (value: number) => {
  useAppStore.setState({
    opacity: clampStep(value, 0.5, 1.0, 0.1),
  });
};

export const setThemeColor = (color: string) => {
  useAppStore.setState({
    themeColor: color,
  });
};
