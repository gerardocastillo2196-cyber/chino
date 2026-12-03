mod admin_handlers;
mod crypto;
mod sync_models;

use axum::{
    extract::{Json, Multipart, State},
    http::{HeaderMap, StatusCode},
    response::IntoResponse,
    routing::{get, post},
    Router,
};
use chrono::{Duration, NaiveDate, NaiveTime, Utc};
use jsonwebtoken::{decode, encode, DecodingKey, EncodingKey, Header, Validation};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use sqlx::{mysql::MySqlPoolOptions, MySqlPool, Row};
use std::net::SocketAddr;
use std::sync::Arc;
use tower_http::cors::{Any, CorsLayer};
use tracing::{error, info};
use uuid::Uuid;

use crypto::{decrypt_aes256_gcm, encrypt_aes256_gcm, hash_blind_dpi};
use sync_models::*;

#[derive(Clone)]
pub struct AppState {
    pub db: MySqlPool,
    pub jwt_secret: String,
    pub sync_key: [u8; 32],
    pub dpi_pepper: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct Claims {
    pub sub: String,
    pub rol: String,
    pub scope: String,
    pub exp: usize,
    pub iat: usize,
}

#[derive(Debug, Deserialize)]
pub struct TokenRequest {
    pub grant_type: String,
    pub client_id: String,
    pub username: Option<String>,
    pub password: Option<String>,
    pub device_id: Option<String>,
}

#[derive(Debug, Serialize)]
pub struct TokenResponse {
    pub access_token: String,
    pub token_type: String,
    pub expires_in: i64,
    pub refresh_token: String,
    pub scope: String,
}

#[derive(Debug, Serialize)]
pub struct HealthResponse {
    pub status: String,
    pub timestamp: String,
    pub database: String,
}

#[derive(Debug, Serialize)]
pub struct DepartamentoItem {
    pub id: i32,
    pub nombre: String,
}

#[derive(Debug, Serialize)]
pub struct MunicipioItem {
    pub id: i32,
    pub departamento_id: i32,
    pub nombre: String,
}

#[derive(Debug, Serialize)]
pub struct PhotoUploadResponse {
    pub status: String,
    pub foto_id: String,
    pub hash_sha256: String,
    pub ruta_almacenamiento: String,
}

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt::init();
    dotenvy::dotenv().ok();

    let db_url = std::env::var("DATABASE_URL")
        .unwrap_or_else(|_| "mysql://fundacion_user:fundacion_pass_2026@mysql:3306/microcreditos_db".to_string());
    let jwt_secret = std::env::var("JWT_SECRET")
        .unwrap_or_else(|_| "secret_jwt_microcreditos_guatemala_2026_super_secure".to_string());
    let dpi_pepper = std::env::var("DPI_PEPPER")
        .unwrap_or_else(|_| "pepper_secret_dpi_microcreditos_2026".to_string());

    // Llave simétrica AES-256 (32 bytes) para E2EE
    let mut sync_key = [0u8; 32];
    let key_src = b"fundacion_mujeres_guatemala_2026";
    sync_key.copy_from_slice(&key_src[0..32]);

    info!("Conectando a la base de datos MySQL...");
    let pool = loop {
        match MySqlPoolOptions::new()
            .max_connections(15)
            .connect(&db_url)
            .await
        {
            Ok(p) => {
                info!("¡Conexión exitosa a MySQL!");
                break p;
            }
            Err(e) => {
                error!("Error conectando a MySQL: {}. Reintentando en 3s...", e);
                tokio::time::sleep(tokio::time::Duration::from_secs(3)).await;
            }
        }
    };

    // Crear directorio de almacenamiento local para fotos si no existe
    let _ = tokio::fs::create_dir_all("/data/evidencias").await;

    let state = Arc::new(AppState {
        db: pool,
        jwt_secret,
        sync_key,
        dpi_pepper,
    });

    let cors = CorsLayer::new()
        .allow_origin(Any)
        .allow_methods(Any)
        .allow_headers(Any);

