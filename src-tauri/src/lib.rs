// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
use notify_rust::Notification; // Alarm
use tauri::{LogicalSize, PhysicalPosition, Window}; // Resizing / Positioning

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
async fn set_window_position(window: Window, x: i32, y: i32) -> Result<(), String> {
    window
        .set_position(PhysicalPosition::new(x, y))
        .map_err(|e| e.to_string())
}

#[tauri::command]
fn trigger_alarm(task: String) -> Result<(), String> {
    // `show()` returns a platform-specific NotificationHandle. We don't
    // need it for a one-shot alarm (it would let us close the
    // notification early), so it is deliberately discarded. The `?`
    // converts the error half into our String error — never a panic.
    let _handle = Notification::new()
        .summary("Widget Alert")
        .body(&format!("Time to {}", task))
        .sound_name("Default")
        .show()
        .map_err(|e| format!("Failed to show notification: {e}"))?;
    Ok(())
}

#[cfg(target_os = "windows")]
fn apply_webview_flags() {
    let flags = "--disable-features=Translate,OptimizationHints,MediaRouter,CalculateNativeWinOcclusion \
                 --disable-component-update \
                 --disable-background-networking \
                 --disable-domain-reliability \
                 --disable-sync \
                 --no-default-browser-check";
    std::env::set_var("WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS", flags);
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    #[cfg(target_os = "windows")]
    apply_webview_flags();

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
        .plugin(tauri_plugin_store::Builder::new().build())
        .invoke_handler(tauri::generate_handler![
            resize_window,
            set_window_position,
            trigger_alarm,
            play_beep
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
