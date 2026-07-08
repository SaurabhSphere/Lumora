use tauri::{AppHandle, Manager, WebviewUrl, WebviewWindowBuilder};
use enigo::{Enigo, Key, KeyboardControllable};
#[cfg(target_os = "windows")]
fn prevent_system_sleep(prevent: bool) {
    use windows::Win32::System::Power::{
        SetThreadExecutionState, ES_CONTINUOUS, ES_DISPLAY_REQUIRED, ES_SYSTEM_REQUIRED,
    };

    let flags = if prevent {
        ES_CONTINUOUS | ES_DISPLAY_REQUIRED | ES_SYSTEM_REQUIRED
    } else {
        ES_CONTINUOUS
    };

    unsafe {
        let _ = SetThreadExecutionState(flags);
    }
}

#[tauri::command]
pub fn lock_app(app: AppHandle) -> Result<(), String> {
    let monitors: Vec<tauri::Monitor> = app.available_monitors().map_err(|e| e.to_string())?;
    
    // Check if we already have lock windows
    for (label, _window) in app.webview_windows() {
        if label.starts_with("lock_") {
            // Already locked or lock windows exist
            return Ok(());
        }
    }

    // Spawn a window overlay on each monitor
    for (i, monitor) in monitors.iter().enumerate() {
        let label = format!("lock_{}", i);
        let pos = monitor.position();
        let size = monitor.size();

        let url = if let Some(main_win) = app.get_webview_window("main") {
            match main_win.url() {
                Ok(u) => WebviewUrl::External(u),
                Err(_) => WebviewUrl::App("index.html".into()),
            }
        } else {
            WebviewUrl::App("index.html".into())
        };

        let window_builder = WebviewWindowBuilder::new(
            &app,
            &label,
            url
        )
        .title("Lumora Lock Screen")
        .decorations(false)
        .always_on_top(true)
        .fullscreen(true)
        .position(pos.x as f64, pos.y as f64)
        .inner_size(size.width as f64, size.height as f64);

        let window = window_builder.build().map_err(|e| e.to_string())?;
        
        // Hide decorations/shadows if supported
        let _ = window.set_fullscreen(true);
        let _ = window.set_always_on_top(true);
    }

    #[cfg(target_os = "windows")]
    prevent_system_sleep(true);

    Ok(())
}

#[tauri::command]
pub fn unlock_app(app: AppHandle) -> Result<(), String> {
    // Close all lock overlay windows
    let webview_windows = app.webview_windows();
    for (label, window) in webview_windows {
        if label.starts_with("lock_") {
            let _ = window.close();
        }
    }

    #[cfg(target_os = "windows")]
    prevent_system_sleep(false);
    
    Ok(())
}

#[tauri::command]
pub fn simulate_lock_shortcut() -> Result<(), String> {
    let mut enigo = Enigo::new();
    enigo.key_down(Key::Control);
    enigo.key_down(Key::Alt);
    enigo.key_click(Key::Layout('l'));
    enigo.key_up(Key::Alt);
    enigo.key_up(Key::Control);
    Ok(())
}
