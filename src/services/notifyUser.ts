import { invoke } from '@tauri-apps/api/core'; // Use '@tauri-apps/api/tauri' if on Tauri v1

export async function triggerAlarm(task: string): Promise<void> {
  try {
    await invoke('trigger_alarm', { task });
  } catch (error) {
    console.error('Failed to send notification via Tauri backend:', error);
  }
}

export const triggerBeep = async () => {
  try {
    await invoke('play_beep');
  } catch (error) {
    console.error('Failed to trigger audio:', error);
  }
};