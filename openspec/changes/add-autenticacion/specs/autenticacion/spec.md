# Spec Delta

## Purpose

Permitir que una persona se registre o inicie sesión, mantenga su sesión activa de forma transparente, y vea una interfaz acorde a su rol.

## ADDED Requirements

### Requirement: Registro de voluntario
El sistema SHALL mostrar un formulario de registro con correo, contraseña y aceptación del consentimiento de tratamiento de datos, y SHALL impedir el envío si falta algún dato o no se acepta el consentimiento.

#### Scenario: Registro exitoso
- **WHEN** la persona completa correo, contraseña y acepta el consentimiento, y el backend confirma la creación de la cuenta
- **THEN** la aplicación la lleva al flujo de login o la autentica directamente

#### Scenario: Correo ya registrado
- **WHEN** el backend rechaza el registro porque el correo ya existe
- **THEN** la aplicación muestra un mensaje de error genérico, sin confirmar que el correo pertenece a otra cuenta

### Requirement: Login
El sistema SHALL mostrar un formulario de login con correo y contraseña, válido para los 3 roles, y SHALL redirigir a la persona a la vista correspondiente a su rol tras un login exitoso.

#### Scenario: Login exitoso
- **WHEN** la persona envía credenciales válidas de una cuenta activa
- **THEN** la aplicación guarda la sesión y la lleva a la vista de inicio de su rol

#### Scenario: Credenciales inválidas o cuenta desactivada
- **WHEN** el backend rechaza el login
- **THEN** la aplicación muestra un mensaje de error genérico, sin distinguir si fue por credenciales incorrectas o cuenta desactivada

### Requirement: Navegación según el rol
El sistema SHALL mostrar un menú y acciones acordes al rol de la sesión activa (voluntario, gestor, administrador), ocultando lo que ese rol no puede usar.

#### Scenario: Menú de voluntario
- **WHEN** la sesión activa tiene rol `voluntario`
- **THEN** el menú muestra búsqueda, mis postulaciones y mi perfil, y no muestra el panel de administración ni la gestión de convocatorias

#### Scenario: Menú de administrador
- **WHEN** la sesión activa tiene rol `administrador`
- **THEN** el menú muestra el panel de administración y no muestra búsqueda de convocatorias ni postulaciones propias

### Requirement: Set password para cuentas creadas por el administrador
El sistema SHALL mostrar una pantalla donde la persona define su contraseña por primera vez a partir de un enlace de un solo uso, y SHALL informar si el enlace ya no es válido.

#### Scenario: Definir contraseña con enlace vigente
- **WHEN** la persona abre un enlace de set password vigente y define su contraseña
- **THEN** la aplicación confirma el cambio y la lleva al login

#### Scenario: Enlace vencido o ya usado
- **WHEN** la persona abre un enlace de set password que el backend rechaza
- **THEN** la aplicación muestra que el enlace ya no es válido, sin permitir definir la contraseña

### Requirement: Recuperación de contraseña
El sistema SHALL mostrar un formulario para solicitar un enlace de recuperación por correo, y una pantalla para definir una nueva contraseña a partir de ese enlace.

#### Scenario: Solicitar recuperación
- **WHEN** la persona envía su correo en el formulario de recuperación
- **THEN** la aplicación muestra el mismo mensaje de confirmación exista o no una cuenta con ese correo

#### Scenario: Definir nueva contraseña
- **WHEN** la persona abre un enlace de recuperación vigente y define una nueva contraseña
- **THEN** la aplicación confirma el cambio y la lleva al login, y cualquier sesión abierta en otro dispositivo deja de poder renovarse

### Requirement: Renovación de sesión transparente
El sistema SHALL renovar el access token en segundo plano usando el refresh token antes de que una petición falle por expiración, y SHALL redirigir al login si la renovación falla.

#### Scenario: Renovación exitosa
- **WHEN** el access token está por expirar durante una sesión activa
- **THEN** la aplicación lo renueva sin interrumpir a la persona

#### Scenario: Renovación fallida
- **WHEN** el refresh token fue revocado o expiró
- **THEN** la aplicación cierra la sesión local y redirige al login

### Requirement: Logout
El sistema SHALL permitir cerrar sesión desde cualquier pantalla autenticada, invalidando la sesión en el backend y limpiándola del cliente.

#### Scenario: Logout exitoso
- **WHEN** la persona cierra sesión
- **THEN** la aplicación invalida la sesión en el backend, borra los tokens locales y redirige al login
