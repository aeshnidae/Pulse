import { useAppStore } from "../state/useAppStore";
import { calculateEndTime } from "../utils/timeLogic";
import {
  APPEARANCE_CONFIG,
  AppearanceSettings,
  clampStep,
} from "../models/appearance";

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

// ------------------------------------------------------------
// Appearance commands
//
// Each command is a thin wrapper: validate through the config,
// then write only the changed field into the nested `appearance`
// group. Side effects that follow a setting (e.g. resizing the
// Tauri window when scale changes) do NOT live here — they are
// the window-sync hook's job, so there is exactly one place that
// reacts to each change.
// ------------------------------------------------------------

// Helper: merge a partial patch into the appearance group safely,
// without clobbering sibling fields.
const updateAppearance = (patch: Partial<AppearanceSettings>) => {
  useAppStore.setState((state) => ({
    appearance: { ...state.appearance, ...patch },
  }));
};

export const setScale = (value: number) => {
  const config = APPEARANCE_CONFIG.scale;
  updateAppearance({
    scale: clampStep(value, config.min, config.max, config.step),
  });
};

export const setOpacity = (value: number) => {
  const config = APPEARANCE_CONFIG.opacity;
  updateAppearance({
    opacity: clampStep(value, config.min, config.max, config.step),
  });
};

export const setThemeColor = (color: string) => {
  updateAppearance({ themeColor: color });
};