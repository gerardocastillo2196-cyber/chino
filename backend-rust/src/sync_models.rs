use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
pub struct SyncBatchRequest {
    pub device_id: String,
    pub app_version: String,
    pub sociedades: Vec<SociedadSyncItem>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct EncryptedSyncPayload {
    pub device_id: String,
    pub nonce: String,      // Base64 (12 bytes)
    pub ciphertext: String, // Base64 del JSON de SyncBatchRequest cifrado
}

#[derive(Debug, Serialize, Deserialize)]
pub struct SociedadSyncItem {
    pub id: String, // UUID
    pub municipio_id: i32,
    pub nombre_sociedad: String,
    pub comunidad: String,
    pub fecha_visita: String, // YYYY-MM-DD
    pub hora_visita: String,  // HH:MM:SS
    pub socias: Vec<SociaSyncItem>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct SociaSyncItem {
    pub id: String, // UUID
    pub nombre_completo: String,
    pub dpi: String,
    pub edad: i32,
    pub direccion: String,
    pub telefono: String,
    pub modalidad_inversion: String, // INICIO, AMPLIACION
    pub tipo_inversion: String,      // CONSTRUCCION, ANIMAL, CULTIVO
    pub negocios: Vec<NegocioSyncItem>,
    pub evaluacion: Option<EvaluacionSyncItem>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct NegocioSyncItem {
    pub id: String, // UUID
    pub nombre_negocio: String,
    pub frecuencia_venta: String,
    pub ingreso_por_venta: f64,
    pub tiene_negocio_existente: bool,
    pub que_hara_dinero: Option<String>,
    pub cuanto_tiene_antes: Option<String>,
    pub monto_destinado: f64,
    pub observaciones: Option<String>,
    pub gastos: Vec<GastoSyncItem>,
    pub ampliaciones: Vec<AmpliacionSyncItem>,
    pub construccion: Option<ConstruccionSyncItem>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct GastoSyncItem {
    pub id: String,
    pub tipo_categoria: String, // INVERSION_A, INSUMO_B, OTRO_C
    pub item_descripcion: String,
    pub costo: f64,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct AmpliacionSyncItem {
    pub id: String,
    pub producto_rubro: String,
    pub cantidad_actual: f64,
    pub cantidad_despues: f64,
    pub foto_hash: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct ConstruccionSyncItem {
    pub id: String,
    pub descripcion: String,
    pub ubicacion: String,
    pub capacidad_animales: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct EvaluacionSyncItem {
    pub id: String,
    pub gana_dinero: bool,
    pub residente_comunidad: bool,
    pub pago_anterior: bool,
    pub asistio_reuniones: bool,
    pub foto_aceptacion_hash: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct SyncBatchResponse {
    pub status: String,
    pub timestamp: String,
    pub sociedades_procesadas: usize,
    pub socias_procesadas: usize,
    pub negocios_procesados: usize,
}
