Necesito aplicar nuevos cambios al diseño existente de la aplicación móvil/tablet “Formulario Solicitud y Análisis Crédito Individual”.

Mantener el estilo visual actual, la navegación paso a paso, el diseño profesional, los componentes reutilizables y la estructura responsive para teléfono y tablet. Los cambios deben integrarse al flujo actual sin romper la lógica general del formulario.

Aplicar los siguientes ajustes:

1. CAMBIO GENERAL EN CAMPOS NUMÉRICOS

En todos los campos numéricos del sistema, eliminar las flechas de incremento y decremento.

Los campos numéricos deben mostrarse únicamente como campos de texto con entrada numérica directa.

Esto aplica a:
- Montos
- Costos
- Totales editables
- Cantidades
- Edad
- Teléfono
- DPI
- Cualquier otro campo numérico

Objetivo:
Permitir que el Técnico ingrese los montos o cantidades directamente, de forma más rápida y flexible, evitando errores por el uso de controles de incremento o decremento.

2. ACTUALIZACIÓN EN INFORMACIÓN DE LA SOCIA

En la pantalla “Información de la Socia”, actualizar la sección de inversión.

Actualmente existe un dropdown para seleccionar el tipo de inversión con opciones:
- Construcción
- Animal
- Cultivo

Agregar un nuevo dropdown a la izquierda de este campo con las opciones:
- Inicio
- Ampliación

La distribución debe quedar en una misma fila o bloque visual:

Campo izquierdo:
- Modalidad de inversión *
- Dropdown: Inicio / Ampliación

Campo derecho:
- Tipo de inversión *
- Dropdown: Construcción / Animal / Cultivo

Ambos campos deben ser obligatorios.

El diseño debe dejar claro que:
- “Inicio” significa que la socia está iniciando el negocio.
- “Ampliación” significa que la socia ya tiene un negocio existente y desea ampliarlo.

3. ELIMINAR PÁGINA DE PREGUNTA SOBRE NEGOCIO EXISTENTE

Eliminar la pantalla donde se pregunta si la socia ya tiene un negocio existente.

Justificación:
Esa pregunta ya queda resuelta desde la pantalla “Información de la Socia” mediante el dropdown “Modalidad de inversión” con las opciones:
- Inicio
- Ampliación

Nueva lógica:
- Si la modalidad seleccionada es “Inicio”, no se debe mostrar la sección de información del negocio existente.
- Si la modalidad seleccionada es “Ampliación”, sí se debe mostrar la sección correspondiente de negocio existente, según el tipo de inversión seleccionado.

4. INFORMACIÓN DEL NEGOCIO EXISTENTE PARA ANIMAL Y CULTIVO

Si en “Información de la Socia” se selecciona:

Modalidad de inversión:
- Ampliación

Y tipo de inversión:
- Animal
o
- Cultivo

Entonces debe mostrarse la pantalla actual:
`form/part2-5`

Aplicar las siguientes modificaciones a esa pantalla:

4.1 Título de la pantalla

Cambiar el título actual por:

“Información del negocio existente {tipo de inversión seleccionada}”

Ejemplos:
- Información del negocio existente Animal
- Información del negocio existente Cultivo

4.2 Tabla

En la tabla actual, cambiar el título de la primera columna por el tipo de inversión seleccionado.

Si el tipo de inversión es Animal, la primera columna debe llamarse:
- Animal

Si el tipo de inversión es Cultivo, la primera columna debe llamarse:
- Cultivo

Las demás columnas se mantienen:
- Cantidad actual
- Cantidad después de ampliación

4.3 Evidencia fotográfica

Quitar la sección separada llamada:
“Evidencia Fotográfica”

En su lugar, agregar un icono de cámara dentro de cada fila de la tabla.

El icono de cámara debe ubicarse a la izquierda del icono de borrar.

Cada registro de la tabla debe permitir tomar una foto asociada.

Reglas:
- Es obligatorio subir una foto por cada registro.
- El Técnico puede seguir agregando registros aunque aún no haya tomado la foto.
- La validación de fotos obligatorias debe hacerse al presionar “Confirmar Datos”.
- Si falta alguna foto, mostrar un mensaje indicando que todos los registros deben tener fotografía.
- Después de tomar la foto de un registro, cambiar el icono de cámara por un icono de check para indicar que la fotografía fue cargada correctamente.

4.4 Botón principal

Cambiar el texto del botón:

De:
“Continuar a Construcción”

A:
“Confirmar Datos”

4.5 Redirección

Al presionar “Confirmar Datos”, redireccionar a:

`form/business-confirmation`

Después continuar con el flujo normal.

5. INFORMACIÓN DEL NEGOCIO EXISTENTE PARA CONSTRUCCIÓN

Si en “Información de la Socia” se selecciona:

Modalidad de inversión:
- Ampliación

Y tipo de inversión:
- Construcción

Entonces debe mostrarse la pantalla actual:
`form/part2-6`

Aplicar las siguientes modificaciones:

5.1 Título de la pantalla

Cambiar el título actual por:

“Información del negocio existente {tipo de inversión seleccionada}”

En este caso debe mostrarse como:

“Información del negocio existente Construcción”

5.2 Pregunta de capacidad

Actualizar la pregunta actual a:

“¿Cuánto caberá después de la ampliación?”

5.3 Evidencia fotográfica de la ubicación

La sección “Evidencia Fotográfica de la ubicación” debe permitir tomar más de una foto.

