# Plan de Sprints y Fases para el MVP

> **Alcance del MVP:**  
> 1. **APK Android:** Login OAuth 2.0 / PIN Offline, flujo de Sociedad Comunitaria, Socias, Negocios, Presupuesto A/B/C, fotos y sincronización automática.  
> 2. **Servidor Dockerizado:** Backend en Rust (Axum, SQLx, MySQL 8, MinIO) + Panel Web de Administración (Visor de solicitudes, gestión de sociedades y usuarios).

---

## Cronograma por Fases (Sprints de 2 semanas)

| Fase / Sprint | Enfoque Principal | Entregable Clave |
|---|---|---|
| **Sprint 1** | Infraestructura Docker, MySQL y Núcleo Rust | Contenedores levantados, DDL MySQL, endpoints OAuth 2.0 PKCE y Auth JWT. |
| **Sprint 2** | Endpoints de Sincronización REST Cifrados y MinIO | Rust API con recepción de payloads cifrados AES-256-GCM y almacenamiento de fotos. |
| **Sprint 3** | App Móvil: Persistencia SQLite y Flujo de Formulario | APK con login offline (PIN), formulario dinámico (Sociedad, Socia, Negocios A/B/C) y fotos. |
| **Sprint 4** | App Móvil: Motor de Sincronización y WorkManager | APK sincronizando en segundo plano contra el backend Docker al detectar conexión. |
| **Sprint 5** | Panel Web Admin (Dockerizado) y Dashboard | Frontend administrativo para revisar expedientes, fotos, dictámenes y catálogos. |
| **Sprint 6** | Pruebas Integradas de Campo (E2E) y Release MVP | Validación offline extrema, hardening de seguridad y despliegue inicial en Docker. |

---

## Detalle de Fases y Tareas

### Fase 1: Base de Datos, Docker y Auth OAuth 2.0 (Sprint 1) - COMPLETADO ✅
- [x] **Docker Compose:** Orquestar `mysql:8.0`, `adminer` y `backend-rust`. (Verificado en ejecución)
- [x] **Base de Datos MySQL:**
  - [x] Ejecutar migraciones DDL (`TRABAJADOR`, `OAUTH_CLIENT`, `OAUTH_REFRESH_TOKEN`, `DEPARTAMENTO`, `MUNICIPIO`, `SOCIEDAD_COMUNITARIA`, `SOCIA`, `NEGOCIO`, `PRESUPUESTO_GASTO`, `AMPLIACION_DETALLE`, `CONSTRUCCION_DETALLE`, `EVALUACION_FINAL`, `FOTO_EVIDENCIA`, `AUDITORIA_SYNC`).
  - [x] Cargar catálogo inicial de los 22 departamentos y municipios de Guatemala.
- [x] **Backend Rust - Módulo Auth:**
  - [x] Implementar endpoint OAuth 2.0 (`/oauth/v2/token` con emisión de Access Token JWT y Refresh Token rotativo).
  - [x] Endpoint de verificación de salud (`/health` con ping activo a MySQL).
  - [x] Endpoint de catálogos geográficos (`/api/v1/config/catalogs`).

### Fase 2: Motor de Cifrado y Endpoints REST de Sincronización (Sprint 2) - COMPLETADO ✅
- [x] **Módulo Criptográfico en Rust:**
  - [x] Cifrado y descifrado simétrico autenticado `AES-256-GCM` en `src/crypto.rs`.
  - [x] Cifrado en reposo del campo DPI de las socias.
  - [x] Generación de hash ciego `HMAC-SHA256` para indexación de DPI sin revelar el valor en claro.
  - [x] Cálculo y verificación de integridad SHA-256 para archivos binarios de imágenes.
