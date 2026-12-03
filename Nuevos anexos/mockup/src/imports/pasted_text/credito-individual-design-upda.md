Necesito actualizar el diseño existente de la aplicación móvil/tablet “Formulario Solicitud y Análisis Crédito Individual”.

Mantener el mismo estilo visual, estructura responsive, componentes reutilizables, navegación paso a paso, lenguaje formal y diseño profesional ya definido. Los cambios deben integrarse al flujo actual sin romper la lógica del formulario.

Aplicar los siguientes cambios:

1. ACTUALIZAR PANTALLA DE INGRESO DE NUEVO GRUPO

En la pantalla “Ingresar nuevo grupo”, además de los campos actuales:
- Fecha actual
- Hora actual
- Nombre de Banco Comunal
- Comunidad

Agregar dos campos nuevos:

- Departamento
  Tipo de campo: dropdown.
  Debe incluir los 22 departamentos de Guatemala:
  Alta Verapaz, Baja Verapaz, Chimaltenango, Chiquimula, El Progreso, Escuintla, Guatemala, Huehuetenango, Izabal, Jalapa, Jutiapa, Petén, Quetzaltenango, Quiché, Retalhuleu, Sacatepéquez, San Marcos, Santa Rosa, Sololá, Suchitepéquez, Totonicapán y Zacapa.

- Municipio
  Tipo de campo: dropdown dependiente.
  Debe permanecer deshabilitado hasta que se seleccione un Departamento.
  Al seleccionar un Departamento, debe mostrar los municipios correspondientes a ese departamento.
  En el diseño, representar claramente que el campo Municipio depende del Departamento seleccionado.

Orden recomendado de los campos:
- Fecha actual
- Hora actual
- Nombre de Banco Comunal
- Comunidad
- Departamento
- Municipio

Mantener botones:
- Continuar
- Cancelar

2. AGREGAR NUEVA SECCIÓN: INFORMACIÓN DE LA SOCIA

Antes de iniciar la “PARTE 1: Negocio para que solicita y ciclo del negocio”, agregar una nueva pantalla o conjunto de pantallas titulada:

“Información de la Socia”

Esta sección debe capturar los datos personales de la socia entrevistada. El formulario es por socia, por lo tanto, esta información debe ser obligatoria antes de iniciar la captura del negocio.

Campos del formulario:

- Nombre completo *
  Campo obligatorio.

- DPI *
  Campo obligatorio.
  Debe mostrarse como campo numérico o con formato para DPI.

- Tipo de inversión *
  Campo obligatorio.
  Tipo de campo: dropdown.
  Opciones:
  - Construcción
  - Animal
  - Cultivo

- Edad
  Campo opcional.

- Dirección
  Campo opcional.

- Teléfono
  Campo opcional.

Aclaración visual:
Solo los campos “Nombre completo” y “DPI” deben marcarse claramente como obligatorios principales. El campo “Tipo de inversión” también debe aparecer como obligatorio para clasificar la solicitud.

Agregar botones:
- Continuar
- Regresar
- Cancelar

Después de completar esta sección, el flujo debe continuar hacia:
“PARTE 1: Negocio para que solicita y ciclo del negocio”.

3. CAMBIO EN EL BOTÓN “AGREGAR MÁS NEGOCIOS”

Modificar el flujo actual.

El botón “Agregar otro negocio” ya no debe aparecer dentro de la Parte 1 ni antes de completar la información completa de la socia.

Nuevo comportamiento:
Después de la pantalla de confirmación de datos de un negocio, mostrar las opciones:

- Agregar otro negocio a esta socia
- Finalizar datos de la socia
- Volver al resumen

Objetivo UX:
Este cambio mantiene el orden lógico de la toma de datos y evita que el Técnico se confunda agregando más negocios antes de haber completado correctamente toda la información de la Socia.

4. ACTUALIZAR “VER GRUPOS EXISTENTES”

En la pantalla “Ver grupos existentes”, mantener la lista de grupos con:
- Nombre del Banco Comunal
- Comunidad
- Departamento
- Municipio
- Fecha de creación
- Cantidad de socias registradas
- Estado del formulario

Al seleccionar un grupo, ya no debe ir directamente al detalle general únicamente. Debe abrir una pantalla titulada:

“Detalle del Grupo”

Esta pantalla debe mostrar:
- Datos generales del grupo
- Banco Comunal
- Comunidad
- Departamento
- Municipio
- Fecha de creación
- Cantidad de socias registradas

Debajo debe mostrarse una lista de socias registradas.

Cada tarjeta de socia debe mostrar:
- Nombre completo
- DPI
- Tipo de inversión
- Cantidad de negocios registrados
- Estado de captura

Al seleccionar una socia, abrir una pantalla titulada:

“Detalle de la Socia”

Esta pantalla debe mostrar:
- Información personal de la socia
- Nombre completo
- DPI
- Tipo de inversión
- Edad
- Dirección
- Teléfono

También debe mostrar los negocios asociados a esa socia:
- Nombre del negocio
- Ciclo de venta
- Ingreso por venta
- Presupuesto total
- Estado del negocio

Cada negocio debe poder abrirse para ver su detalle completo.

Agregar acciones:
- Editar información de la socia
- Ver negocio
- Agregar negocio a esta socia
- Volver al grupo

