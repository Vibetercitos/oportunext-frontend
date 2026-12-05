# autenticacion Specification

## Purpose

Permitir que una persona se registre o inicie sesión, mantenga su sesión activa de forma transparente, y vea una interfaz acorde a su rol.

## Requirements

### Requirement: Registro de voluntario
El sistema SHALL mostrar un formulario de registro con nombres, apellidos, correo, contraseña y el texto del consentimiento de tratamiento de datos con su versión, SHALL impedir el envío si falta algún dato, si los nombres o apellidos tienen menos de 2 o más de 80 caracteres, si la contraseña no cumple la política o si no se acepta el consentimiento, y SHALL llevar a la persona al login tras un registro exitoso.

#### Scenario: Registro exitoso
- **WHEN** la persona completa nombres, apellidos, correo y contraseña válidos, acepta el consentimiento y el backend confirma la creación de la cuenta
- **THEN** la aplicación la lleva al login con un mensaje de confirmación, sin iniciar sesión

#### Scenario: Nombres incompletos
- **WHEN** la persona deja vacíos los nombres o los apellidos, o escribe menos de 2 caracteres
- **THEN** la aplicación indica el requisito en el campo y no envía el formulario

#### Scenario: Correo ya registrado
- **WHEN** el backend rechaza el registro porque el correo ya existe
- **THEN** la aplicación muestra un mensaje de error genérico, sin confirmar que el correo pertenece a otra cuenta

#### Scenario: Contraseña que no cumple la política
- **WHEN** la persona escribe una contraseña de menos de 10 caracteres o de más de 72 bytes
- **THEN** la aplicación indica el requisito y no permite enviar el formulario

#### Scenario: Texto del consentimiento desactualizado
- **WHEN** el backend rechaza el registro porque la versión del consentimiento ya no es la vigente
- **THEN** la aplicación indica que el texto del consentimiento cambió y pide recargar la página para leer la versión actual

### Requirement: Login
El sistema SHALL mostrar un formulario de login con correo y contraseña, válido para los 3 roles, y SHALL llevar a la persona a la vista de inicio de su rol tras un login exitoso: buscar convocatorias (voluntario), mis convocatorias (gestor) o panel de administración (administrador).

#### Scenario: Login exitoso
- **WHEN** la persona envía credenciales válidas de una cuenta activa
- **THEN** la aplicación guarda la sesión y la lleva a la vista de inicio de su rol

#### Scenario: Credenciales inválidas o cuenta desactivada
- **WHEN** el backend rechaza el login por credenciales o por cuenta desactivada
- **THEN** la aplicación muestra un mensaje de error genérico, sin distinguir el motivo

#### Scenario: Demasiados intentos
- **WHEN** el backend rechaza el login por exceso de intentos
- **THEN** la aplicación indica que hubo demasiados intentos y que se intente más tarde, sin revelar si la cuenta existe

#### Scenario: Servicio no disponible
- **WHEN** el backend no responde al enviar el formulario
- **THEN** la aplicación muestra que el servicio no está disponible y conserva lo escrito en el formulario

### Requirement: Navegación según el rol
El sistema SHALL mostrar un menú y acciones acordes al rol de la sesión activa (voluntario, gestor, administrador), ocultando lo que ese rol no puede usar. Ocultar es una ayuda de navegación: la autorización la aplica el backend.

#### Scenario: Menú de voluntario
- **WHEN** la sesión activa tiene rol `volunteer`
- **THEN** el menú muestra búsqueda, mis postulaciones y mi perfil, y no muestra el panel de administración ni la gestión de convocatorias

#### Scenario: Menú de gestor
- **WHEN** la sesión activa tiene rol `manager`
- **THEN** el menú muestra mis convocatorias y nueva convocatoria, y no muestra el panel de administración, mis postulaciones ni mi perfil de voluntario

#### Scenario: Menú de administrador
- **WHEN** la sesión activa tiene rol `admin`
- **THEN** el menú muestra el panel de administración y no muestra búsqueda de convocatorias ni postulaciones propias

### Requirement: Rutas protegidas
El sistema SHALL llevar al login a quien abra una ruta protegida sin sesión y, tras iniciar sesión, SHALL devolverlo a esa ruta solo si es una ruta interna de la aplicación. A una sesión sin permiso para una ruta la SHALL llevar a la vista de inicio de su rol.

#### Scenario: Ruta protegida sin sesión
- **WHEN** una persona sin sesión abre una ruta protegida
- **THEN** la aplicación la lleva al login y, tras iniciar sesión, a la ruta que había pedido

#### Scenario: Ruta de otro rol
- **WHEN** una sesión con rol `volunteer` abre una ruta del panel de administración
- **THEN** la aplicación la lleva a la vista de inicio de su rol

#### Scenario: Destino externo
- **WHEN** el destino posterior al login apunta a un sitio fuera de la aplicación
- **THEN** la aplicación lo ignora y lleva a la persona a la vista de inicio de su rol

### Requirement: Restaurar la sesión al recargar
El sistema SHALL recuperar la sesión, el rol y la organización al recargar la página si existe un refresh token vigente, sin pedir credenciales.

#### Scenario: Recarga con sesión vigente
- **WHEN** la persona recarga la página con una sesión vigente
- **THEN** la aplicación restaura la sesión y su rol sin mostrar el login

#### Scenario: Recarga con sesión vencida
- **WHEN** la persona recarga la página y el refresh token ya no es válido
- **THEN** la aplicación la lleva al login