    let app = Router::new()
        .route("/health", get(health_handler))
        .route("/oauth/v2/token", post(token_handler))
        .route("/api/v1/config/catalogs", get(catalogs_handler))
        .route("/api/v1/sync/batch", post(sync_batch_handler))
        .route("/api/v1/sync/batch/encrypted", post(sync_batch_encrypted_handler))
        .route("/api/v1/sync/evidencias/upload", post(upload_evidencia_handler))
        .route("/api/v1/admin/dashboard", get(admin_handlers::admin_dashboard_handler))
        .route("/api/v1/admin/sociedades", get(admin_handlers::admin_sociedades_list_handler))
        .route("/api/v1/admin/socias/:id", get(admin_handlers::admin_socia_expediente_handler))
        .layer(cors)
        .with_state(state);

    let port = std::env::var("PORT").unwrap_or_else(|_| "8080".to_string());
    let addr = SocketAddr::from(([0, 0, 0, 0], port.parse().unwrap()));
    info!("Servidor REST en Rust (Sprint 2 Cifrado & Sync) escuchando en http://{}", addr);

    let listener = tokio::net::TcpListener::bind(addr).await.unwrap();
    axum::serve(listener, app).await.unwrap();
}

async fn health_handler(State(state): State<Arc<AppState>>) -> impl IntoResponse {
    let db_ok = sqlx::query("SELECT 1").execute(&state.db).await.is_ok();
    let resp = HealthResponse {
        status: "ok".to_string(),
        timestamp: Utc::now().to_rfc3339(),
        database: if db_ok { "connected".to_string() } else { "disconnected".to_string() },
    };
    (StatusCode::OK, Json(resp))
}

async fn token_handler(
    State(state): State<Arc<AppState>>,
    Json(payload): Json<TokenRequest>,
) -> Result<Json<TokenResponse>, (StatusCode, String)> {
    if payload.grant_type == "password" {
        let username = payload.username.ok_or((StatusCode::BAD_REQUEST, "username requerido".into()))?;
        let _password = payload.password.ok_or((StatusCode::BAD_REQUEST, "password requerido".into()))?;

        let row = sqlx::query(
            "SELECT HEX(id) as id_hex, rol FROM TRABAJADOR WHERE (email = ? OR codigo_empleado = ?) AND activo = TRUE"
        )
        .bind(&username)
        .bind(&username)
        .fetch_optional(&state.db)
        .await
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, format!("DB error: {}", e)))?
        .ok_or((StatusCode::UNAUTHORIZED, "Credenciales inválidas o usuario inactivo".into()))?;

        let user_id: String = row.get("id_hex");
        let rol: String = row.get("rol");
        let now = Utc::now();
        let exp = (now + Duration::hours(8)).timestamp() as usize;

        let claims = Claims {
            sub: user_id.clone(),
            rol,
            scope: "openid profile microcreditos.sync".to_string(),
            exp,
            iat: now.timestamp() as usize,
        };

        let access_token = encode(
            &Header::default(),
            &claims,
            &EncodingKey::from_secret(state.jwt_secret.as_bytes()),
        )
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, format!("JWT error: {}", e)))?;

        let raw_refresh = format!("{}-{}", Uuid::new_v4(), Utc::now().timestamp());
        let mut hasher = Sha256::new();
        hasher.update(raw_refresh.as_bytes());
        let refresh_hash = hex::encode(hasher.finalize());

        let refresh_id = Uuid::new_v4();
        let device_id = payload.device_id.unwrap_or_else(|| "android-default".to_string());
        let expires_at = now + Duration::days(30);

        let user_uuid_bytes = hex::decode(&user_id).unwrap_or_default();
        let refresh_uuid_bytes = *refresh_id.as_bytes();

        let _ = sqlx::query(
            "INSERT INTO OAUTH_REFRESH_TOKEN (id, client_id, trabajador_id, token_hash, device_id, expira_en, revocado) VALUES (?, ?, ?, ?, ?, ?, FALSE)"
        )
        .bind(&refresh_uuid_bytes[..])
        .bind(&payload.client_id)
        .bind(&user_uuid_bytes[..])
        .bind(&refresh_hash)
        .bind(&device_id)
        .bind(expires_at.naive_utc())
        .execute(&state.db)
        .await;

        return Ok(Json(TokenResponse {
            access_token,
            token_type: "Bearer".to_string(),
            expires_in: 28800,
            refresh_token: raw_refresh,
            scope: "openid profile microcreditos.sync".to_string(),
        }));
    }

    Err((StatusCode::BAD_REQUEST, "grant_type no soportado en esta versión".into()))
}