5. NUEVA SECCIÓN: CONFIRMACIÓN DE DATOS

Después de completar la información del negocio y el presupuesto, agregar una pantalla titulada:

“Confirmación de Datos”

En esta sección el Técnico debe responder preguntas adicionales antes de confirmar la información del negocio.

Campos:

- ¿Qué hará la socia con el dinero del crédito?
  Campo de texto largo.

- Describir cuánto tiene antes del crédito
  Campo de texto largo.
  Este campo solo debe habilitarse si se indicó que la socia ya tiene un negocio existente.
  Si no tiene negocio existente, debe aparecer deshabilitado o no mostrarse.

- Monto destinado al negocio
  Campo monetario.
  Prefijo: Q

- Observaciones
  Campo de texto largo.

Agregar botones:
- Confirmar datos del negocio
- Regresar
- Cancelar

Después de confirmar, mostrar una pantalla de confirmación con el mensaje:

“La información del negocio fue confirmada correctamente.”

En esa pantalla deben aparecer las opciones:
- Agregar otro negocio a esta socia
- Finalizar datos de la socia
- Volver al resumen de la socia

6. NUEVA SECCIÓN: FINALIZACIÓN DE DATOS DE LA SOCIA

Esta sección se muestra cuando el Técnico ya no agregará más negocios para la socia.

Crear una pantalla titulada:

“Finalización de Datos de la Socia”

En la parte superior debe mostrarse un resumen destacado con la totalidad del presupuesto calculado en la Parte 2.

Mostrar:
- Total de inversión
- Total de compra de insumos
- Total de otros gastos
- Total general del presupuesto

Debajo del resumen, mostrar las preguntas de seguimiento:

- Según la tabla de análisis de ganancia en efectivo, la socia va a ganar dinero con el negocio para el cual solicita el crédito?
  Tipo de respuesta: Sí / No

- ¿Es residente de la comunidad?
  Tipo de respuesta: Sí / No

- ¿Ha pagado el crédito anterior?
  Tipo de respuesta: Sí / No

- ¿Ha participado en por lo menos 9 de las reuniones mensuales del banco?
  Tipo de respuesta: Sí / No

Usar controles claros tipo radio button, selector segmentado o tarjetas Sí / No.

Después de las preguntas, agregar una sección para solicitar una imagen del documento donde la socia acepta los términos y condiciones del crédito.

Sección:
“Documento de aceptación de términos y condiciones”

Debe incluir:
- Botón: Tomar foto del documento
- Botón: Adjuntar imagen
- Vista previa de la imagen cargada
- Opción para eliminar o reemplazar imagen

Agregar botones finales:
- Guardar información de la socia
- Regresar
- Cancelar

7. ACTUALIZAR RESUMEN FINAL

El resumen final de la socia debe incluir:
- Datos del grupo
- Información personal de la socia
- Tipo de inversión
- Negocios registrados
- Presupuesto por negocio
- Total acumulado de presupuesto
- Respuestas de confirmación de datos
- Respuestas de finalización
- Imagen del documento de aceptación
- Fotografías adjuntas del negocio, si existen

Cada sección debe tener botón:
- Editar

Al confirmar toda la información, mostrar mensaje:

“La información de la socia fue guardada correctamente en la base de datos de la Fundación.”

Botones finales:
- Agregar otra socia al grupo
- Ver grupo actual
- Volver al menú principal

8. ACTUALIZAR FLUJO GENERAL

El flujo completo debe quedar así:

1. Menú principal
2. Ingresar nuevo grupo
3. Información de la socia
4. Instrucciones Parte 1
5. Formulario Parte 1
6. Instrucciones Parte 2
7. Presupuesto de inversión
8. Presupuesto de insumos
9. Otros gastos
10. Totales
11. Información opcional de negocio existente
12. Confirmación de datos del negocio
13. Pantalla de decisión:
    - Agregar otro negocio a esta socia
    - Finalizar datos de la socia
14. Finalización de datos de la socia
15. Resumen final de la socia
16. Confirmación de guardado
17. Opciones finales:
    - Agregar otra socia
    - Ver grupo actual
    - Volver al menú principal

9. CONSIDERACIONES DE DISEÑO

Mantener diseño móvil y tablet.
Usar navegación clara por pasos.
Mostrar barra de progreso o indicador de sección.
Los campos obligatorios deben estar marcados con asterisco.
Las preguntas Sí / No deben ser fáciles de tocar.
Los dropdowns deben verse como componentes interactivos.
Los campos monetarios deben usar prefijo “Q”.
Las fotos y documentos adjuntos deben mostrarse con miniaturas.
La estructura debe dejar claro que:
- Un grupo tiene muchas socias.
- Una socia puede tener uno o varios negocios.
- Cada negocio tiene su propio presupuesto.
- La finalización se realiza cuando ya no se agregarán más negocios a la socia.

Entregar:
- Pantallas actualizadas en alta fidelidad.
- Flujo navegable actualizado.
- Variante móvil.
- Variante tablet.
- Componentes reutilizables para dropdown, campo obligatorio, tabla editable, carga de fotos, preguntas Sí / No, tarjeta de socia, tarjeta de negocio y resumen final.