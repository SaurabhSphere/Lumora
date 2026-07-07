use tauri::{AppHandle, Manager, WebviewUrl, WebviewWindowBuilder};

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
pub fn set_capture_protection(window: tauri::Window, protect: bool) -> Result<(), String> {
    #[cfg(target_os = "windows")]
    {
        use windows::Win32::UI::WindowsAndMessaging::{
            SetWindowDisplayAffinity, WINDOW_DISPLAY_AFFINITY,
        };

        let raw_hwnd = window.hwnd().map_err(|e| e.to_string())?.0;
        let hwnd = windows::Win32::Foundation::HWND(raw_hwnd);

        let affinity = if protect { 
            WINDOW_DISPLAY_AFFINITY(3) // WDA_EXCLUDE
        } else { 
            WINDOW_DISPLAY_AFFINITY(0) // WDA_NONE
        };

        unsafe {
            SetWindowDisplayAffinity(hwnd, affinity)
                .map_err(|e| format!("Failed to set display affinity: {}", e))?;
        }
    }
    Ok(())
}

#[tauri::command]
pub fn create_launcher_window(app: AppHandle) -> Result<(), String> {
    if app.get_webview_window("launcher").is_some() {
        return Ok(());
    }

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
        "launcher",
        url
    )
    .title("Lumora Launcher")
    .decorations(false)
    .transparent(true)
    .always_on_top(true)
    .skip_taskbar(true)
    .resizable(false)
    .inner_size(56.0, 56.0); // Compact circular button size by default

    let _window = window_builder.build().map_err(|e| e.to_string())?;
    
    Ok(())
}

#[tauri::command]
pub fn exit_app(app: AppHandle) {
    app.exit(0);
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

    // Hide Floating Launcher if active
    if let Some(launcher) = app.get_webview_window("launcher") {
        let _ = launcher.hide();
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

    // Restore Floating Launcher if active
    if let Some(launcher) = app.get_webview_window("launcher") {
        let _ = launcher.show();
        let _ = launcher.set_focus();
    }

    #[cfg(target_os = "windows")]
    prevent_system_sleep(false);
    
    Ok(())
}
