# Arquitectura de Datos: Diagrama Entidad-Relación (ER)

> **Proyecto:** Sistema de Microcréditos para Cooperativas de Mujeres (Guatemala)  
> **Motor de Base de Datos:** MySQL 8.0+  
> **Backend:** Rust (Axum / SQLx)  
> **Seguridad:** OAuth 2.0 (PKCE) + Cifrado E2EE (AES-256-GCM / HMAC-SHA256)

---

## 1. Diagrama Entidad-Relación (Mermaid)

```mermaid
erDiagram
    TRABAJADOR ||--o{ OAUTH_REFRESH_TOKEN : "posee sesiones"
    TRABAJADOR ||--o{ SOCIEDAD_COMUNITARIA : "registra / administra"
    TRABAJADOR ||--o{ AUDITORIA_SYNC : "ejecuta sync"

    OAUTH_CLIENT ||--o{ OAUTH_REFRESH_TOKEN : "emite para"

    DEPARTAMENTO ||--o{ MUNICIPIO : "contiene"
    MUNICIPIO ||--o{ SOCIEDAD_COMUNITARIA : "ubica"

    SOCIEDAD_COMUNITARIA ||--o{ SOCIA : "asocia"

    SOCIA ||--o{ NEGOCIO : "posee (1 a N)"
    SOCIA ||--o| EVALUACION_FINAL : "tiene dictamen"

    NEGOCIO ||--o{ PRESUPUESTO_GASTO : "desglosa (A, B, C)"
    NEGOCIO ||--o{ AMPLIACION_DETALLE : "contiene si modalidad = Ampliacion"
    NEGOCIO ||--o| CONSTRUCCION_DETALLE : "registra si tipo = Construccion"
    NEGOCIO ||--o{ FOTO_EVIDENCIA : "adjunta fotos negocio/rubro"
    SOCIA ||--o| FOTO_EVIDENCIA : "adjunta aceptacion de terminos"

    TRABAJADOR {
        binary(16) id PK "UUID binario v4"
        varchar(100) codigo_empleado UK "Código institucional"
        varchar(150) nombre_completo
        varchar(100) email UK
        varchar(255) password_hash "Argon2id"
        varchar(255) pin_hash "Argon2id para acceso local offline"
        enum rol "TECNICO, SUPERVISOR, ADMIN"
        boolean activo
        datetime creado_en
    }

    OAUTH_CLIENT {
        varchar(80) client_id PK "Ej: android-field-app, admin-web-spa"
        varchar(255) client_secret_hash "Nulo para clientes publicos PKCE"
        enum client_type "PUBLIC, CONFIDENTIAL"
        varchar(255) redirect_uris "URIs autorizadas"
        varchar(255) allowed_grant_types "authorization_code, refresh_token"
        varchar(255) scopes "openid profile microcreditos.sync microcreditos.admin"
        boolean activo
    }

    OAUTH_REFRESH_TOKEN {
        binary(16) id PK "UUID"
        varchar(80) client_id FK
        binary(16) trabajador_id FK
        varchar(64) token_hash UK "SHA-256 del Refresh Token rotativo"
        varchar(100) device_id "Identificador del dispositivo Android"
        datetime expira_en
        boolean revocado
        datetime creado_en
    }

    DEPARTAMENTO {
        int id PK
        varchar(60) nombre "22 Departamentos de Guatemala"
    }

    MUNICIPIO {
        int id PK
        int departamento_id FK
        varchar(80) nombre
    }

    SOCIEDAD_COMUNITARIA {
        binary(16) id PK "UUID"
        binary(16) trabajador_id FK "Agente que registra"
        int municipio_id FK
        varchar(150) nombre_sociedad "Nombre de la Sociedad Comunitaria"
        varchar(150) comunidad "Aldea / Caserío / Paraje"
        date fecha_visita
        time hora_visita
        enum estado_sync "BORRADOR, SINCRONIZADO"
        datetime creado_en
    }

    SOCIA {
        binary(16) id PK "UUID"
        binary(16) sociedad_comunitaria_id FK
        varchar(150) nombre_completo
        varbinary(256) dpi_cifrado "DPI Cifrado AES-256-GCM"
        varchar(64) dpi_hash "HMAC-SHA256 para indexacion y busqueda"
        int edad
        text direccion
        varchar(20) telefono
        enum modalidad_inversion "INICIO, AMPLIACION"
        enum tipo_inversion "CONSTRUCCION, ANIMAL, CULTIVO"
        datetime creado_en
    }

    NEGOCIO {
        binary(16) id PK "UUID"
        binary(16) socia_id FK
        varchar(150) nombre_negocio
        varchar(100) frecuencia_venta "Semanal, Quincenal, Mensual, etc."
        decimal ingreso_por_venta "Q monto estimado"
        boolean tiene_negocio_existente
        text que_hara_dinero "Destino de los fondos"
        text cuanto_tiene_antes "Patrimonio actual reportado"
        decimal monto_destinado "Q solicitado para este negocio"
        text observaciones
        decimal total_inversion_a "Suma Maquinaria / Galeras"
        decimal total_insumos_b "Suma Animales / Semillas / Comida"
        decimal total_otros_c "Suma Flete / Transporte / Mano Obra"
        decimal total_costos "A + B + C"
    }

    PRESUPUESTO_GASTO {
        binary(16) id PK "UUID"
        binary(16) negocio_id FK
        enum tipo_categoria "INVERSION_A, INSUMO_B, OTRO_C"
        varchar(200) item_descripcion
        decimal costo "Q"
    }

    AMPLIACION_DETALLE {
        binary(16) id PK "UUID"
        binary(16) negocio_id FK
        varchar(100) producto_rubro "Animal o Cultivo"
        decimal cantidad_actual
        decimal cantidad_despues
        binary(16) foto_evidencia_id FK "Foto obligatoria por fila"
    }

    CONSTRUCCION_DETALLE {
        binary(16) id PK "UUID"
        binary(16) negocio_id FK
        text descripcion "Dimensiones y características"
        text ubicacion "Lugar donde se edificará"
        varchar(100) capacidad_animales "Capacidad proyectada"
    }

    EVALUACION_FINAL {
        binary(16) id PK "UUID"
        binary(16) socia_id FK UK
        boolean gana_dinero "Margen de ganancia positivo"
        boolean residente_comunidad
        boolean pago_anterior "Crédito previo al día"
        boolean asistio_reuniones "Asistió >= 9 reuniones"
        binary(16) foto_aceptacion_id FK "Foto de términos firmados"
        enum dictamen_preliminar "VIABLE, RECHAZADO, REVISION"
        datetime evaluado_en
    }

    FOTO_EVIDENCIA {
        binary(16) id PK "UUID"
        binary(16) entidad_id "negocio_id o socia_id"
        enum tipo_foto "NEGOCIO, ANIMAL, CULTIVO, GALERA, ACEPTACION_TERMINOS"
        varchar(255) ruta_almacenamiento "Ruta MinIO"
        varchar(64) hash_sha256 "Suma de verificación"
        datetime fecha_captura
    }

    AUDITORIA_SYNC {
        binary(16) id PK
        binary(16) trabajador_id FK
        varchar(100) device_id
        varchar(50) version_app
        int registros_recibidos
        datetime fecha_sync
        varchar(45) ip_origen
    }
```

---

## 2. Diccionario de Datos y Reglas de Cifrado

| Campo | Tipo MySQL | Descripción y Regla de Seguridad |
|---|---|---|
| `TRABAJADOR.password_hash` | `VARCHAR(255)` | Hash generado con **Argon2id** (m=65536, t=3, p=4). |
| `TRABAJADOR.pin_hash` | `VARCHAR(255)` | Hash de PIN (6 dígitos) para autenticación local en Android Keystore sin red. |
| `SOCIA.dpi_cifrado` | `VARBINARY(256)` | DPI encriptado con **AES-256-GCM** en capa de aplicación antes de persistir. |
| `SOCIA.dpi_hash` | `VARCHAR(64)` | `HMAC-SHA256(dpi, secret_pepper)` para validación de duplicados sin exponer el DPI en claro. |
| `FOTO_EVIDENCIA.hash_sha256`| `VARCHAR(64)` | Checksum de integridad para asegurar que la imagen tomada en campo no fue alterada en tránsito. |