### Requirement: Definir la primera contraseña
El sistema SHALL mostrar una pantalla para definir la contraseña por primera vez a partir de un enlace de un solo uso, SHALL quitar el token de la barra de direcciones al abrirla, SHALL comprobar con el backend que el enlace sigue vigente antes de mostrar el formulario, y SHALL informar si ya no es válido.

#### Scenario: Definir contraseña con enlace vigente
- **WHEN** la persona abre un enlace vigente y define una contraseña válida
- **THEN** la aplicación confirma el cambio y la lleva al login

#### Scenario: Enlace vencido o ya usado
- **WHEN** la persona abre un enlace que el backend rechaza
- **THEN** la aplicación muestra que el enlace ya no es válido, sin permitir definir la contraseña, y ofrece solicitar uno nuevo desde la recuperación de contraseña

#### Scenario: Token fuera de la barra de direcciones
- **WHEN** la persona abre el enlace
- **THEN** el token deja de verse en la barra de direcciones y no queda en el historial de la pestaña

### Requirement: Solicitar recuperación de contraseña
El sistema SHALL mostrar un formulario para solicitar un enlace de recuperación por correo y SHALL mostrar la misma confirmación exista o no una cuenta con ese correo.

#### Scenario: Solicitar recuperación
- **WHEN** la persona envía su correo en el formulario de recuperación
- **THEN** la aplicación muestra el mismo mensaje de confirmación exista o no una cuenta con ese correo

### Requirement: Definir una nueva contraseña desde la recuperación
El sistema SHALL mostrar una pantalla para definir una nueva contraseña a partir del enlace de recuperación, SHALL quitar el token de la barra de direcciones al abrirla, SHALL comprobar con el backend que el enlace sigue vigente antes de mostrar el formulario, y SHALL informar si ya no es válido.

#### Scenario: Nueva contraseña con enlace vigente
- **WHEN** la persona abre un enlace de recuperación vigente y define una nueva contraseña válida
- **THEN** la aplicación confirma el cambio y la lleva al login

#### Scenario: Enlace de recuperación vencido o ya usado
- **WHEN** la persona abre un enlace de recuperación que el backend rechaza
- **THEN** la aplicación muestra que el enlace ya no es válido y ofrece solicitar uno nuevo

### Requirement: Límite de intentos en los formularios de contraseña
El sistema SHALL indicar, en los formularios de recuperación y de definición de contraseña, que hubo demasiados intentos y cuándo se puede reintentar, cuando el backend responde que se superó el límite.

#### Scenario: Demasiados intentos al pedir la recuperación
- **WHEN** el backend rechaza la solicitud de recuperación por exceso de intentos
- **THEN** la aplicación indica que hubo demasiados intentos y en cuánto tiempo se puede reintentar, y conserva lo escrito en el formulario

### Requirement: Renovación transparente de la sesión
El sistema SHALL renovar la sesión al recibir una respuesta de token expirado y al iniciar la aplicación, SHALL reintentar una sola vez la petición original, SHALL guardar el nuevo refresh token que entrega el backend en cada renovación, y SHALL llevar al login si la renovación falla.

#### Scenario: Token expirado durante una sesión activa
- **WHEN** una petición falla porque el access token expiró y el refresh token sigue vigente
- **THEN** la aplicación renueva la sesión, guarda el nuevo refresh token y completa la petición original sin interrumpir a la persona

#### Scenario: Renovación fallida
- **WHEN** el refresh token fue revocado o expiró
- **THEN** la aplicación cierra la sesión local y lleva al login

### Requirement: Sesión coordinada entre pestañas
El sistema SHALL coordinar la renovación entre las pestañas abiertas para que solo una renueve a la vez y cada una use el refresh token más reciente, y SHALL cerrar la sesión en todas las pestañas cuando se cierra en una.

#### Scenario: Dos pestañas con el token expirado
- **WHEN** dos pestañas necesitan renovar la sesión al mismo tiempo
- **THEN** renuevan una después de la otra, la segunda con el refresh token que dejó la primera, ninguna usa un refresh token ya reemplazado y ambas siguen con la sesión activa

#### Scenario: Cerrar sesión en una pestaña
- **WHEN** la persona cierra sesión en una pestaña
- **THEN** las demás pestañas abiertas también cierran la sesión y van al login

### Requirement: Logout
El sistema SHALL permitir cerrar sesión desde cualquier pantalla autenticada, pidiendo al backend invalidar la sesión aunque el access token haya expirado, y limpiándola del cliente aunque el backend no responda.

#### Scenario: Logout exitoso
- **WHEN** la persona cierra sesión
- **THEN** la aplicación pide al backend invalidar la sesión, borra los tokens locales y lleva al login

#### Scenario: Logout sin respuesta del backend
- **WHEN** la persona cierra sesión y el backend no responde
- **THEN** la aplicación igual borra los tokens locales y lleva al login

### Requirement: Completar el nombre de la cuenta
El sistema SHALL pedir nombres y apellidos, antes de mostrar cualquier pantalla protegida, a una persona cuya sesión indica que a su cuenta le falta el nombre, y SHALL seguir a la pantalla pedida cuando el backend confirma el cambio.

#### Scenario: Cuenta sin nombre
- **WHEN** una persona con una cuenta sin nombre inicia sesión o recarga una pantalla protegida
- **THEN** la aplicación muestra el formulario para completar nombres y apellidos en lugar de la pantalla

#### Scenario: Nombre completado
- **WHEN** la persona envía nombres y apellidos válidos y el backend los guarda
- **THEN** la aplicación muestra la pantalla que había pedido

#### Scenario: Backend sin nombres en la sesión
- **WHEN** la sesión no trae la indicación de que falta el nombre
- **THEN** la aplicación muestra las pantallas protegidas como siempre
