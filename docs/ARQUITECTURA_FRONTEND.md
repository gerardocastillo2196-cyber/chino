# Reorganización y Arquitectura del Frontend

Este documento detalla la estructura refinada para el código frontend del proyecto, organizando la navegación, páginas, componentes y contextos del prototipo actual para su escalabilidad hacia la versión móvil (APK) y el panel web administrativo.

---

## 1. Estructura de Carpetas Recomendada para `src/app`

Actualmente en `Nuevos anexos/mockup/src/app` los archivos se encontraban planos en la carpeta `pages/` mezclando flujos de sociedad, negocio, socia y utilidades. La siguiente estructura modular organiza las vistas por dominio de negocio:

```
src/
├── app/
│   ├── routes.tsx                   # Enrutador centralizado
│   ├── App.tsx                      # Proveedores de contexto y Layout base
│   │
│   ├── context/                     # Estado global y offline
│   │   ├── FormContext.tsx          # Estado del formulario activo y draft
│   │   └── AuthContext.tsx          # Gestión de sesión OAuth 2.0 y PIN
│   │
│   ├── types/                       # Definiciones de TypeScript
│   │   ├── models.ts                # Interfaces de SociedadComunitaria, Socia, Negocio
│   │   └── form.ts                  # Tipos de estado de formulario y presupuestos
│   │
│   ├── pages/                       # Vistas agrupadas por dominio funcional
│   │   ├── auth/                    # Vistas de autenticación
│   │   │   ├── Login.tsx            # Login inicial OAuth 2.0
│   │   │   └── PinLock.tsx          # Desbloqueo rápido offline con PIN
│   │   │
│   │   ├── home/                    # Menú principal y navegación
│   │   │   └── Home.tsx             # Inicio (Nueva Sociedad, Listado, Sincronización)
│   │   │
│   │   ├── sociedad/                # Gestión de Sociedad Comunitaria
│   │   │   ├── NewSociedad.tsx      # Formulario de Sociedad (ex-NewGroup)
│   │   │   ├── SociedadesList.tsx   # Listado local de sociedades (ex-GroupsList)
│   │   │   └── SociedadDetail.tsx   # Detalle de sociedad y socias (ex-GroupDetail)
│   │   │
│   │   ├── socia/                   # Registro e información personal de la Socia
│   │   │   ├── SociaInfo.tsx        # Datos generales, DPI, modalidad y tipo de inversión
│   │   │   ├── SociaDetail.tsx      # Consulta del expediente de la socia
│   │   │   ├── SociaDecision.tsx    # Pregunta si agrega otro negocio o finaliza
│   │   │   ├── SociaFinalization.tsx# Checklist de viabilidad (pago previo, asistencia, foto firma)
│   │   │   ├── Summary.tsx          # Resumen integral de la socia antes de guardar
│   │   │   └── Confirmation.tsx     # Pantalla de confirmación de registro
│   │   │
│   │   └── negocio/                 # Módulo de Negocios y Presupuestos (Gamificado)
│   │       ├── Part1Intro.tsx       # Instrucciones Parte 1: Negocio y Ciclo
│   │       ├── Part1Form.tsx        # Captura de giro, frecuencia y ventas estimadas
│   │       ├── Part2Intro.tsx       # Instrucciones Parte 2: Presupuesto
│   │       ├── Part21.tsx           # Presupuesto A: Inversión maquinaria/galeras
│   │       ├── Part22.tsx           # Presupuesto B: Insumos/animales/mercadería
│   │       ├── Part23.tsx           # Presupuesto C: Otros gastos de producción
│   │       ├── Part24.tsx           # Resumen de totales de costos A + B + C
│   │       ├── Part25.tsx           # Negocio existente: Animal / Cultivo con fotos por fila
│   │       ├── Part26.tsx           # Negocio existente: Construcción / Galeras
│   │       └── BusinessConfirmation.tsx # Preguntas finales del negocio (destino de fondos)
│   │
│   └── components/                  # Componentes de UI reutilizables
│       ├── Layout.tsx               # Shell de la app con header institucional
│       ├── GamificationBar.tsx      # Barra de avance por pasos / logros
│       ├── SociaCard.tsx            # Tarjeta de resumen de socia
│       ├── BusinessCard.tsx         # Tarjeta de resumen de negocio
│       ├── PhotoUpload.tsx          # Capturador y visor de fotos optimizadas
│       ├── InstructionScreen.tsx    # Pantallas de instrucciones previas a cada sección
│       ├── YesNoQuestion.tsx        # Botones táctiles grandes Sí / No
│       └── ui/                      # Componentes base (Botones, Inputs sin flechas, Tablas)
```

---

## 2. Actualización de Terminología en el Mockup

Para alinear el código con la directriz institucional, se sustituyen las siguientes referencias en el frontend:

| Término Anterior | Nuevo Término Oficial | Ubicación en Código |
|---|---|---|
| `bancoComunal` | `sociedadComunitaria` / `nombreSociedad` | `FormContext.tsx`, `NewGroup.tsx`, `GroupDetail.tsx` |
| `Banco Comunal` (UI Label) | `Sociedad Comunitaria` | Labels y Placeholders en formularios |
| `currentGroup` | `currentSociedad` | `FormContext.tsx` |
| `gruposGuardados` | `sociedadesGuardadas` | `FormContext.tsx` |
| `NewGroup.tsx` | `NewSociedad.tsx` | Nombre de vista y ruta `/new-sociedad` |

---

## 3. Estrategia de Adaptación Móvil (APK) y Web (Docker)

1. **Reutilización de Componentes:**  
   Los componentes de formulario (`EditableTable`, `PhotoUpload`, `YesNoQuestion`, inputs numéricos sin flechas) están preparados para comportarse responsive tanto en tablets Android como en la pantalla de escritorio del panel administrativo.
2. **Abstracción del Storage:**  
   Se desacopla la persistencia: en el prototipo web se usa `localStorage` / memoria, mientras que en la APK se conectará a **SQLite** (Room o WatermelonDB), y en el panel web administrativo de Docker se conectará mediante cliente REST Axios / TanStack Query a los endpoints de Rust.
