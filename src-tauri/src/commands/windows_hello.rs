#[tauri::command]
pub async fn verify_biometric(_window: tauri::Window) -> Result<bool, String> {
    #[cfg(target_os = "windows")]
    {
        use windows::Security::Credentials::UI::{UserConsentVerifier, UserConsentVerifierAvailability, UserConsentVerificationResult};
        use windows::core::HSTRING;

        let availability = UserConsentVerifier::CheckAvailabilityAsync()
            .map_err(|e| e.to_string())?
            .get()
            .map_err(|e| e.to_string())?;

        if availability != UserConsentVerifierAvailability::Available {
            return Err("Windows Hello is not configured or available on this device.".into());
        }

        let message = HSTRING::from("Please verify your identity to unlock Lumora");
        let result = UserConsentVerifier::RequestVerificationAsync(&message)
            .map_err(|e| e.to_string())?
            .get()
            .map_err(|e| e.to_string())?;

        Ok(result == UserConsentVerificationResult::Verified)
    }

    #[cfg(not(target_os = "windows"))]
    {
        Err("Biometric authentication is only supported on Windows.".into())
    }
}
