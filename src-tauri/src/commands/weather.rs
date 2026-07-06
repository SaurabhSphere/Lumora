#[tauri::command]
pub fn get_weather_forecast(lat: f64, lon: f64) -> Result<String, String> {
    // For now we return a dummy payload or we can fetch in frontend directly.
    // Putting a placeholder to satisfy module imports.
    Ok(format!("{{\"temp\": 28.0, \"condition\": \"Sunny\", \"coords\": [{}, {}]}}", lat, lon))
}
