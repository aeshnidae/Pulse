import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { AppStore, AppearanceSlice, SettingsSlice } from "../models/store.types";
import { createTimeSlice } from "./slices/TimeSlice";
import { createUiSlice } from "./slices/UiSlice";
import { createSettingsSlice } from "./slices/SettingsSlice";
import { createAppearanceSlice } from "./slices/AppearanceSlice";
import { tauriStorage } from "./tauriStorage";

// Everything we want to remember after a restart (all of SettingsSlice
// except hasHydrated, plus the whole appearance group).
type PersistedSettings = Omit<SettingsSlice, "hasHydrated"> & AppearanceSlice;

// Converts a persisted ISO string back into a Date, falling back to the
// current value when nothing was persisted.
const toDateOrNull = (value: unknown, fallback: Date | null): Date | null => {
  if (value === undefined) return fallback;
  if (typeof value === "string") {
    const d = new Date(value);
    return isNaN(d.getTime()) ? null : d;
  }
  return null;
};

// We bind the slices together. The (...a) spreads the get/set functions
// that Zustand provides so every slice can access them if needed.
export const useAppStore = create<AppStore>()(
  persist<AppStore, [], [], PersistedSettings>(
    (...a) => ({
      ...createTimeSlice(...a),
      ...createUiSlice(...a),
      ...createSettingsSlice(...a),
      ...createAppearanceSlice(...a),
    }),
    {
      name: "settings",
      storage: createJSONStorage(() => tauriStorage),
      // Only persist the settings that should survive a restart.
      partialize: (state): PersistedSettings => ({
        isQuickTaskActive: state.isQuickTaskActive,
        quickTaskStart: state.quickTaskStart,
        quickTaskEnd: state.quickTaskEnd,
        quickTaskName: state.quickTaskName,
        quickTaskDefaultHours: state.quickTaskDefaultHours,
        quickTaskDefaultMinutes: state.quickTaskDefaultMinutes,
        dayStart: state.dayStart,
        dayEnd: state.dayEnd,
        isBeeperActive: state.isBeeperActive,
        beeperIntervalHours: state.beeperIntervalHours,
        beeperIntervalMinutes: state.beeperIntervalMinutes,
        beeperNextBeep: state.beeperNextBeep,
        // The whole appearance group persists as ONE field — adding a new
        // customization later is a one-entry change, not another line here.
        appearance: state.appearance,
        windowX: state.windowX,
        windowY: state.windowY,
      }),
      // Restore Date fields from their persisted ISO strings.
      merge: (persisted, current) => {
        const p = persisted as Partial<PersistedSettings>;
        return {
          ...current,
          ...p,
          quickTaskStart: toDateOrNull(p.quickTaskStart, current.quickTaskStart),
          quickTaskEnd: toDateOrNull(p.quickTaskEnd, current.quickTaskEnd),
          beeperNextBeep: toDateOrNull(p.beeperNextBeep, current.beeperNextBeep),
        };
      },
      // Mark hydration complete so the UI can stop showing the loading screen.
      onRehydrateStorage: () => () => {
        useAppStore.setState({ hasHydrated: true });
      },
    }
  )
);
