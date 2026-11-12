# ui-mock-foundation Specification

## Purpose
Dejar el diseño del MVP 1 como una base mock navegable en el frontend, con design system, componentes reutilizables, reglas FSD y pruebas de navegador listas para que las siguientes specs implementen comportamiento real sobre esa base.

## Requirements

### Requirement: Tokens visuales disponibles en la aplicación
El sistema SHALL exponer los tokens del design system como nombres semánticos de Tailwind para que los componentes nuevos no usen colores, sombras o radios sueltos.

#### Scenario: Componente usa tokens semánticos
- **WHEN** se implementa un componente nuevo
- **THEN** usa clases semánticas del sistema visual (`brand`, `paper`, `surface`, `line`, categorías o estados) en lugar de hexadecimales directos

### Requirement: Componentes reutilizables de fundación
El sistema SHALL proveer componentes reutilizables básicos en `shared/ui` para botones, badges, chips, toggles, controles segmentados, avatares y tiles de datos.

#### Scenario: Pantalla nueva usa shared UI
- **WHEN** una spec funcional implemente una pantalla del MVP 1
- **THEN** debe componer los controles comunes desde `shared/ui` y extenderlos solo si el comportamiento lo requiere

### Requirement: Mock navegable por rol
El sistema SHALL renderizar pantallas mock para voluntario, gestor y administrador en las rutas protegidas por rol, usando datos locales hasta que las capabilities se conecten al backend.

#### Scenario: Voluntario entra a búsqueda
- **WHEN** un voluntario autenticado abre la ruta de búsqueda
- **THEN** ve el mock de búsqueda de convocatorias con filtros, lista y vista de mapa

#### Scenario: Gestor entra a sus convocatorias
- **WHEN** un gestor autenticado abre la ruta de gestión
- **THEN** ve el mock de sus convocatorias y métricas principales

#### Scenario: Administrador entra al panel
- **WHEN** un administrador autenticado abre el panel
- **THEN** ve el mock del panel de administración con tabla y acciones principales

### Requirement: Specs posteriores implementan sobre el mock
El sistema SHALL tratar las pantallas mock como base de implementación para las specs funcionales posteriores.

#### Scenario: Spec conecta una API real
- **WHEN** una spec posterior conecte datos reales desde backend
- **THEN** debe reemplazar los datos locales del mock sin descartar la estructura visual salvo que el comportamiento especificado lo exija

### Requirement: Pruebas Browser Mode como contrato de UI
El sistema SHALL verificar componentes y pantallas de UI con Vitest Browser Mode en Chromium.

#### Scenario: Pantalla mock renderiza en navegador real
- **WHEN** se ejecuta la suite de frontend
- **THEN** al menos una prueba de Browser Mode valida que las rutas mock principales renderizan sus headings y navegación esperada
