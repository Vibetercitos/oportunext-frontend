# panel-admin Specification

## Purpose
Darle al administrador una vista única para gestionar organizaciones, convocatorias y usuarios, y revisar denuncias — gestión posterior sobre lo que ya existe, nunca aprobación previa a publicar.

## Requirements

### Requirement: Alta de organización y gestor
El sistema SHALL mostrar un formulario para que el administrador dé de alta una organización piloto junto con la cuenta de su gestor, con el nombre de la organización y los nombres, apellidos y correo del gestor, y SHALL impedir el envío si falta alguno de esos datos.

#### Scenario: Alta exitosa
- **WHEN** el administrador completa el nombre de la organización y los nombres, apellidos y correo del gestor, y el backend confirma el alta
- **THEN** la aplicación confirma la creación y el gestor queda con el flujo de set password pendiente

#### Scenario: Faltan los nombres del gestor
- **WHEN** el administrador intenta crear la organización sin los nombres o los apellidos del gestor
- **THEN** la aplicación no envía el formulario

### Requirement: Gestión de organizaciones
El sistema SHALL mostrar una lista paginada de organizaciones con su estado y gestores, SHALL permitir seleccionar una para ver su detalle y SHALL permitir dar de alta, activar o desactivar una organización. Los datos visibles SHALL proceder de la API.

#### Scenario: Desactivar una organización
- **WHEN** el administrador desactiva una organización
- **THEN** la aplicación la muestra como desactivada y lo confirma

#### Scenario: Cambiar de página de organizaciones
- **WHEN** el administrador avanza o retrocede en el listado
- **THEN** la aplicación solicita esa página a la API y muestra el total real

### Requirement: Gestión de convocatorias
El sistema SHALL mostrar una tabla paginada de convocatorias con distribución de encabezado, vistas, filtros, barra de selección, columnas, estados y acciones acorde con la referencia visual. SHALL permitir buscar y ordenar la página mostrada, filtrar por estado en la API, exportar filas visibles o seleccionadas, dar de baja convocatorias publicadas y abrir el detalle administrativo desde el título o la acción de vista.

#### Scenario: Baja directa
- **WHEN** el administrador da de baja una convocatoria sin que exista una denuncia
- **THEN** la aplicación pide el motivo y confirma la baja

#### Scenario: Cambiar de página de convocatorias
- **WHEN** el administrador usa la paginación
- **THEN** la aplicación solicita la página correspondiente y conserva el filtro de estado

#### Scenario: Baja de convocatorias seleccionadas
- **WHEN** el administrador selecciona convocatorias publicadas e indica un motivo común
- **THEN** la aplicación solicita la baja de cada una e informa cuántas se actualizaron

#### Scenario: Abrir detalle administrativo
- **WHEN** el administrador abre una convocatoria de cualquier estado desde la tabla
- **THEN** la aplicación muestra su detalle real sin depender de una ruta reservada al voluntario

#### Scenario: Acciones de selección
- **WHEN** el administrador selecciona una o más filas
- **THEN** ve la cantidad seleccionada y las acciones disponibles para esas filas

### Requirement: Gestión de usuarios
El sistema SHALL mostrar una lista paginada de voluntarios y gestores con su estado y un detalle del usuario seleccionado, y SHALL permitir activar o desactivar una cuenta. El detalle SHALL mostrar solo campos obtenidos de la API.

#### Scenario: Desactivar un usuario
- **WHEN** el administrador desactiva la cuenta de un usuario
- **THEN** la aplicación la muestra como desactivada y lo confirma

#### Scenario: Ver registro de auditoría de un usuario
- **WHEN** el administrador abre el detalle de un usuario
- **THEN** la aplicación muestra los eventos relacionados con ese usuario, con fecha, actor, acción, recurso y resultado

#### Scenario: Cambiar de página de usuarios
- **WHEN** el administrador avanza en el listado filtrado por rol
- **THEN** la aplicación solicita esa página de la API y actualiza la selección visible

### Requirement: Revisión de denuncias
El sistema SHALL mostrar las convocatorias con denuncias pendientes, agrupadas, con cantidad y motivos, sin identificar a quien denunció, y SHALL permitir desestimar o confirmar cada una. La lista de grupos SHALL ser paginada en el cliente.

#### Scenario: Resolver una denuncia
- **WHEN** el administrador desestima o confirma una denuncia
- **THEN** la aplicación actualiza el estado de la convocatoria y la quita de la bandeja de pendientes

#### Scenario: Cambiar de página de denuncias
- **WHEN** hay más grupos de denuncias que los visibles en una página
- **THEN** la aplicación ofrece controles para avanzar y retroceder sin perder el total pendiente

### Requirement: Acceso restringido al rol administrador
El sistema SHALL mostrar el panel de administración solo cuando la sesión activa tiene rol `administrador`.

#### Scenario: Acceso de otro rol
- **WHEN** una sesión con rol `voluntario` o `gestor` intenta acceder al panel de administración
- **THEN** la aplicación no lo muestra en el menú ni permite acceder a la ruta

### Requirement: Distribución del detalle de usuarios
El sistema SHALL mantener la barra lateral, la lista y el detalle en columnas sin superposición en escritorio. SHALL presentar cuenta y actividad en dos tarjetas paralelas, con auditoría debajo. SHALL mostrar nombre y ubicación reales cuando existan, y el correo como alternativa.

#### Scenario: Correo largo
- **WHEN** una fila contiene un correo más largo que la columna de lista
- **THEN** el texto se trunca y no desplaza ni cubre el detalle

#### Scenario: Detalle de usuario
- **WHEN** el administrador selecciona un usuario
- **THEN** ve encabezado con nombre, rol, estado y acción; cuenta y actividad lado a lado; y auditoría debajo

