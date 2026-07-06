use rand::{distributions::Alphanumeric, Rng};
use crate::security::auth::{hash_password, verify_password};

pub fn generate_recovery_code() -> String {
    // Generate a 16-character alphanumeric string grouped as FQLK-9D32-XM71-PQ84
    let rng = rand::thread_rng();
    let chars: String = rng
        .sample_iter(&Alphanumeric)
        .take(16)
        .map(char::from)
        .collect::<String>()
        .to_uppercase();

    format!(
        "{}-{}-{}-{}",
        &chars[0..4],
        &chars[4..8],
        &chars[8..12],
        &chars[12..16]
    )
}

pub fn hash_recovery_code(code: &str) -> Result<String, String> {
    // Normalize code (remove hyphens, lowercase) before hashing
    let normalized = code.replace("-", "").trim().to_lowercase();
    hash_password(&normalized)
}

pub fn verify_recovery_code_match(code: &str, hashed_code: &str) -> Result<bool, String> {
    let normalized = code.replace("-", "").trim().to_lowercase();
    verify_password(&normalized, hashed_code)
}
