pub mod security;
pub mod commands;

use tauri_plugin_global_shortcut::{Shortcut, ShortcutState, Modifiers, Code, GlobalShortcutExt};
use tauri::Manager;
use tauri::menu::{Menu, MenuItem};
use tauri::tray::TrayIconBuilder;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let shortcut_plugin = tauri_plugin_global_shortcut::Builder::new()
        .with_handler(|app, shortcut, event| {
            if event.state == ShortcutState::Pressed {
                let has_ctrl = shortcut.mods.contains(Modifiers::CONTROL);
                let has_alt = shortcut.mods.contains(Modifiers::ALT);
                if has_ctrl && has_alt && shortcut.key == Code::KeyL {
                    println!("Lock screen shortcut Ctrl+Alt+L pressed!");
                    let _ = commands::window::lock_app(app.clone());
                }
            }
        })
        .build();

    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_store::Builder::new().build())
        .plugin(tauri_plugin_sql::Builder::new().build())
        .plugin(tauri_plugin_autostart::init(tauri_plugin_autostart::MacosLauncher::LaunchAgent, None))
        .plugin(shortcut_plugin)
        .setup(|app| {
            // Register Ctrl+Alt+L global shortcut
            let lock_shortcut = Shortcut::new(
                Some(Modifiers::CONTROL | Modifiers::ALT),
                Code::KeyL,
            );
            match app.global_shortcut().register(lock_shortcut) {
                Ok(_) => println!("Successfully registered global shortcut Ctrl+Alt+L"),
                Err(e) => eprintln!("Failed to register global shortcut Ctrl+Alt+L: {:?}", e),
            }

            // Create System Tray Menu
            let lock_item = MenuItem::with_id(app, "lock", "Lock Screen", true, None::<&str>)?;
            let settings_item = MenuItem::with_id(app, "settings", "Settings", true, None::<&str>)?;
            let quit_item = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;

            let menu = Menu::with_items(app, &[&lock_item, &settings_item, &quit_item])?;

            let _tray = TrayIconBuilder::new()
                .icon(app.default_window_icon().unwrap().clone())
                .menu(&menu)
                .on_menu_event(|app, event| {
                    match event.id.as_ref() {
                        "lock" => {
                            let _ = commands::window::lock_app(app.clone());
                        }
                        "settings" => {
                            if let Some(main_win) = app.get_webview_window("main") {
                                let _ = main_win.show();
                                let _ = main_win.set_focus();
                            }
                        }
                        "quit" => {
                            app.exit(0);
                        }
                        _ => {}
                    }
                })
                .build(app)?;

            if let Some(widget_win) = app.get_webview_window("widget") {
                #[cfg(target_os = "windows")]
                {
                    use windows::Win32::UI::WindowsAndMessaging::{SetWindowDisplayAffinity, WDA_EXCLUDEFROMCAPTURE};
                    if let Ok(hwnd) = widget_win.hwnd() {
                        unsafe {
                            let _ = SetWindowDisplayAffinity(
                                windows::Win32::Foundation::HWND(hwnd.0 as _),
                                WDA_EXCLUDEFROMCAPTURE
                            );
                        }
                    }
                }
                let _ = widget_win.show();
            }

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::capture::capture_screen,
            commands::window::lock_app,
            commands::window::unlock_app,
            commands::auth::rust_hash_password,
            commands::auth::rust_verify_password,
            commands::auth::rust_hash_security_answer,
            commands::auth::rust_verify_security_answer,
            commands::auth::rust_generate_recovery_code,
            commands::auth::rust_verify_recovery_code,
            commands::weather::get_weather_forecast,
            commands::media::get_current_media,
            commands::media::control_media,
            commands::system::get_system_status,
            commands::windows_hello::verify_biometric,
            commands::autolock::start_idle_monitor,
            commands::autolock::lock_workstation,
            commands::widget::simulate_lock_shortcut
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