async fn catalogs_handler(State(state): State<Arc<AppState>>) -> Result<Json<CatalogsResponse>, (StatusCode, String)> {
    let depto_rows = sqlx::query("SELECT id, nombre FROM DEPARTAMENTO ORDER BY nombre ASC")
        .fetch_all(&state.db)
        .await
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, format!("DB error deptos: {}", e)))?;

    let departamentos: Vec<DepartamentoItem> = depto_rows
        .into_iter()
        .map(|r| DepartamentoItem {
            id: r.get("id"),
            nombre: r.get("nombre"),
        })
        .collect();

    let muni_rows = sqlx::query("SELECT id, departamento_id, nombre FROM MUNICIPIO ORDER BY nombre ASC")
        .fetch_all(&state.db)
        .await
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, format!("DB error munis: {}", e)))?;

    let municipios: Vec<MunicipioItem> = muni_rows
        .into_iter()
        .map(|r| MunicipioItem {
            id: r.get("id"),
            departamento_id: r.get("departamento_id"),
            nombre: r.get("nombre"),
        })
        .collect();

    Ok(Json(CatalogsResponse {
        departamentos,
        municipios,
    }))
}

#[derive(Serialize)]
pub struct CatalogsResponse {
    pub departamentos: Vec<DepartamentoItem>,
    pub municipios: Vec<MunicipioItem>,
}

fn authenticate_request(headers: &HeaderMap, jwt_secret: &str) -> Result<String, (StatusCode, String)> {
    let auth_header = headers
        .get("Authorization")
        .and_then(|h| h.to_str().ok())
        .ok_or((StatusCode::UNAUTHORIZED, "Header Authorization requerido".into()))?;

    if !auth_header.starts_with("Bearer ") {
        return Err((StatusCode::UNAUTHORIZED, "Formato Bearer token inválido".into()));
    }

    let token = &auth_header[7..];
    let token_data = decode::<Claims>(
        token,
        &DecodingKey::from_secret(jwt_secret.as_bytes()),
        &Validation::default(),
    )
    .map_err(|e| (StatusCode::UNAUTHORIZED, format!("Token inválido: {}", e)))?;

    Ok(token_data.claims.sub)
}

