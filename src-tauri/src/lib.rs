// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
use notify_rust::Notification; // Alarm
use tauri::{LogicalSize, Window}; // Resizing

// Audio
mod audio;
use audio::{play_beep, AudioState};
use tauri::Manager;

#[tauri::command]
async fn resize_window(window: Window, width: f64, height: f64) -> Result<(), String> {
    window
        .set_size(LogicalSize::new(width, height))
        .map_err(|e| e.to_string())
}

#[tauri::command]
fn trigger_alarm(task: String) {
    Notification::new()
        .summary("Widget Alert")
        .body(&format!("Time to {}", task))
        .sound_name("Default")
        .show()
        .unwrap();
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            // Pre-decode audio buffer on startup
            if let Ok(audio_state) = AudioState::new() {
                app.manage(audio_state);
            } else {
                eprintln!("Warning: Audio initialization failed. Sounds disabled.");
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![resize_window, trigger_alarm, play_beep])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
