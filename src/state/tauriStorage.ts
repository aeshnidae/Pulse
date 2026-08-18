import { load } from "@tauri-apps/plugin-store";
import { StateStorage } from "zustand/middleware";

export const tauriStorage: StateStorage = {
  getItem: async (name: string): Promise<string | null> => {
    const store = await load("settings.json");
    const value = await store.get<string>(name);
    return value ?? null;
  },
  setItem: async (name: string, value: string): Promise<void> => {
    const store = await load("settings.json");
    await store.set(name, value);
    await store.save();
  },
  removeItem: async (name: string): Promise<void> => {
    const store = await load("settings.json");
    await store.delete(name);
    await store.save();
  },
};
