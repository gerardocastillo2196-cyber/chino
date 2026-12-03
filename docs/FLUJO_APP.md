# Flujo Operativo y Gamificado de la Aplicación Android

> **Entorno:** Interior de Guatemala (Offline-First, sincronización diferida).  
> **Metodología:** Anexo 5D2 y Manual MUSDM de Microcréditos a Cooperativas de Mujeres.  
> **Seguridad:** OAuth 2.0 PKCE en línea + Vault local con PIN offline.

---

## 1. Diagrama de Flujo de la Aplicación

```mermaid
flowchart TD
    %% Inicio y Autenticación
    Start([Abrir Aplicación Android]) --> CheckNet{¿Hay conexión a Internet?}
    
    CheckNet -- Sí (Inicio de Jornada) --> OAuthLogin[Login OAuth 2.0 PKCE con Servidor Rust]
    OAuthLogin --> StoreTokens[Guardar Tokens en Android Keystore + Definir PIN Local]
    StoreTokens --> SyncCatalogos[Descarga/Actualiza Catálogos Deptos/Municipios/Temas]
    SyncCatalogos --> MainMenu[Menú Principal]

    CheckNet -- No (En Aldea / Sin Señal) --> PinLogin[Ingreso con PIN / Huella Digital]
    PinLogin --> LocalAuthCheck{¿PIN Válido?}
    LocalAuthCheck -- No --> PinLogin
    LocalAuthCheck -- Sí --> MainMenu

    %% Menú Principal
    MainMenu --> Opt1[Ver Sociedades Guardadas]
    MainMenu --> Opt2[Nueva Sociedad Comunitaria]
    MainMenu --> Opt3[Estado de Sincronización Outbox]

    %% Registro de Sociedad Comunitaria
    Opt2 --> ScreenSociedad[Pantalla: Ingreso Sociedad Comunitaria]
    ScreenSociedad --> SocFields[Fecha, Hora, Nombre Sociedad Comunitaria, Comunidad, Depto, Municipio]
    SocFields --> SaveSociedadDraft[Guardar Draft en SQLite Local]
    
    %% Datos de la Socia
    SaveSociedadDraft --> SociaSection[Sección: Información de la Socia]
    SociaSection --> SociaFields[Nombre Completo, DPI, Edad, Dirección, Teléfono]
    SociaFields --> SelectModality[Modalidad Inversión: Inicio / Ampliación]
    SelectModality --> SelectType[Tipo Inversión: Construcción / Animal / Cultivo]
    SelectType --> SaveSociaDraft[Crear Socia en SQLite]

    %% Gamificación - Paso 1: Negocio y Ciclo
    SaveSociaDraft --> GameStep1[Gamificación Paso 1: Negocio y Ciclo]
    GameStep1 --> Part1Form[PARTE 1: Giro del Negocio, Frecuencia de Venta, Ingreso por Venta Q]
    
    %% Gamificación - Paso 2: Presupuestos
    Part1Form --> GameStep2[Gamificación Paso 2: Presupuesto y Costos]
    GameStep2 --> PresupuestoA[A. Inversión en Maquinaria, Equipo o Galera]
    PresupuestoA --> PresupuestoB[B. Compra de Insumos, Animales o Mercadería]
    PresupuestoB --> PresupuestoC[C. Otros Gastos Flete, Transporte, Mano de Obra]
    PresupuestoC --> CalcTotales[Cálculo Automático: Total Costos = A + B + C]

    %% Bifurcación según Modalidad
    CalcTotales --> CheckAmpliacion{¿Modalidad = Ampliación?}
    
    CheckAmpliacion -- Sí (Animal / Cultivo) --> ScreenAmpliacion[Pantalla Part2-5: Negocio Existente]
    ScreenAmpliacion --> TableAmpliacion[Tabla Dinámica: Cantidad Actual vs Cantidad Post-Crédito]
    TableAmpliacion --> MandatoryPhoto[Captura de Foto Obligatoria por cada fila]
    MandatoryPhoto --> BusinessConfirm[Confirmación de Datos del Negocio]

    CheckAmpliacion -- Sí (Construcción) --> ScreenConstruccion[Pantalla Part2-6: Negocio Existente Construcción]
    ScreenConstruccion --> ConstFields[Tamaño obra, Capacidad de animales, Ubicación]
    ConstFields --> BusinessConfirm

    CheckAmpliacion -- No (Inicio) --> BusinessConfirm

    %% Confirmación del Negocio y Loop
    BusinessConfirm --> BizQuestions[¿Qué hará con el dinero?, ¿Cuánto tiene antes?, Monto destinado Q]
    BizQuestions --> BizDecide{¿Desea agregar otro negocio para esta Socia?}
    BizDecide -- Sí --> GameStep1
    BizDecide -- No --> SociaFinalization[Gamificación Paso 3: Cierre y Viabilidad]

    %% Cierre y Viabilidad
    SociaFinalization --> ChecklistViabilidad[Checklist Oficial: Gana Dinero, Residente, Crédito Previo, Asistencia a Reuniones]
    ChecklistViabilidad --> PhotoTerms[Foto Obligatoria: Documento de Aceptación de Términos]
    PhotoTerms --> FinancialSummary[Resumen Financiero y Semáforo de Viabilidad Preliminar]
    FinancialSummary --> SaveSociaComplete[Completar Registro de Socia en SQLite Local]

    %% Loop Socias
    SaveSociaComplete --> AnotherSocia{¿Desea registrar otra Socia en esta Sociedad Comunitaria?}
    AnotherSocia -- Sí --> SociaSection
    AnotherSocia -- No --> MarkSociedadReady[Marcar Sociedad Comunitaria como LISTA_PARA_SYNC]

    %% Sincronización en Segundo Plano
    MarkSociedadReady --> WorkManagerService[Android WorkManager: Escucha de Conectividad]
    WorkManagerService --> WaitNet{¿Detecta Internet?}
    WaitNet -- No --> KeepLocal[Persistir en SQLite Cifrado]
    WaitNet -- Sí --> CheckTokenExpired{¿Token JWT Expirado?}
    
    CheckTokenExpired -- Sí --> RefreshOAuth[Renovar Access Token con Refresh Token Rotativo]
    CheckTokenExpired -- No --> EncryptPayload[Empaquetar Lote JSON + Cifrado AES-256-GCM]
    RefreshOAuth --> EncryptPayload
    
    EncryptPayload --> SendBatch[POST /api/v1/sync/sociedades-comunitarias/batch al Servidor Rust]
    SendBatch --> UploadPhotos[POST /api/v1/sync/evidencias/upload a MinIO]
    UploadPhotos --> UpdateLocalStatus[Actualizar Estado Local a SINCRONIZADO]
    UpdateLocalStatus --> End([Fin del Ciclo])
```

---

## 2. Puntos Críticos del Flujo en Campo

1. **Autonomía Total Offline:**
   * La app permite completar expedientes completos de grupos y socias sin emitir ninguna llamada de red obligatoria en el flujo de captura.
   * Todos los cálculos matemáticos (Totales de rubros A, B, C y validación de márgenes) se ejecutan localmente en el dispositivo.
2. **Evidencias Gráficas Obligatorias:**
   * En caso de ampliación de animales o cultivos, la app exige una foto por cada registro antes de permitir confirmar la sección.
   * En la finalización, la foto del documento físico de aceptación de términos y condiciones es obligatoria.
   * Las fotos se comprimen localmente a formato WebP optimizado para no saturar el almacenamiento local ni fallar por timeouts durante la sincronización móvil.
3. **Sincronización Silenciosa y Resiliente (Store & Forward):**
   * El promotor no necesita esperar con la pantalla abierta a que "suban" los datos.
   * Android WorkManager despacha la carga en segundo plano apenas el dispositivo vuelve a tener señal 3G/4G o Wi-Fi en cabeceras municipales o centros de acopio.
