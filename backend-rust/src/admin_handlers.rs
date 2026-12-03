use axum::{
    extract::{Path, State},
    http::StatusCode,
    Json,
};
use serde::Serialize;
use sqlx::{MySqlPool, Row};
use std::sync::Arc;

use crate::AppState;

#[derive(Debug, Serialize)]
pub struct AdminDashboardStats {
    pub total_sociedades: i64,
    pub total_socias: i64,
    pub total_negocios: i64,
    pub total_credito_solicitado: f64,
    pub solicitudes_viables: i64,
    pub solicitudes_revision: i64,
}

#[derive(Debug, Serialize)]
pub struct AdminSociedadSummary {
    pub id: String,
    pub nombre_sociedad: String,
    pub comunidad: String,
    pub municipio: String,
    pub departamento: String,
    pub fecha_visita: String,
    pub total_socias: i64,
    pub estado_sync: String,
}

#[derive(Debug, Serialize)]
pub struct AdminSociaExpediente {
    pub id: String,
    pub nombre_completo: String,
    pub edad: i32,
    pub direccion: String,
    pub telefono: String,
    pub modalidad_inversion: String,
    pub tipo_inversion: String,
    pub nombre_sociedad: String,
    pub comunidad: String,
    pub municipio: String,
    pub negocios: Vec<AdminNegocioDetail>,
    pub evaluacion: Option<AdminEvaluacionDetail>,
}

#[derive(Debug, Serialize)]
pub struct AdminNegocioDetail {
    pub id: String,
    pub nombre_negocio: String,
    pub frecuencia_venta: String,
    pub ingreso_por_venta: f64,
    pub monto_destinado: f64,
    pub total_inversion_a: f64,
    pub total_insumos_b: f64,
    pub total_otros_c: f64,
    pub total_costos: f64,
    pub que_hara_dinero: Option<String>,
    pub observaciones: Option<String>,
}

#[derive(Debug, Serialize)]
pub struct AdminEvaluacionDetail {
    pub dictamen_preliminar: String,
    pub gana_dinero: bool,
    pub residente_comunidad: bool,
    pub pago_anterior: bool,
    pub asistio_reuniones: bool,
    pub evaluado_en: String,
}

/// Estadísticas globales para el Dashboard
pub async fn admin_dashboard_handler(
    State(state): State<Arc<AppState>>,
) -> Result<Json<AdminDashboardStats>, (StatusCode, String)> {
    let pool = &state.db;

    let soc_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM SOCIEDAD_COMUNITARIA")
        .fetch_one(pool)
        .await
        .unwrap_or(0);

    let socia_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM SOCIA")
        .fetch_one(pool)
        .await
        .unwrap_or(0);

    let neg_count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM NEGOCIO")
        .fetch_one(pool)
        .await
        .unwrap_or(0);

    let total_monto: f64 = sqlx::query_scalar("SELECT COALESCE(SUM(total_costos), 0.0) FROM NEGOCIO")
        .fetch_one(pool)
        .await
        .unwrap_or(0.0);

    let viables: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM EVALUACION_FINAL WHERE dictamen_preliminar = 'VIABLE'")
        .fetch_one(pool)
        .await
        .unwrap_or(0);

    let revision: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM EVALUACION_FINAL WHERE dictamen_preliminar != 'VIABLE'")
        .fetch_one(pool)
        .await
        .unwrap_or(0);

    Ok(Json(AdminDashboardStats {
        total_sociedades: soc_count,
        total_socias: socia_count,
        total_negocios: neg_count,
        total_credito_solicitado: total_monto,
        solicitudes_viables: viables,
        solicitudes_revision: revision,
    }))
}

/// Listado de Sociedades Comunitarias registradas
pub async fn admin_sociedades_list_handler(
    State(state): State<Arc<AppState>>,
) -> Result<Json<Vec<AdminSociedadSummary>>, (StatusCode, String)> {
    let pool = &state.db;

    let rows = sqlx::query(
        r#"SELECT 
            HEX(sc.id) as id_hex,
            sc.nombre_sociedad,
            sc.comunidad,
            m.nombre as municipio_nombre,
            d.nombre as depto_nombre,
            DATE_FORMAT(sc.fecha_visita, '%Y-%m-%d') as fecha_str,
            sc.estado_sync,
            (SELECT COUNT(*) FROM SOCIA WHERE sociedad_comunitaria_id = sc.id) as cant_socias
           FROM SOCIEDAD_COMUNITARIA sc
           JOIN MUNICIPIO m ON sc.municipio_id = m.id
           JOIN DEPARTAMENTO d ON m.departamento_id = d.id
           ORDER BY sc.creado_en DESC"#,
    )
    .fetch_all(pool)
    .await
    .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, format!("Error DB: {}", e)))?;

    let list = rows
        .into_iter()
        .map(|r| AdminSociedadSummary {
            id: r.get("id_hex"),
            nombre_sociedad: r.get("nombre_sociedad"),
            comunidad: r.get("comunidad"),
            municipio: r.get("municipio_nombre"),
            departamento: r.get("depto_nombre"),
            fecha_visita: r.get("fecha_str"),
            total_socias: r.get("cant_socias"),
            estado_sync: r.get("estado_sync"),
        })
        .collect();

    Ok(Json(list))
}

