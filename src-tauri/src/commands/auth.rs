use crate::security::auth::{hash_password, verify_password, hash_security_answer, verify_security_answer};
use crate::security::recovery::{generate_recovery_code, hash_recovery_code, verify_recovery_code_match};

#[tauri::command]
pub fn rust_hash_password(password: String) -> Result<String, String> {
    hash_password(&password)
}

#[tauri::command]
pub fn rust_verify_password(password: String, hash: String) -> Result<bool, String> {
    verify_password(&password, &hash)
}

#[tauri::command]
pub fn rust_hash_security_answer(answer: String) -> Result<String, String> {
    hash_security_answer(&answer)
}

#[tauri::command]
pub fn rust_verify_security_answer(answer: String, hash: String) -> Result<bool, String> {
    verify_security_answer(&answer, &hash)
}

#[tauri::command]
pub fn rust_generate_recovery_code() -> Result<(String, String), String> {
    let plain = generate_recovery_code();
    let hashed = hash_recovery_code(&plain)?;
    Ok((plain, hashed))
}

#[tauri::command]
pub fn rust_verify_recovery_code(code: String, hashed_code: String) -> Result<bool, String> {
    verify_recovery_code_match(&code, &hashed_code)
}