### Requirement: Distribución del detalle de organizaciones
El sistema SHALL mantener lista y detalle sin superposición, mostrar ubicación y recuento reales en la lista, y presentar gestores y convocatorias lado a lado en escritorio.

#### Scenario: Detalle de organización
- **WHEN** el administrador selecciona una organización
- **THEN** ve el encabezado, tres métricas y dos tarjetas de contenido distribuidas como en la referencia

### Requirement: Acción visible de baja directa en la tabla
El sistema SHALL mostrar el formulario de baja en el área visible de la pantalla cuando el administrador pulse la bandera de una convocatoria publicada, incluso si la tabla tiene muchas filas.

#### Scenario: Bandera en una tabla larga
- **WHEN** el administrador pulsa la bandera de una fila y hay más filas debajo
- **THEN** ve inmediatamente un diálogo con la convocatoria y el campo obligatorio para el motivo

#### Scenario: Confirmación de la baja
- **WHEN** el administrador indica un motivo y confirma
- **THEN** se solicita la baja y se muestra el resultado actualizado

### Requirement: Skeletons durante la carga administrativa
El sistema SHALL mostrar skeletons animados que respeten la distribución de las vistas de organizaciones, usuarios, convocatorias y denuncias mientras sus datos estén cargando. SHALL ofrecer una versión estática cuando el usuario prefiera movimiento reducido y SHALL retirar los skeletons al llegar datos, un estado vacío o un error.

#### Scenario: Lista y detalle pendientes
- **WHEN** el administrador abre una vista y aún no llegan la lista o su detalle
- **THEN** la interfaz muestra placeholders con la forma de sus filas, tabla o tarjetas

#### Scenario: Carga terminada
- **WHEN** la API devuelve datos, una lista vacía o un error
- **THEN** desaparecen los placeholders y se muestra el estado correspondiente

### Requirement: Vistas guardadas de convocatorias
El sistema SHALL permitir al administrador nombrar y guardar varias combinaciones de estado, pestaña, búsqueda, departamento y orden. SHALL mostrar las vistas guardadas, permitir aplicarlas y eliminarlas, y conservarlas al volver a abrir el panel en el mismo navegador.

#### Scenario: Guardar y aplicar una vista
- **WHEN** el administrador define criterios, asigna un nombre y guarda la vista
- **THEN** la vista aparece en la lista y al aplicarla restaura todos esos criterios desde la primera página

#### Scenario: Eliminar una vista
- **WHEN** el administrador elimina una vista guardada
- **THEN** deja de aparecer y no se recupera al recargar la página

#### Scenario: Almacenamiento no disponible
- **WHEN** el navegador impide guardar localmente
- **THEN** la aplicación informa el error y no afirma haber guardado la vista

### Requirement: Paginación del registro de auditoría
El sistema SHALL mostrar el registro de auditoría del usuario en páginas, con rango y total reales. SHALL permitir avanzar y retroceder sin acumular eventos de otras páginas.

#### Scenario: Navegar entre páginas
- **WHEN** hay más eventos que el tamaño de página y el administrador avanza
- **THEN** la aplicación solicita la página siguiente a la API y reemplaza las filas anteriores

#### Scenario: Cambiar de usuario
- **WHEN** el administrador selecciona otro usuario
- **THEN** el registro comienza en la primera página de ese usuario

### Requirement: Revisión del área académica
El panel del administrador SHALL ofrecer la pantalla «Áreas». Lista, paginada, la cola de revisión del backend: las oportunidades externas sin área o con confianza baja, de la menor confianza a la mayor. De cada una muestra el título, la institución, el área sugerida y la confianza, y enlaza a la página oficial. El administrador SHALL poder fijar 1 o 2 áreas, o «Abierta a todas las carreras» sola; al guardar, la oportunidad sale de la cola.

#### Scenario: Corregir un área
- **WHEN** el administrador elige «Ciencias Sociales» para una oportunidad de la cola y guarda
- **THEN** se envía `PUT /admin/opportunities/:id/fields` con `{ "fields": ["social_sciences"] }`, se confirma el cambio y la oportunidad deja de aparecer

#### Scenario: Selección inválida
- **WHEN** el administrador intenta elegir una tercera área, o «Abierta a todas las carreras» junto con otra
- **THEN** la interfaz no lo permite y explica la regla

#### Scenario: Cola vacía
- **WHEN** no hay oportunidades por revisar
- **THEN** la pantalla lo dice

### Requirement: Revisión de áreas en tabla
La revisión de áreas SHALL mostrar la cola como una tabla con el estilo de «Convocatorias»: una fila por convocatoria, con su fuente, la sugerencia del modelo, la confianza y el área correcta, y la acción «Guardar». El ítem «Áreas» del menú SHALL mostrar el número de pendientes.

#### Scenario: Ver la tabla
- **WHEN** el administrador abre «Áreas» con dos convocatorias en la cola
- **THEN** ve una fila por convocatoria con su título (que enlaza a la página oficial), su fuente, la sugerencia, la confianza (barra y número, o «Reglas» si no hay) y el desplegable del área correcta
- **AND** el encabezado dice «2 pendientes» y muestra la versión del modelo, y una línea avisa que lo guardado queda fijo

#### Scenario: Dos áreas
- **WHEN** el administrador elige «Ciencias de la Salud», pulsa «+ 2.ª área», elige «Ciencias Sociales» y guarda
- **THEN** se envía `{ "fields": ["medical_sciences", "social_sciences"] }` y la fila sale de la tabla

#### Scenario: Abierta a todas sola
- **WHEN** el área correcta elegida es «Abierta a todas las carreras»
- **THEN** no se ofrece una segunda área, y la segunda nunca ofrece la primera ni «Abierta a todas»