- [x] **Endpoints de Ingesta y Sincronización:**
  - [x] `POST /api/v1/sync/batch`: Transaccional, guarda la Sociedad Comunitaria, Socias, Negocios, Presupuestos (A, B, C), Ampliaciones y Evaluación Final.
  - [x] `POST /api/v1/sync/batch/encrypted`: Recepción y descifrado transparente de payloads cifrados con AES-256-GCM y nonce.
  - [x] `POST /api/v1/sync/evidencias/upload`: Carga multipart de fotografías de evidencias y contratos firmados con cálculo automático de hash SHA-256.
  - [x] Registro automático de trazabilidad en la tabla `AUDITORIA_SYNC` (dispositivo, registros recibidos y marca de tiempo).

### Fase 3: App Android - Base Offline y Captura Gamificada (Sprint 3) - COMPLETADO ✅
- [x] **Capa de Persistencia Local y Outbox:**
  - [x] Implementación en `FormContext.tsx` del esquema local para `SociedadComunitariaData`, `SociaData`, `NegocioData`, `Gasto`, `Ampliacion`.
  - [x] Gestión de estados del Outbox (`DRAFT`, `READY_TO_SYNC`, `SYNCED`, `ERROR`) y persistencia en almacenamiento local seguro.
- [x] **Autenticación Híbrida y Seguridad en Campo:**
  - [x] Módulo `AuthContext.tsx` con soporte para login en línea OAuth 2.0 PKCE contra el servidor en Rust.
  - [x] Configuración y desbloqueo local por **PIN numérico offline** para continuar registrando en aldeas sin internet.
- [x] **Servicio de Sincronización de Campo:**
  - [x] Motor `SyncEngine.ts` que transforma el modelo de la app al payload transaccional del backend y despacha la sincronización a `http://localhost:8082/api/v1/sync/batch`.
- [x] **Actualización de Vistas e Interfaz:**
  - [x] Actualización completa de la pantalla de inicio (`Home.tsx`) con visor de estado de agente, indicador de conectividad, sincronización manual/automática y acceso directo a nueva Sociedad Comunitaria.
  - [x] Actualización de etiquetas a **Sociedad Comunitaria** en los formularios.

### Fase 4: App Móvil - Sincronización Automática en Segundo Plano (Sprint 4) - COMPLETADO ✅
- [x] **Servicio de Sincronización (Background Sync Listener):**
  - [x] Módulo `BackgroundSync.ts` que escucha el evento `online` del navegador/WebView y realiza comprobaciones periódicas.
  - [x] Renovación automática de lotes pendientes `READY_TO_SYNC` y `DRAFT` al detectar señal de red.
  - [x] Notificación reactiva al estado del `FormContext` marcando las entidades como `SYNCED`.

### Fase 5: Panel de Administración Web Dockerizado (Sprint 5) - COMPLETADO ✅
- [x] **Endpoints Administrativos en Rust:**
  - [x] `GET /api/v1/admin/dashboard`: Métricas globales (sociedades, socias, créditos, dictámenes).
  - [x] `GET /api/v1/admin/sociedades`: Listado de sociedades comunitarias recibidas con conteo de socias y estado de sincronización.
  - [x] `GET /api/v1/admin/socias/:id`: Expediente digital completo (datos personales, desglose A/B/C de presupuestos y dictamen de viabilidad).
- [x] **Panel Web Administrativo (Dockerizado):**
  - [x] Frontend responsivo en `admin-web/index.html` con Tailwind CSS y FontAwesome.
  - [x] Contenedor `microcreditos_admin_panel` servido con Nginx en el puerto `http://localhost:3000`.
  - [x] Visualizador interactivo de expedientes y planes de negocio Anexo 5D2.

### Fase 6: Pruebas Integrales de Campo y Despliegue de MVP (Sprint 6)
- [ ] **Pruebas de Estrés Offline:** Simulación de modo avión durante 5 días con acumulación de 10 sociedades y 50 socias, verificando la estabilidad del sync.
- [ ] **Auditoría de Seguridad:** Verificación de cifrado en reposo en MySQL y en tránsito en endpoints REST.
- [ ] **Generación de Entregables:**
  - `docker-compose up -d` listo para desplegar en cualquier VPS / servidor local.
  - Generación del APK firmado para instalación en tablets y teléfonos de las promotoras.
