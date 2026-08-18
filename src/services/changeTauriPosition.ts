import { invoke } from "@tauri-apps/api/core";

export async function changeTauriPosition(
  x: number,
  y: number,
): Promise<void> {
  try {
    await invoke("set_window_position", { x, y });
  } catch (error) {
    console.error("Failed to set Tauri window position:", error);
  }
}