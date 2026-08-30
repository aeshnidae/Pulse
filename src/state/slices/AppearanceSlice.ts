import { StateCreator } from "zustand";
import { AppStore, AppearanceSlice } from "../../models/store.types";
import { createDefaultAppearance } from "../../models/appearance";

// The appearance slice only knows how to build the DEFAULT state.
// All mutations go through commands (src/commands/uiCommands.ts),
// which own the "how" — this slice owns the "what".
export const createAppearanceSlice: StateCreator<
  AppStore,
  [],
  [],
  AppearanceSlice
> = () => ({
  appearance: createDefaultAppearance(),
});