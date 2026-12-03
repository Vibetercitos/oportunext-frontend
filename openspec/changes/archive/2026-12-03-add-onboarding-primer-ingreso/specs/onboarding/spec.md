# Delta de especificación: onboarding

## Purpose

Orientar a universitarios y gestores de organizaciones o empresas desde su primer ingreso autenticado, con primeros pasos acordes a su rol y sin bloquear el uso normal de la plataforma.

## ADDED Requirements

### Requirement: Bienvenida de primer ingreso por rol
El sistema SHALL ofrecer una guía de primeros pasos en la primera visita autenticada al inicio del rol voluntario o gestor, una vez resueltos los requisitos obligatorios de la cuenta. La bienvenida SHALL explicar qué logrará la persona y ofrecer «Empezar» y «Ahora no». El sistema SHALL NOT mostrar la guía a visitantes sin sesión ni a administradores.

#### Scenario: Primer ingreso de un universitario
- **WHEN** un universitario con rol voluntario llega por primera vez a «Descubrir» con acceso habilitado
- **THEN** la bienvenida le ofrece completar su perfil y explorar convocatorias

#### Scenario: Primer ingreso de un gestor
- **WHEN** un organizador o representante de una empresa con rol gestor llega por primera vez a «Mis convocatorias» con acceso habilitado
- **THEN** la bienvenida le ofrece revisar el perfil de su organización y preparar su primera convocatoria

#### Scenario: Ingreso desde un enlace directo
- **WHEN** una persona elegible inicia sesión para abrir una ruta interna autorizada distinta del inicio de su rol
- **THEN** llega a la ruta solicitada y la bienvenida queda para la primera visita al inicio de su rol

#### Scenario: Cuenta con un requisito obligatorio pendiente
- **WHEN** la sesión exige completar el nombre de la cuenta antes de entrar a una pantalla protegida
- **THEN** la aplicación mantiene ese flujo obligatorio y ofrece la guía únicamente después de resolverlo y llegar al inicio del rol

#### Scenario: Rol no incluido
- **WHEN** un administrador inicia sesión y abre su panel
- **THEN** no se muestra la bienvenida ni un acceso para iniciar el recorrido

### Requirement: Primeros pasos del universitario
El sistema SHALL mostrar al voluntario dos pasos con enlaces a las pantallas existentes: completar «Mi perfil» y explorar «Descubrir». SHALL reconocer como completo el perfil cuando así lo informe el backend y SHALL dar por explorada la búsqueda al abrirla mediante la acción de la guía. El recorrido SHALL NOT exigir enviar una postulación.

#### Scenario: Perfil incompleto
- **WHEN** el voluntario inicia la guía con el perfil incompleto
- **THEN** el paso de perfil permanece pendiente y ofrece un enlace a «Mi perfil», sin impedir explorar convocatorias
- **AND** la vista de lectura indica «Perfil incompleto» según el estado del backend y explica que «Editar perfil» muestra los datos que faltan y permite guardar los cambios

#### Scenario: Perfil ya completo o completado durante el recorrido
- **WHEN** el backend confirma que el perfil está completo, antes o durante el recorrido
- **THEN** la guía marca el paso como completado sin pedir que vuelva a introducir sus datos

#### Scenario: Explorar convocatorias
- **WHEN** el voluntario usa la acción «Explorar convocatorias» de la guía o interactúa con el buscador de «Descubrir» durante ese paso
- **THEN** ese paso queda completado aunque no haya resultados ni se envíe una postulación

### Requirement: Primeros pasos del organizador o empresa
El sistema SHALL mostrar al gestor dos pasos: revisar el perfil de su organización y preparar su primera convocatoria. SHALL permitir realizar u omitir la revisión sin exigir campos opcionales, y SHALL reconocer como completado el paso de convocatoria cuando exista un borrador guardado o una convocatoria publicada de su organización. La guía SHALL NOT publicar automáticamente.

#### Scenario: Revisar el perfil de la organización
- **WHEN** el gestor abre el perfil de su organización desde la guía y vuelve tras revisarlo
- **THEN** puede marcar la revisión como hecha sin tener que editar ni guardar datos