/// Expediente individual de una socia
pub async fn admin_socia_expediente_handler(
    State(state): State<Arc<AppState>>,
    Path(socia_id_hex): Path<String>,
) -> Result<Json<AdminSociaExpediente>, (StatusCode, String)> {
    let pool = &state.db;
    let socia_uuid_bytes = hex::decode(&socia_id_hex)
        .map_err(|_| (StatusCode::BAD_REQUEST, "ID de socia inválido".into()))?;

    let socia_row = sqlx::query(
        r#"SELECT 
            HEX(s.id) as id_hex,
            s.nombre_completo,
            s.edad,
            s.direccion,
            s.telefono,
            s.modalidad_inversion,
            s.tipo_inversion,
            sc.nombre_sociedad,
            sc.comunidad,
            m.nombre as municipio_nombre
           FROM SOCIA s
           JOIN SOCIEDAD_COMUNITARIA sc ON s.sociedad_comunitaria_id = sc.id
           JOIN MUNICIPIO m ON sc.municipio_id = m.id
           WHERE s.id = ?"#,
    )
    .bind(&socia_uuid_bytes[..])
    .fetch_optional(pool)
    .await
    .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, format!("Error DB: {}", e)))?
    .ok_or((StatusCode::NOT_FOUND, "Socia no encontrada".into()))?;

    let neg_rows = sqlx::query(
        r#"SELECT 
            HEX(id) as id_hex,
            nombre_negocio,
            frecuencia_venta,
            ingreso_por_venta,
            monto_destinado,
            total_inversion_a,
            total_insumos_b,
            total_otros_c,
            total_costos,
            que_hara_dinero,
            observaciones
           FROM NEGOCIO
           WHERE socia_id = ?"#,
    )
    .bind(&socia_uuid_bytes[..])
    .fetch_all(pool)
    .await
    .unwrap_or_default();

    let negocios = neg_rows
        .into_iter()
        .map(|r| AdminNegocioDetail {
            id: r.get("id_hex"),
            nombre_negocio: r.get("nombre_negocio"),
            frecuencia_venta: r.get("frecuencia_venta"),
            ingreso_por_venta: r.get("ingreso_por_venta"),
            monto_destinado: r.get("monto_destinado"),
            total_inversion_a: r.get("total_inversion_a"),
            total_insumos_b: r.get("total_insumos_b"),
            total_otros_c: r.get("total_otros_c"),
            total_costos: r.get("total_costos"),
            que_hara_dinero: r.get("que_hara_dinero"),
            observaciones: r.get("observaciones"),
        })
        .collect();

    let eval_row = sqlx::query(
        r#"SELECT 
            dictamen_preliminar,
            gana_dinero,
            residente_comunidad,
            pago_anterior,
            asistio_reuniones,
            DATE_FORMAT(evaluado_en, '%Y-%m-%d %H:%i') as evaluado_str
           FROM EVALUACION_FINAL
           WHERE socia_id = ?"#,
    )
    .bind(&socia_uuid_bytes[..])
    .fetch_optional(pool)
    .await
    .unwrap_or(None);

    let evaluacion = eval_row.map(|r| AdminEvaluacionDetail {
        dictamen_preliminar: r.get("dictamen_preliminar"),
        gana_dinero: r.get("gana_dinero"),
        residente_comunidad: r.get("residente_comunidad"),
        pago_anterior: r.get("pago_anterior"),
        asistio_reuniones: r.get("asistio_reuniones"),
        evaluado_en: r.get("evaluado_str"),
    });

    Ok(Json(AdminSociaExpediente {
        id: socia_row.get("id_hex"),
        nombre_completo: socia_row.get("nombre_completo"),
        edad: socia_row.get("edad"),
        direccion: socia_row.get("direccion"),
        telefono: socia_row.get("telefono"),
        modalidad_inversion: socia_row.get("modalidad_inversion"),
        tipo_inversion: socia_row.get("tipo_inversion"),
        nombre_sociedad: socia_row.get("nombre_sociedad"),
        comunidad: socia_row.get("comunidad"),
        municipio: socia_row.get("municipio_nombre"),
        negocios,
        evaluacion,
    }))
}