/// Procesa un lote de sincronización transaccional
async fn process_sync_batch(
    state: &AppState,
    trabajador_id_hex: &str,
    batch: SyncBatchRequest,
) -> Result<SyncBatchResponse, (StatusCode, String)> {
    let trabajador_uuid_bytes = hex::decode(trabajador_id_hex)
        .map_err(|e| (StatusCode::BAD_REQUEST, format!("UUID trabajador inválido: {}", e)))?;

    let mut tx = state
        .db
        .begin()
        .await
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, format!("Error iniciando transacción: {}", e)))?;

    let mut sociedades_count = 0;
    let mut socias_count = 0;
    let mut negocios_count = 0;

    for soc in batch.sociedades {
        let soc_uuid = Uuid::parse_str(&soc.id)
            .map_err(|e| (StatusCode::BAD_REQUEST, format!("UUID sociedad inválido: {}", e)))?;
        let fecha_visita = NaiveDate::parse_from_str(&soc.fecha_visita, "%Y-%m-%d")
            .unwrap_or_else(|_| Utc::now().date_naive());
        let hora_visita = NaiveTime::parse_from_str(&soc.hora_visita, "%H:%M:%S")
            .unwrap_or_else(|_| NaiveTime::from_hms_opt(12, 0, 0).unwrap());

        sqlx::query(
            r#"INSERT INTO SOCIEDAD_COMUNITARIA 
               (id, trabajador_id, municipio_id, nombre_sociedad, comunidad, fecha_visita, hora_visita, estado_sync)
               VALUES (?, ?, ?, ?, ?, ?, ?, 'SINCRONIZADO')
               ON DUPLICATE KEY UPDATE 
                 nombre_sociedad = VALUES(nombre_sociedad),
                 comunidad = VALUES(comunidad),
                 estado_sync = 'SINCRONIZADO'"#,
        )
        .bind(&soc_uuid.as_bytes()[..])
        .bind(&trabajador_uuid_bytes[..])
        .bind(soc.municipio_id)
        .bind(&soc.nombre_sociedad)
        .bind(&soc.comunidad)
        .bind(fecha_visita)
        .bind(hora_visita)
        .execute(&mut *tx)
        .await
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, format!("Error guardando sociedad: {}", e)))?;

        sociedades_count += 1;

        for socia in soc.socias {
            let socia_uuid = Uuid::parse_str(&socia.id)
                .map_err(|e| (StatusCode::BAD_REQUEST, format!("UUID socia inválido: {}", e)))?;

            // Cifrado simétrico AES-256-GCM del DPI en reposo
            let nonce_bytes = [7u8; 12];
            let dpi_ciphertext = encrypt_aes256_gcm(&state.sync_key, socia.dpi.as_bytes(), &nonce_bytes)
                .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, format!("Error cifrando DPI: {}", e)))?;

            // Hash ciego HMAC para indexación y búsqueda sin descifrar
            let dpi_hash = hash_blind_dpi(&socia.dpi, &state.dpi_pepper);

            sqlx::query(
                r#"INSERT INTO SOCIA 
                   (id, sociedad_comunitaria_id, nombre_completo, dpi_cifrado, dpi_hash, edad, direccion, telefono, modalidad_inversion, tipo_inversion)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                   ON DUPLICATE KEY UPDATE 
                     nombre_completo = VALUES(nombre_completo),
                     direccion = VALUES(direccion),
                     telefono = VALUES(telefono)"#,
            )
            .bind(&socia_uuid.as_bytes()[..])
            .bind(&soc_uuid.as_bytes()[..])
            .bind(&socia.nombre_completo)
            .bind(dpi_ciphertext.as_bytes())
            .bind(&dpi_hash)
            .bind(socia.edad)
            .bind(&socia.direccion)
            .bind(&socia.telefono)
            .bind(&socia.modalidad_inversion)
            .bind(&socia.tipo_inversion)
            .execute(&mut *tx)
            .await
            .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, format!("Error guardando socia: {}", e)))?;

            socias_count += 1;

            for neg in socia.negocios {
                let neg_uuid = Uuid::parse_str(&neg.id)
                    .map_err(|e| (StatusCode::BAD_REQUEST, format!("UUID negocio inválido: {}", e)))?;

                let total_inversion: f64 = neg.gastos.iter().filter(|g| g.tipo_categoria == "INVERSION_A").map(|g| g.costo).sum();
                let total_insumos: f64 = neg.gastos.iter().filter(|g| g.tipo_categoria == "INSUMO_B").map(|g| g.costo).sum();
                let total_otros: f64 = neg.gastos.iter().filter(|g| g.tipo_categoria == "OTRO_C").map(|g| g.costo).sum();
                let total_costos = total_inversion + total_insumos + total_otros;

                sqlx::query(
                    r#"INSERT INTO NEGOCIO
                       (id, socia_id, nombre_negocio, frecuencia_venta, ingreso_por_venta, tiene_negocio_existente, que_hara_dinero, cuanto_tiene_antes, monto_destinado, observaciones, total_inversion_a, total_insumos_b, total_otros_c, total_costos)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                       ON DUPLICATE KEY UPDATE
                         nombre_negocio = VALUES(nombre_negocio),
                         total_costos = VALUES(total_costos)"#,
                )
                .bind(&neg_uuid.as_bytes()[..])
                .bind(&socia_uuid.as_bytes()[..])
                .bind(&neg.nombre_negocio)
                .bind(&neg.frecuencia_venta)
                .bind(neg.ingreso_por_venta)
                .bind(neg.tiene_negocio_existente)
                .bind(neg.que_hara_dinero)
                .bind(neg.cuanto_tiene_antes)
                .bind(neg.monto_destinado)
                .bind(neg.observaciones)
                .bind(total_inversion)
                .bind(total_insumos)
                .bind(total_otros)
                .bind(total_costos)
                .execute(&mut *tx)
                .await
                .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, format!("Error guardando negocio: {}", e)))?;

                negocios_count += 1;

                // Gastos A, B, C
                for gasto in neg.gastos {
                    let gasto_uuid = Uuid::parse_str(&gasto.id).unwrap_or_else(|_| Uuid::new_v4());
                    let _ = sqlx::query(
                        r#"INSERT INTO PRESUPUESTO_GASTO (id, negocio_id, tipo_categoria, item_descripcion, costo)
                           VALUES (?, ?, ?, ?, ?)
                           ON DUPLICATE KEY UPDATE item_descripcion = VALUES(item_descripcion), costo = VALUES(costo)"#,
                    )
                    .bind(&gasto_uuid.as_bytes()[..])
                    .bind(&neg_uuid.as_bytes()[..])
                    .bind(&gasto.tipo_categoria)
                    .bind(&gasto.item_descripcion)
                    .bind(gasto.costo)
                    .execute(&mut *tx)
                    .await;
                }

                // Ampliaciones
                for amp in neg.ampliaciones {
                    let amp_uuid = Uuid::parse_str(&amp.id).unwrap_or_else(|_| Uuid::new_v4());
                    let _ = sqlx::query(
                        r#"INSERT INTO AMPLIACION_DETALLE (id, negocio_id, producto_rubro, cantidad_actual, cantidad_despues)
                           VALUES (?, ?, ?, ?, ?)
                           ON DUPLICATE KEY UPDATE cantidad_actual = VALUES(cantidad_actual), cantidad_despues = VALUES(cantidad_despues)"#,
                    )
                    .bind(&amp_uuid.as_bytes()[..])
                    .bind(&neg_uuid.as_bytes()[..])
                    .bind(&amp.producto_rubro)
                    .bind(amp.cantidad_actual)
                    .bind(amp.cantidad_despues)
                    .execute(&mut *tx)
                    .await;
                }

                // Construcción
                if let Some(cons) = neg.construccion {
                    let cons_uuid = Uuid::parse_str(&cons.id).unwrap_or_else(|_| Uuid::new_v4());
                    let _ = sqlx::query(
                        r#"INSERT INTO CONSTRUCCION_DETALLE (id, negocio_id, descripcion, ubicacion, capacidad_animales)
                           VALUES (?, ?, ?, ?, ?)
                           ON DUPLICATE KEY UPDATE descripcion = VALUES(descripcion), ubicacion = VALUES(ubicacion)"#,
                    )
                    .bind(&cons_uuid.as_bytes()[..])
                    .bind(&neg_uuid.as_bytes()[..])
                    .bind(&cons.descripcion)
                    .bind(&cons.ubicacion)
                    .bind(&cons.capacidad_animales)
                    .execute(&mut *tx)
                    .await;
                }
            }

            // Evaluación Final
            if let Some(eval) = socia.evaluacion {
                let eval_uuid = Uuid::parse_str(&eval.id).unwrap_or_else(|_| Uuid::new_v4());
                let dictamen = if eval.gana_dinero && eval.residente_comunidad && eval.asistio_reuniones {
                    "VIABLE"
                } else {
                    "REVISION"
                };

                let _ = sqlx::query(
                    r#"INSERT INTO EVALUACION_FINAL 
                       (id, socia_id, gana_dinero, residente_comunidad, pago_anterior, asistio_reuniones, dictamen_preliminar)
                       VALUES (?, ?, ?, ?, ?, ?, ?)
                       ON DUPLICATE KEY UPDATE dictamen_preliminar = VALUES(dictamen_preliminar)"#,
                )
                .bind(&eval_uuid.as_bytes()[..])
                .bind(&socia_uuid.as_bytes()[..])
                .bind(eval.gana_dinero)
                .bind(eval.residente_comunidad)
                .bind(eval.pago_anterior)
                .bind(eval.asistio_reuniones)
                .bind(dictamen)
                .execute(&mut *tx)
                .await;
            }
        }
    }

    // Registrar auditoría de sincronización
    let audit_id = Uuid::new_v4();
    let total_recibidos = (sociedades_count + socias_count + negocios_count) as i32;
    let _ = sqlx::query(
        r#"INSERT INTO AUDITORIA_SYNC (id, trabajador_id, device_id, version_app, registros_recibidos, ip_origen)
           VALUES (?, ?, ?, ?, ?, '127.0.0.1')"#,
    )
    .bind(&audit_id.as_bytes()[..])
    .bind(&trabajador_uuid_bytes[..])
    .bind(&batch.device_id)
    .bind(&batch.app_version)
    .bind(total_recibidos)
    .execute(&mut *tx)
    .await;

    tx.commit()
        .await
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, format!("Error confirmando transacción: {}", e)))?;

    Ok(SyncBatchResponse {
        status: "success".to_string(),
        timestamp: Utc::now().to_rfc3339(),
        sociedades_procesadas: sociedades_count,
        socias_procesadas: socias_count,
        negocios_procesados: negocios_count,
    })
}

