use tauri::{AppHandle, Manager, WebviewUrl, WebviewWindowBuilder};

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
    
    Ok(())
}
