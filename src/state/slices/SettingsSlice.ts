import { StateCreator } from "zustand";
import { AppStore, SettingsSlice } from "../../models/store.types";

export const createSettingsSlice: StateCreator<AppStore, [], [], SettingsSlice> = () => ({
    // Default settings

    // Hydration
    hasHydrated: false,

    // Quick Task
    isQuickTaskActive: false,
    quickTaskStart: null,
    quickTaskEnd: null,
    quickTaskName: "",
    quickTaskDefaultHours: 0,
    quickTaskDefaultMinutes: 10,

    // Day Progress
    dayStart: 0,
    dayEnd: 0,

    // Beeper
    isBeeperActive: false,
    beeperIntervalHours: 0,
    beeperIntervalMinutes:10,
    beeperNextBeep: null,

    // Theme
    scale: 1,
    opacity: 0.8,
    themeColor: "#f45b48",

    // Window position (null until first moved event)
    windowX: null,
    windowY: null,
})