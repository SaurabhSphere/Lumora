use xcap::Monitor;
use image::{codecs::png::PngEncoder, ImageEncoder, ColorType};
use base64::{Engine as _, engine::general_purpose::STANDARD};

#[tauri::command]
pub fn capture_screen() -> Result<Vec<String>, String> {
    let monitors = Monitor::all().map_err(|e| e.to_string())?;
    let mut screenshots = Vec::new();

    for monitor in monitors {
        let image = monitor.capture_image().map_err(|e| e.to_string())?;
        let width = image.width();
        let height = image.height();
        
        let mut buffer = Vec::new();
        let encoder = PngEncoder::new(&mut buffer);
        encoder.write_image(&image.into_raw(), width, height, ColorType::Rgba8)
            .map_err(|e| e.to_string())?;

        let b64_str = STANDARD.encode(&buffer);
        screenshots.push(format!("data:image/png;base64,{}", b64_str));
    }

    if screenshots.is_empty() {
        return Err("No monitors captured".into());
    }

    Ok(screenshots)
}
