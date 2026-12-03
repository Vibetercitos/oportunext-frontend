# Tareas de implementación: onboarding de primer ingreso

La [spec](specs/onboarding/spec.md) define los recorridos y el [diseño](design.md) describe el contrato y el despliegue. El backend es fuente de verdad para elegibilidad, pasos y avance por cuenta; el cliente gestiona solo la apertura del panel, el foco, el contexto de navegación y los estados de carga y reintento.

## 1. Contrato y dependencia de backend

- [x] 1.1 Coordinar y enlazar el cambio hermano de `oportunext-backend`. Acordar y documentar el contrato de consulta y acciones (pasos, elegibilidad, reserva de bienvenida, inicio, omisión, reanudación, conciliación y errores); verificar ejemplos de respuesta para ambos roles y para una cuenta anterior al corte.
- [x] 1.2 Entregar en el cambio hermano la migración aditiva y las acciones autenticadas por cuenta, rol y ámbito de organización. Verificar con pruebas de integración la exclusión de administradores, el aislamiento entre cuentas y organizaciones, la reserva única entre pestañas, los reintentos y que omitir no borra el progreso.
- [x] 1.3 Entregar en el cambio hermano la conciliación de `isComplete` y la consulta de existencia de borrador o publicación, sin depender de la paginación. Verificar con pruebas la finalización atómica y que solo se aceptan acciones del recorrido del rol.

## 2. Panel compartido y entrada al recorrido

- [x] 2.1 Crear el cliente y modelo de `features/onboarding` con API pública y handlers MSW basados en el contrato. Verificar con pruebas que se ignoran respuestas de una sesión anterior y que los errores de carga o guardado permiten reintentar sin mostrar progreso no confirmado.
- [x] 2.2 Montar el panel en «Descubrir» y «Mis convocatorias» tras las guardas existentes. Incorporar bienvenida, «Empezar», «Ahora no» y «Primeros pasos» con foco y avisos accesibles. Agregar pruebas de componentes en Vitest Browser Mode con MSW para ambos roles, teclado, omisión, reapertura y navegación disponible durante errores.
- [x] 2.3 Cubrir la entrada con pruebas de rutas en Vitest Browser Mode: un enlace directo conserva su destino, `needsName` va antes de la guía, administradores y visitantes no generan solicitudes de onboarding, y las cuentas anteriores al corte pueden abrirla manualmente sin recibir bienvenida automática.

## 3. Pasos por rol y finalización

- [x] 3.1 Conectar «Mi perfil» y «Explorar convocatorias» con el panel de voluntario. Verificar en Browser Mode perfil ya completo y completado al volver, exploración sin resultados y finalización sin postular.
- [x] 3.2 Conectar «Mi organización» con el retorno a la guía del gestor, la confirmación de revisión y la omisión. Verificar en Browser Mode ambos caminos sin exigir ni enviar una edición del perfil.
- [x] 3.3 Conectar el editor de convocatorias y «Mis convocatorias» con el paso de preparación, conservando las transiciones actuales. Verificar en Browser Mode que un borrador previo se reconoce, que un guardado confirmado actualiza el avance al volver al inicio y que un fallo al consultar la guía no repite la creación ni dispara una publicación.
- [x] 3.4 Integrar la confirmación al resolver los pasos y el regreso al inicio del rol. Verificar en Browser Mode que el avance reaparece al retomar tras cerrar sesión, que no pasa a otra cuenta y que un recorrido terminado no vuelve a mostrar la bienvenida.

## 4. Integración y activación

- [x] 4.1 Ejecutar `npm run lint`, `npm run lint:fsd`, `npm test` y `npm run build`; verificar con ambas aplicaciones que se conservan los recorridos al volver a iniciar sesión y que un fallo de onboarding no bloquea los inicios de rol.
- [x] 4.2 Documentar la configuración del corte y del interruptor de despliegue. Verificar en un entorno de prueba el orden backend → frontend → activación y que desactivar el panel no borra el progreso ni cambia las rutas.

## 5. Ajustes de la guía en uso

- [x] 5.1 Mantener desplegado el panel si la API confirma una guía en curso. Verificar el regreso con Atrás, navegación al inicio y «Volver a primeros pasos», sin abrir Driver.js automáticamente; reservar la indicación para «Empezar» o «Muéstrame dónde».
- [x] 5.2 Indicar en la vista de lectura que el perfil del voluntario está incompleto y explicar cómo completar y guardar los datos desde «Editar perfil». Verificar el acceso a la edición desde el recorrido.
