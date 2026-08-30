import { useAppStore } from "../state/useAppStore";
import { calculateEndTime, isValidBeeperInterval } from "../utils/timeLogic";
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
      // Turning ON fires an instant one-shot beep on the NEXT tick, so the
      // user immediately hears what the beep sounds like — even when the
      // interval is 0:00 (see scheduleNextBeep). This is also the built-in
      // sound preview: flip the switch off, then on, to hear it again.
      // Turning OFF clears the schedule so re-enabling starts fresh.
      beeperNextBeep: isBeeperActive ? new Date() : null,
    };
  });
};

// (Re)start the beeper schedule from `now`. Tick processors call this
// command instead of writing state directly — commands are the only
// place state is mutated.
export const scheduleNextBeep = (now: Date) => {
  const { beeperIntervalHours, beeperIntervalMinutes } = useAppStore.getState();

  // 0:00 is deliberately NOT a repeating interval: scheduling it would
  // beep every second. After the one-shot toggle-on beep there is
  // nothing more to schedule, so clear the pending beep and go silent.
  if (!isValidBeeperInterval(beeperIntervalHours, beeperIntervalMinutes)) {
    useAppStore.setState({ beeperNextBeep: null });
    return;
  }

  useAppStore.setState({
    beeperNextBeep: calculateEndTime(
      now,
      beeperIntervalHours,
      beeperIntervalMinutes,
    ),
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