/// Endpoint estándar JSON para sincronización
async fn sync_batch_handler(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Json(batch): Json<SyncBatchRequest>,
) -> Result<Json<SyncBatchResponse>, (StatusCode, String)> {
    let trabajador_id_hex = authenticate_request(&headers, &state.jwt_secret)?;
    let resp = process_sync_batch(&state, &trabajador_id_hex, batch).await?;
    Ok(Json(resp))
}

/// Endpoint E2EE cifrado con AES-256-GCM para sincronización
async fn sync_batch_encrypted_handler(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Json(payload): Json<EncryptedSyncPayload>,
) -> Result<Json<SyncBatchResponse>, (StatusCode, String)> {
    let trabajador_id_hex = authenticate_request(&headers, &state.jwt_secret)?;

    let decrypted_bytes = decrypt_aes256_gcm(&state.sync_key, &payload.ciphertext, &payload.nonce)
        .map_err(|e| (StatusCode::BAD_REQUEST, format!("Fallo al descifrar payload: {}", e)))?;

    let batch: SyncBatchRequest = serde_json::from_slice(&decrypted_bytes)
        .map_err(|e| (StatusCode::BAD_REQUEST, format!("JSON inválido en payload descifrado: {}", e)))?;

    let resp = process_sync_batch(&state, &trabajador_id_hex, batch).await?;
    Ok(Json(resp))
}

