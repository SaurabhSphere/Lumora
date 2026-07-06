use std::process::Command;

#[tauri::command]
pub fn start_idle_monitor(timeout_mins: u32) -> Result<(), String> {
    println!("Starting idle monitor with {} minute timeout", timeout_mins);
    Ok(())
}

#[tauri::command]
pub fn lock_workstation() -> Result<(), String> {
    #[cfg(target_os = "windows")]
    {
        // Invoke native Windows LockWorkStation command using rundll32
        Command::new("rundll32.exe")
            .args(["user32.dll,LockWorkStation"])
            .spawn()
            .map_err(|e| e.to_string())?;
        Ok(())
    }

    #[cfg(not(target_os = "windows"))]
    {
        Err("LockWorkStation is only supported on Windows.".into())
    }
}
