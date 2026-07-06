use argon2::{
    password_hash::{rand_core::OsRng, PasswordHash, PasswordHasher, PasswordVerifier, SaltString},
    Argon2,
};

pub fn hash_password(password: &str) -> Result<String, String> {
    let salt = SaltString::generate(&mut OsRng);
    let argon2 = Argon2::default();
    
    argon2.hash_password(password.as_bytes(), &salt)
        .map(|h| h.to_string())
        .map_err(|e| e.to_string())
}

pub fn verify_password(password: &str, hash: &str) -> Result<bool, String> {
    let parsed_hash = PasswordHash::new(hash).map_err(|e| e.to_string())?;
    let argon2 = Argon2::default();
    
    Ok(argon2.verify_password(password.as_bytes(), &parsed_hash).is_ok())
}

pub fn hash_security_answer(answer: &str) -> Result<String, String> {
    // Normalise answer to lowercase, trimmed to avoid spacing differences
    let normalized = answer.trim().to_lowercase();
    hash_password(&normalized)
}

pub fn verify_security_answer(answer: &str, hash: &str) -> Result<bool, String> {
    let normalized = answer.trim().to_lowercase();
    verify_password(&normalized, hash)
}
