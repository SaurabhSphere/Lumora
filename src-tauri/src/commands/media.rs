#[tauri::command]
pub fn get_current_media() -> Result<String, String> {
    Ok("{\"title\": \"No track playing\", \"artist\": \"\"}".into())
}

#[tauri::command]
pub fn control_media(action: String) -> Result<(), String> {
    println!("Media control action: {}", action);
    Ok(())
}
