#[tauri::command]
pub fn get_system_status() -> Result<String, String> {
    // Return placeholder battery and network status
    Ok("{\"battery_level\": 85, \"charging\": true, \"online\": true}".into())
}
