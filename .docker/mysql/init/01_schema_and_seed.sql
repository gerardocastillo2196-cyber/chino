-- =====================================================================
-- Esquema de Base de Datos: Sistema de Microcréditos (Interior de Guatemala)
-- Motor: MySQL 8.0+ | Charset: utf8mb4 | Collation: utf8mb4_unicode_ci
-- =====================================================================

CREATE DATABASE IF NOT EXISTS microcreditos_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE microcreditos_db;

-- 1. Tabla de Trabajadores / Agentes de Campo
CREATE TABLE IF NOT EXISTS TRABAJADOR (
    id BINARY(16) NOT NULL,
    codigo_empleado VARCHAR(100) NOT NULL,
    nombre_completo VARCHAR(150) NOT NULL,
    email VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    pin_hash VARCHAR(255) NOT NULL,
    rol ENUM('TECNICO', 'SUPERVISOR', 'ADMIN') NOT NULL DEFAULT 'TECNICO',
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    actualizado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_trabajador_codigo (codigo_empleado),
    UNIQUE KEY uk_trabajador_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Tablas OAuth 2.0 (Clientes y Sesiones)
CREATE TABLE IF NOT EXISTS OAUTH_CLIENT (
    client_id VARCHAR(80) NOT NULL,
    client_secret_hash VARCHAR(255) NULL,
    client_type ENUM('PUBLIC', 'CONFIDENTIAL') NOT NULL DEFAULT 'PUBLIC',
    redirect_uris VARCHAR(255) NOT NULL,
    allowed_grant_types VARCHAR(255) NOT NULL DEFAULT 'authorization_code,refresh_token',
    scopes VARCHAR(255) NOT NULL DEFAULT 'openid profile microcreditos.sync microcreditos.admin',
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (client_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS OAUTH_REFRESH_TOKEN (
    id BINARY(16) NOT NULL,
    client_id VARCHAR(80) NOT NULL,
    trabajador_id BINARY(16) NOT NULL,
    token_hash VARCHAR(64) NOT NULL,
    device_id VARCHAR(100) NOT NULL,
    expira_en DATETIME NOT NULL,
    revocado BOOLEAN NOT NULL DEFAULT FALSE,
    creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_refresh_token_hash (token_hash),
    KEY idx_refresh_token_trabajador (trabajador_id),
    CONSTRAINT fk_refresh_client FOREIGN KEY (client_id) REFERENCES OAUTH_CLIENT (client_id) ON DELETE CASCADE,
    CONSTRAINT fk_refresh_trabajador FOREIGN KEY (trabajador_id) REFERENCES TRABAJADOR (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Catálogos Geográficos (Guatemala: 22 Departamentos y Municipios)
CREATE TABLE IF NOT EXISTS DEPARTAMENTO (
    id INT AUTO_INCREMENT NOT NULL,
    nombre VARCHAR(60) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_depto_nombre (nombre)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS MUNICIPIO (
    id INT AUTO_INCREMENT NOT NULL,
    departamento_id INT NOT NULL,
    nombre VARCHAR(80) NOT NULL,
    PRIMARY KEY (id),
    KEY idx_muni_depto (departamento_id),
    CONSTRAINT fk_muni_depto FOREIGN KEY (departamento_id) REFERENCES DEPARTAMENTO (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Sociedades Comunitarias (Antiguo Banco Comunal)
CREATE TABLE IF NOT EXISTS SOCIEDAD_COMUNITARIA (
    id BINARY(16) NOT NULL,
    trabajador_id BINARY(16) NOT NULL,
    municipio_id INT NOT NULL,
    nombre_sociedad VARCHAR(150) NOT NULL,
    comunidad VARCHAR(150) NOT NULL,
    fecha_visita DATE NOT NULL,
    hora_visita TIME NOT NULL,
    estado_sync ENUM('BORRADOR', 'SINCRONIZADO') NOT NULL DEFAULT 'BORRADOR',
    creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    actualizado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_sociedad_trabajador (trabajador_id),
    KEY idx_sociedad_municipio (municipio_id),
    CONSTRAINT fk_sociedad_trabajador FOREIGN KEY (trabajador_id) REFERENCES TRABAJADOR (id),
    CONSTRAINT fk_sociedad_municipio FOREIGN KEY (municipio_id) REFERENCES MUNICIPIO (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Socias
CREATE TABLE IF NOT EXISTS SOCIA (
    id BINARY(16) NOT NULL,
    sociedad_comunitaria_id BINARY(16) NOT NULL,
    nombre_completo VARCHAR(150) NOT NULL,
    dpi_cifrado VARBINARY(256) NOT NULL,
    dpi_hash VARCHAR(64) NOT NULL,
    edad INT NOT NULL,
    direccion TEXT NOT NULL,
    telefono VARCHAR(20) NOT NULL,
    modalidad_inversion ENUM('INICIO', 'AMPLIACION') NOT NULL,
    tipo_inversion ENUM('CONSTRUCCION', 'ANIMAL', 'CULTIVO') NOT NULL,
    creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    actualizado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_socia_sociedad (sociedad_comunitaria_id),
    KEY idx_socia_dpi_hash (dpi_hash),
    CONSTRAINT fk_socia_sociedad FOREIGN KEY (sociedad_comunitaria_id) REFERENCES SOCIEDAD_COMUNITARIA (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Negocios por Socia (1 a N)
CREATE TABLE IF NOT EXISTS NEGOCIO (
    id BINARY(16) NOT NULL,
    socia_id BINARY(16) NOT NULL,
    nombre_negocio VARCHAR(150) NOT NULL,
    frecuencia_venta VARCHAR(100) NOT NULL,
    ingreso_por_venta DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    tiene_negocio_existente BOOLEAN NOT NULL DEFAULT FALSE,
    que_hara_dinero TEXT NULL,
    cuanto_tiene_antes TEXT NULL,
    monto_destinado DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    observaciones TEXT NULL,
    total_inversion_a DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    total_insumos_b DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    total_otros_c DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    total_costos DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_negocio_socia (socia_id),
    CONSTRAINT fk_negocio_socia FOREIGN KEY (socia_id) REFERENCES SOCIA (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Desglose de Gastos y Presupuestos (A, B, C)
CREATE TABLE IF NOT EXISTS PRESUPUESTO_GASTO (
    id BINARY(16) NOT NULL,
    negocio_id BINARY(16) NOT NULL,
    tipo_categoria ENUM('INVERSION_A', 'INSUMO_B', 'OTRO_C') NOT NULL,
    item_descripcion VARCHAR(200) NOT NULL,
    costo DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_gasto_negocio (negocio_id),
    CONSTRAINT fk_gasto_negocio FOREIGN KEY (negocio_id) REFERENCES NEGOCIO (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Fotos y Evidencias
CREATE TABLE IF NOT EXISTS FOTO_EVIDENCIA (
    id BINARY(16) NOT NULL,
    entidad_id BINARY(16) NOT NULL,
    tipo_foto ENUM('NEGOCIO', 'ANIMAL', 'CULTIVO', 'GALERA', 'ACEPTACION_TERMINOS') NOT NULL,
    ruta_almacenamiento VARCHAR(255) NOT NULL,
    hash_sha256 VARCHAR(64) NOT NULL,
    fecha_captura DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_foto_entidad (entidad_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Detalles de Ampliación (Animal / Cultivo)
CREATE TABLE IF NOT EXISTS AMPLIACION_DETALLE (
    id BINARY(16) NOT NULL,
    negocio_id BINARY(16) NOT NULL,
    producto_rubro VARCHAR(100) NOT NULL,
    cantidad_actual DECIMAL(10,2) NOT NULL,
    cantidad_despues DECIMAL(10,2) NOT NULL,
    foto_evidencia_id BINARY(16) NULL,
    PRIMARY KEY (id),
    KEY idx_ampliacion_negocio (negocio_id),
    KEY idx_ampliacion_foto (foto_evidencia_id),
    CONSTRAINT fk_ampliacion_negocio FOREIGN KEY (negocio_id) REFERENCES NEGOCIO (id) ON DELETE CASCADE,
    CONSTRAINT fk_ampliacion_foto FOREIGN KEY (foto_evidencia_id) REFERENCES FOTO_EVIDENCIA (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Detalle de Construcción
CREATE TABLE IF NOT EXISTS CONSTRUCCION_DETALLE (
    id BINARY(16) NOT NULL,
    negocio_id BINARY(16) NOT NULL,
    descripcion TEXT NOT NULL,
    ubicacion TEXT NOT NULL,
    capacidad_animales VARCHAR(100) NOT NULL,
    PRIMARY KEY (id),
    KEY idx_construccion_negocio (negocio_id),
    CONSTRAINT fk_construccion_negocio FOREIGN KEY (negocio_id) REFERENCES NEGOCIO (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Evaluación Final y Checklist de Cierre
CREATE TABLE IF NOT EXISTS EVALUACION_FINAL (
    id BINARY(16) NOT NULL,
    socia_id BINARY(16) NOT NULL,
    gana_dinero BOOLEAN NOT NULL DEFAULT FALSE,
    residente_comunidad BOOLEAN NOT NULL DEFAULT FALSE,
    pago_anterior BOOLEAN NOT NULL DEFAULT FALSE,
    asistio_reuniones BOOLEAN NOT NULL DEFAULT FALSE,
    foto_aceptacion_id BINARY(16) NULL,
    dictamen_preliminar ENUM('VIABLE', 'RECHAZADO', 'REVISION') NOT NULL DEFAULT 'REVISION',
    evaluado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_evaluacion_socia (socia_id),
    CONSTRAINT fk_evaluacion_socia FOREIGN KEY (socia_id) REFERENCES SOCIA (id) ON DELETE CASCADE,
    CONSTRAINT fk_evaluacion_foto FOREIGN KEY (foto_aceptacion_id) REFERENCES FOTO_EVIDENCIA (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Auditoría de Sincronización
CREATE TABLE IF NOT EXISTS AUDITORIA_SYNC (
    id BINARY(16) NOT NULL,
    trabajador_id BINARY(16) NOT NULL,
    device_id VARCHAR(100) NOT NULL,
    version_app VARCHAR(50) NOT NULL,
    registros_recibidos INT NOT NULL DEFAULT 0,
    fecha_sync DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ip_origen VARCHAR(45) NULL,
    PRIMARY KEY (id),
    KEY idx_sync_trabajador (trabajador_id),
    CONSTRAINT fk_sync_trabajador FOREIGN KEY (trabajador_id) REFERENCES TRABAJADOR (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================================
-- SEED DATA INICIAL
-- =====================================================================

-- Cliente OAuth público para Android
INSERT IGNORE INTO OAUTH_CLIENT (client_id, client_secret_hash, client_type, redirect_uris, allowed_grant_types, scopes, activo)
VALUES (
    'android-field-app',
    NULL,
    'PUBLIC',
    'org.fundacion.microcreditos://oauth/callback',
    'authorization_code,refresh_token',
    'openid profile microcreditos.sync',
    TRUE
);

-- Cliente OAuth para Panel Web de Administración
INSERT IGNORE INTO OAUTH_CLIENT (client_id, client_secret_hash, client_type, redirect_uris, allowed_grant_types, scopes, activo)
VALUES (
    'admin-web-spa',
    NULL,
    'PUBLIC',
    'http://localhost:3000/callback,http://localhost/callback',
    'authorization_code,refresh_token',
    'openid profile microcreditos.sync microcreditos.admin',
    TRUE
);

-- Usuario Técnico inicial de prueba (PIN: 123456, Password: adminPassword123!)
-- UUID: 018e0000-0000-0000-0000-000000000001 -> 0x018e0000000000000000000000000001
INSERT IGNORE INTO TRABAJADOR (id, codigo_empleado, nombre_completo, email, password_hash, pin_hash, rol, activo)
VALUES (
    UNHEX('018e0000000000000000000000000001'),
    'TEC-001',
    'Técnico de Campo Fundación',
    'tecnico@fundacion.org.gt',
    '$argon2id$v=19$m=65536,t=3,p=4$dGVzdHNhbHQxMjM0NTY3OA$98aN2aYm+93U2N220F6hL9417p/6y/k2sC6v8QvM9+E',
    '$argon2id$v=19$m=65536,t=3,p=4$dGVzdHNhbHQxMjM0NTY3OA$Y3kR26yX1y5fVd2Qz1K1xQ7e98a87f8g9h0j1k2l3m4',
    'TECNICO',
    TRUE
);

-- Catálogo de los 22 Departamentos de Guatemala
INSERT IGNORE INTO DEPARTAMENTO (id, nombre) VALUES
(1, 'Alta Verapaz'), (2, 'Baja Verapaz'), (3, 'Chimaltenango'), (4, 'Chiquimula'),
(5, 'El Progreso'), (6, 'Escuintla'), (7, 'Guatemala'), (8, 'Huehuetenango'),
(9, 'Izabal'), (10, 'Jalapa'), (11, 'Jutiapa'), (12, 'Petén'),
(13, 'Quetzaltenango'), (14, 'Quiché'), (15, 'Retalhuleu'), (16, 'Sacatepéquez'),
(17, 'San Marcos'), (18, 'Santa Rosa'), (19, 'Sololá'), (20, 'Suchitepéquez'),
(21, 'Totonicapán'), (22, 'Zacapa');

-- Municipios de muestra para las zonas de impacto microfinanciero
INSERT IGNORE INTO MUNICIPIO (id, departamento_id, nombre) VALUES
-- Quiché
(1, 14, 'Santa Cruz del Quiché'), (2, 14, 'Chichicastenango'), (3, 14, 'Nebaj'), (4, 14, 'Zacualpa'),
-- Alta Verapaz
(5, 1, 'Cobán'), (6, 1, 'San Pedro Carchá'), (7, 1, 'San Cristóbal Verapaz'), (8, 1, 'Tactic'),
-- Sololá
(9, 19, 'Sololá'), (10, 19, 'Santiago Atitlán'), (11, 19, 'Nahualá'), (12, 19, 'Panajachel'),
-- Chimaltenango
(13, 3, 'Chimaltenango'), (14, 3, 'Tecpán Guatemala'), (15, 3, 'San Juan Comalapa');