Reglas:
- Solo debe permitir tomar foto desde la app.
- No debe permitir carga de imágenes desde archivos o galería.
- Es obligatorio subir al menos una foto.
- Máximo permitido: tres fotos.
- Mostrar miniaturas de las fotos tomadas.
- Permitir eliminar una foto tomada.
- Si no se ha tomado al menos una foto, no permitir continuar.

5.4 Flujo

Después de completar esta pantalla, continuar con el flujo normal hacia:

`form/business-confirmation`

6. ACTUALIZACIÓN EN CONFIRMACIÓN DE DATOS

En la pantalla:

`form/business-confirmation`

Aplicar los siguientes cambios:

6.1 Quitar campo

Eliminar completamente el campo:

“Monto destinado al negocio”

Este campo ya no debe aparecer en la pantalla ni en el resumen.

6.2 Campos obligatorios

Hacer obligatorios los siguientes campos:

- ¿Qué hará la socia con el dinero del crédito?
- Describir cuánto tiene antes del crédito

El campo:
- Observaciones

Debe mantenerse opcional.

6.3 Condición del campo “Describir cuánto tiene antes del crédito”

El campo “Describir cuánto tiene antes del crédito” debe estar disponible únicamente cuando la modalidad de inversión seleccionada sea:

- Ampliación

Si la modalidad seleccionada es:
- Inicio

Entonces este campo no debe mostrarse o debe permanecer deshabilitado.

6.4 Botón principal

Cambiar el texto del botón:

De:
“Confirmar datos del negocio”

A:
“Finalizar Negocio”

Al presionar “Finalizar Negocio”, se debe guardar la información del negocio y continuar con la pantalla donde el Técnico decide si desea:
- Agregar otro negocio a esta socia
- Finalizar datos de la socia
- Volver al resumen

7. ACTUALIZACIÓN EN FINALIZACIÓN DE DATOS DE LA SOCIA

En la pantalla:

`form/socia-finalization`

Actualizar la sección:

“Documento de aceptación de términos y condiciones”

Reglas:
- Solo debe permitir tomar foto desde la app.
- No debe permitir cargar archivos.
- No debe permitir adjuntar imágenes desde galería.
- Debe mostrar una vista previa de la foto tomada.
- Debe permitir reemplazar la foto.
- Debe permitir eliminar la foto.
- La fotografía del documento debe ser obligatoria para guardar la información final de la socia.

8. ACTUALIZACIÓN DEL FLUJO CONDICIONAL

El flujo debe quedar de esta forma:

1. Información de la Socia
   - Selecciona Modalidad de inversión: Inicio o Ampliación
   - Selecciona Tipo de inversión: Construcción, Animal o Cultivo

2. Si Modalidad = Inicio:
   - Saltar cualquier pantalla de negocio existente
   - Continuar directamente con el flujo normal hacia Confirmación de Datos

3. Si Modalidad = Ampliación y Tipo de inversión = Animal:
   - Mostrar `form/part2-5`
   - Título: “Información del negocio existente Animal”
   - Tabla con primera columna “Animal”
   - Foto obligatoria por cada registro
   - Botón “Confirmar Datos”
   - Redirigir a `form/business-confirmation`

4. Si Modalidad = Ampliación y Tipo de inversión = Cultivo:
   - Mostrar `form/part2-5`
   - Título: “Información del negocio existente Cultivo”
   - Tabla con primera columna “Cultivo”
   - Foto obligatoria por cada registro
   - Botón “Confirmar Datos”
   - Redirigir a `form/business-confirmation`

5. Si Modalidad = Ampliación y Tipo de inversión = Construcción:
   - Mostrar `form/part2-6`
   - Título: “Información del negocio existente Construcción”
   - Pregunta: “¿Cuánto caberá después de la ampliación?”
   - Evidencia fotográfica obligatoria de la ubicación
   - Mínimo una foto
   - Máximo tres fotos
   - Solo tomar foto desde la app
   - Continuar a `form/business-confirmation`

6. En `form/business-confirmation`:
   - Quitar “Monto destinado al negocio”
   - Hacer obligatorios los campos principales
   - Observaciones queda opcional
   - Botón principal: “Finalizar Negocio”

7. En `form/socia-finalization`:
   - Documento de aceptación solo permite tomar foto
   - No permite carga de archivos
   - La foto es obligatoria

9. CONSIDERACIONES DE DISEÑO Y UX

Mantener consistencia visual en todas las pantallas.

Los nuevos dropdowns deben verse claramente como campos obligatorios.

Los iconos de cámara y check dentro de las filas deben ser fáciles de identificar y tocar.

El icono de cámara debe indicar que la foto está pendiente.

El icono de check debe indicar que la foto fue tomada correctamente.

Los mensajes de validación deben ser claros y formales.

Ejemplos de mensajes:
- “Debe tomar una fotografía para cada registro antes de confirmar.”
- “Debe tomar al menos una fotografía de la ubicación.”
- “El documento de aceptación de términos y condiciones es obligatorio.”
- “Este campo es obligatorio.”

No utilizar controles numéricos con flechas en ningún campo.

Todos los campos numéricos deben ser campos de entrada directa.

10. ENTREGABLES ESPERADOS

Actualizar las pantallas existentes:
- Información de la Socia
- `form/part2-5`
- `form/part2-6`
- `form/business-confirmation`
- `form/socia-finalization`

Eliminar o retirar del flujo:
- Pantalla de pregunta sobre negocio existente

Actualizar:
- Flujo navegable
- Variante móvil
- Variante tablet
- Componentes reutilizables
- Validaciones visuales
- Estados de iconos de cámara/check
- Estados de campos obligatorios
- Estados de error
- Resumen final, eliminando el campo “Monto destinado al negocio”