import { invoke } from "@tauri-apps/api/core";

export const windowService = {
  async resize(width: number, height: number): Promise<void> {
    try {
      await invoke("resize_window", { width, height });
    } catch (error) {
      console.error("Failed to resize Tauri window:", error);
    }
  },

  async setPosition(x: number, y: number): Promise<void> {
    try {
      await invoke("set_window_position", { x, y });
    } catch (error) {
      console.error("Failed to set Tauri window position:", error);
    }
  }
};
