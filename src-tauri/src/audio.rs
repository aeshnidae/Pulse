use std::io::Cursor;
use std::thread;
use rodio::source::{Buffered, Source};
use rodio::{Decoder, OutputStream, Sink};

// Static embed of the beep file into binary memory
const BEEP_BYTES: &[u8] = include_bytes!("../assets/beep.mp3");

// Type alias for our in-memory decoded sample buffer.
// Buffered<Decoder<...>> IS thread-safe, so it can live in Tauri state.
pub type SoundBuffer = Buffered<Decoder<Cursor<&'static [u8]>>>;

pub struct AudioState {
    pub beep_buffer: SoundBuffer,
}

impl AudioState {
    pub fn new() -> Result<Self, String> {
        // Decode the MP3 ONCE at startup
        let cursor = Cursor::new(BEEP_BYTES);
        let decoder = Decoder::new(cursor)
            .map_err(|e| format!("Failed to decode MP3: {e}"))?;

        // Convert into an in-memory PCM sample buffer
        let beep_buffer = decoder.buffered();

        Ok(Self { beep_buffer })
    }
}

#[tauri::command]
pub fn play_beep(state: tauri::State<'_, AudioState>) -> Result<(), String> {
    // Clone so the buffer moves (freely) into a new thread.
    let beep_buffer = state.beep_buffer.clone();

    // Each beep gets its own OutputStream + Sink, owned by a thread.
    // The thread lives as long as the beep plays, then exits and cleans up.
    thread::spawn(move || -> Result<(), String> {
        // Created here (per-beep) so nothing thread-unsafe is shared or stored.
        let (_stream, stream_handle) = OutputStream::try_default()
            .map_err(|e| format!("No audio output device: {e}"))?;

        let sink = Sink::try_new(&stream_handle)
            .map_err(|e| format!("Failed to create sink: {e}"))?;

        // .clone() on Buffered reuses in-memory PCM samples - ZERO MP3 decoding!
        sink.append(beep_buffer);
        sink.sleep_until_end(); // Block this thread until the beep finishes

        Ok(())
    });

    Ok(())
}