import { StateCreator } from "zustand";
import { AppStore, UiSlice } from "../../models/store.types";

export const createUiSlice: StateCreator<AppStore, [], [], UiSlice> = () => ({
    isMenuActive: false,
    currentMenuIndex: 1,
    slideDirection: 0,
    menuItemsCount: 3,
    // No preview by default — the ring shows the daemon's clock/task
    // progress until the customization UX sets one.
    progressPreviewPercent: null,
})