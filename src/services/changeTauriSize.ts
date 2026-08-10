import { invoke } from "@tauri-apps/api/core";

export async function changeTauriSize(
  width: number,
  height: number,
): Promise<void> {
  try {
    await invoke("resize_window", { width, height });
  } catch (error) {
    console.error("Failed to resize Tauri window:", error);
  }
}