#### Scenario: Omitir la revisión
- **WHEN** el gestor elige omitir el paso del perfil de organización
- **THEN** la guía lo registra como omitido y permite terminar el recorrido sin editar el perfil

#### Scenario: Organización sin convocatorias
- **WHEN** el gestor elige preparar su primera convocatoria y no existe un borrador ni una convocatoria publicada de su organización
- **THEN** la aplicación abre el formulario existente y el paso queda pendiente hasta confirmar el guardado de un borrador o la publicación explícita

#### Scenario: Organización con trabajo previo
- **WHEN** la organización ya tiene un borrador guardado o una convocatoria publicada
- **THEN** la guía reconoce el avance y ofrece ir a «Mis convocatorias» sin pedir que cree otra

### Requirement: Omitir y retomar el recorrido
El sistema SHALL permitir omitir la guía tanto en la bienvenida como durante el recorrido. En el inicio del rol, SHALL mantener desplegada la guía en curso, señalar el paso actual e informar que el panel desaparecerá al terminar. Una guía omitida SHALL NOT volver a abrirse automáticamente; se puede retomar desde «Primeros pasos» sin perder el avance.

#### Scenario: Omitir una guía en curso
- **WHEN** la persona elige «Ahora no» después de avanzar un paso
- **THEN** la guía se cierra, la pantalla de inicio queda disponible y el avance no se borra

#### Scenario: Regreso al inicio con una guía en curso
- **WHEN** la persona vuelve al inicio del rol por navegación normal, con Atrás, con «Volver a primeros pasos» o en otra sesión
- **THEN** la guía en curso aparece abierta con los pasos confirmados y el siguiente paso pendiente, sin lanzar la ayuda flotante

#### Scenario: Retomar una guía omitida
- **WHEN** la persona abre «Primeros pasos» tras elegir «Ahora no»
- **THEN** continúa desde el avance guardado sin lanzar la ayuda flotante

#### Scenario: Cambiar de cuenta en el mismo navegador
- **WHEN** otra persona inicia sesión en el mismo navegador
- **THEN** ve únicamente la guía y el avance de su propia cuenta y rol

### Requirement: Ayuda contextual no bloqueante
La guía SHALL acompañar el paso actual con una indicación en línea. En escritorio, SHALL resaltar el control correspondiente al pulsar «Empezar» en la bienvenida o al solicitar «Muéstrame dónde», sin bloquear la pantalla. Cerrar la indicación SHALL NOT omitir el paso ni cambiar el avance.

#### Scenario: Primera indicación contextual
- **WHEN** la persona pulsa «Empezar» en la bienvenida en escritorio y el control del paso está disponible
- **THEN** ve la indicación junto al control y puede cerrarla sin salir de la guía

#### Scenario: Ayuda a petición o en pantallas pequeñas
- **WHEN** la persona retoma la guía o la consulta en una pantalla pequeña
- **THEN** el texto del paso sigue visible en línea; en escritorio puede pedir «Muéstrame dónde», sin que se abra automáticamente al retomar

### Requirement: Finalización del recorrido
El sistema SHALL mostrar una confirmación al resolver todos los pasos del rol, considerando como resueltos los completados y los pasos que la guía permite omitir. SHALL ofrecer continuar al inicio del rol y SHALL NOT volver a mostrar automáticamente una guía terminada.

#### Scenario: Regreso después de terminar
- **WHEN** la persona vuelve al inicio de su rol después de terminar el recorrido
- **THEN** el panel desaparece después de pulsar «Continuar» en el cierre y no vuelve a mostrarse

### Requirement: Disponibilidad independiente de la guía
El sistema SHALL mantener el acceso a las pantallas autorizadas aunque no pueda consultar o guardar el avance de la guía. SHALL permitir reintentar la operación sin mostrar como guardado un cambio que no se pudo confirmar.

#### Scenario: No se puede cargar el avance
- **WHEN** falla la consulta del estado de la guía
- **THEN** la persona puede usar el inicio de su rol y reintentar la carga desde «Primeros pasos» sin que la aplicación asuma que es su primer ingreso

#### Scenario: No se puede guardar un paso
- **WHEN** falla el guardado del avance de un paso
- **THEN** la guía informa que el avance no se guardó y permite reintentar sin obligar a repetir una acción de negocio que ya se confirmó
