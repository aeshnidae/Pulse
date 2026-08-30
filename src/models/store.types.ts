// 1. Domain Types

import { AppearanceSettings } from "./appearance";

// Everything related to time
export interface TimeSlice {
    progressPercent: number;

    seconds: string;
    minutes: string;
    hours: string;
    dateOrTask: string;

}


// Everything related to the UI state, but can be forgotten on restart
export interface UiSlice {
    isMenuActive: boolean;
    currentMenuIndex: number;
    slideDirection: number;
    menuItemsCount: number,
    // When set, the progress ring shows THIS percent instead of the
    // daemon's clock/task progress. Used (soon) by the customization UX
    // to visualize a setting's current value; null = normal clock ring.
    progressPreviewPercent: number | null;
    // activeTab: 'tasks' | 'settings' | 'none';
}


// Everything the user can customize about how the widget looks.
// The shape and constraints live in src/models/appearance.ts.
export interface AppearanceSlice {
    appearance: AppearanceSettings;
}

// Everything related to things that will need to be remembered after a restart
// TODO - Implement setting persistancy after a restart
export interface SettingsSlice {
    // Hydration
    hasHydrated: boolean;

    // Quick Task
    isQuickTaskActive: boolean;
    quickTaskStart: Date | null;
    quickTaskEnd: Date | null;
    quickTaskName: string;
    quickTaskDefaultHours: number;
    quickTaskDefaultMinutes: number;

    // Day Progress
    dayStart: number; // Minutes 
    dayEnd: number; // Minutes

    // Beeper
    isBeeperActive: boolean;
    beeperIntervalHours: number;
    beeperIntervalMinutes: number;
    beeperNextBeep: Date | null;

    // Window position
    windowX: number | null; // Physical pixels
    windowY: number | null; // Physical pixels
}



















// 2. The Master Type
// This intersects all our slices into one giant object type
export type AppStore = TimeSlice & UiSlice & AppearanceSlice & SettingsSlice;