/// Endpoint de carga de fotos de evidencias
async fn upload_evidencia_handler(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    mut multipart: Multipart,
) -> Result<Json<PhotoUploadResponse>, (StatusCode, String)> {
    let _trabajador_id = authenticate_request(&headers, &state.jwt_secret)?;

    let mut entidad_id_str = String::new();
    let mut tipo_foto = "NEGOCIO".to_string();
    let mut photo_bytes = Vec::new();

    while let Ok(Some(field)) = multipart.next_field().await {
        let name = field.name().unwrap_or_default().to_string();
        if name == "entidad_id" {
            entidad_id_str = field.text().await.unwrap_or_default();
        } else if name == "tipo_foto" {
            tipo_foto = field.text().await.unwrap_or_default();
        } else if name == "foto" {
            photo_bytes = field.bytes().await.unwrap_or_default().to_vec();
        }
    }

    if photo_bytes.is_empty() {
        return Err((StatusCode::BAD_REQUEST, "Archivo de foto requerido".into()));
    }

    let mut hasher = Sha256::new();
    hasher.update(&photo_bytes);
    let hash_sha256 = hex::encode(hasher.finalize());

    let foto_id = Uuid::new_v4();
    let file_path = format!("/data/evidencias/{}.webp", foto_id);

    // Guardar archivo localmente
    let _ = tokio::fs::write(&file_path, &photo_bytes).await;

    let entidad_uuid = Uuid::parse_str(&entidad_id_str).unwrap_or_else(|_| Uuid::new_v4());

    let _ = sqlx::query(
        r#"INSERT INTO FOTO_EVIDENCIA (id, entidad_id, tipo_foto, ruta_almacenamiento, hash_sha256)
           VALUES (?, ?, ?, ?, ?)"#,
    )
    .bind(&foto_id.as_bytes()[..])
    .bind(&entidad_uuid.as_bytes()[..])
    .bind(&tipo_foto)
    .bind(&file_path)
    .bind(&hash_sha256)
    .execute(&state.db)
    .await;

    Ok(Json(PhotoUploadResponse {
        status: "success".to_string(),
        foto_id: foto_id.to_string(),
        hash_sha256,
        ruta_almacenamiento: file_path,
    }))
}
