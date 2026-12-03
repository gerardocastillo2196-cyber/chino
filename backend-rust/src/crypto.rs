use aes_gcm::{
    aead::{Aead, KeyInit},
    Aes256Gcm, Nonce,
};
use base64::{engine::general_purpose::STANDARD as BASE64, Engine as _};
use hmac::Mac;
use sha2::Sha256;
use thiserror::Error;

type HmacSha256 = hmac::Hmac<Sha256>;

#[derive(Error, Debug)]
pub enum CryptoError {
    #[error("Error de codificación Base64: {0}")]
    Base64(#[from] base64::DecodeError),
    #[error("Error de descifrado AES-GCM")]
    DecryptionFailed,
    #[error("Error de cifrado AES-GCM")]
    EncryptionFailed,
    #[error("Firma HMAC inválida")]
    InvalidSignature,
}

/// Descifra un payload cifrado con AES-256-GCM enviado por la app Android
/// El nonce debe ser de 12 bytes
pub fn decrypt_aes256_gcm(
    key_bytes: &[u8; 32],
    ciphertext_base64: &str,
    nonce_base64: &str,
) -> Result<Vec<u8>, CryptoError> {
    let ciphertext = BASE64.decode(ciphertext_base64)?;
    let nonce_bytes = BASE64.decode(nonce_base64)?;

    if nonce_bytes.len() != 12 {
        return Err(CryptoError::DecryptionFailed);
    }

    let cipher = Aes256Gcm::new_from_slice(key_bytes).map_err(|_| CryptoError::DecryptionFailed)?;
    let nonce = Nonce::from_slice(&nonce_bytes);

    let decrypted = cipher
        .decrypt(nonce, ciphertext.as_ref())
        .map_err(|_| CryptoError::DecryptionFailed)?;

    Ok(decrypted)
}

/// Cifra un payload con AES-256-GCM para responder a la app Android
pub fn encrypt_aes256_gcm(
    key_bytes: &[u8; 32],
    plaintext: &[u8],
    nonce_bytes: &[u8; 12],
) -> Result<String, CryptoError> {
    let cipher = Aes256Gcm::new_from_slice(key_bytes).map_err(|_| CryptoError::EncryptionFailed)?;
    let nonce = Nonce::from_slice(nonce_bytes);

    let ciphertext = cipher
        .encrypt(nonce, plaintext)
        .map_err(|_| CryptoError::EncryptionFailed)?;

    Ok(BASE64.encode(ciphertext))
}

/// Genera el hash ciego HMAC-SHA256 del DPI para permitir búsquedas únicas sin exponerlo
pub fn hash_blind_dpi(dpi: &str, pepper: &str) -> String {
    let mut mac = <HmacSha256 as hmac::Mac>::new_from_slice(pepper.as_bytes())
        .expect("HMAC can take key of any size");
    mac.update(dpi.trim().as_bytes());
    hex::encode(mac.finalize().into_bytes())
}
