# Spec Delta

## ADDED Requirements

### Requirement: Intereses del catálogo único de causas
El sistema SHALL ofrecer como intereses las causas del catálogo único (educación, medio ambiente, salud, cultura, animales y alimentación), el mismo de las convocatorias, y SHALL mostrar como seleccionados los intereses guardados con los códigos anteriores.

#### Scenario: Interés por animales
- **WHEN** el voluntario edita su perfil
- **THEN** puede marcar *Animales* entre las causas que le interesan

#### Scenario: Intereses guardados con los códigos anteriores
- **WHEN** el perfil trae intereses con los códigos anteriores en español
- **THEN** la aplicación los muestra seleccionados y, al guardar, los envía con el código del catálogo
