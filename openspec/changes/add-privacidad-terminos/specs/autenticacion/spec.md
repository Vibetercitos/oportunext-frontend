# Spec Delta

## ADDED Requirements

### Requirement: Política de privacidad y términos publicados
La SPA SHALL publicar la política de privacidad y los términos en rutas públicas, y el registro SHALL enlazarlos junto a la casilla de consentimiento.

#### Scenario: Leer la política antes de registrarse
- **WHEN** una persona abre el registro
- **THEN** ve enlaces a la Política de privacidad y a los Términos y condiciones, que se abren sin iniciar sesión

#### Scenario: Versión del consentimiento
- **WHEN** la persona se registra
- **THEN** la SPA envía `consentVersion` `2026-12`, la versión del texto vigente
