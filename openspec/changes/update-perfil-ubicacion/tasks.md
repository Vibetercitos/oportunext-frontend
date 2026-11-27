# Tasks

## 1. Listas de ubicación

- [x] 1.1 Componente de página `ProfileLocationFields` con tres listas encadenadas sobre `locationApi` (catálogo: viene del backend; elección: estado local), que vacía provincia y distrito al cambiar el departamento y entrega los nombres del catálogo al formulario; verificar con `npm run typecheck`
- [x] 1.2 Preselección de la ubicación guardada comparando nombres sin mayúsculas ni tildes; si no coincide, listas vacías con el aviso de lo guardado antes; si el catálogo falla, aviso y se conserva la ubicación guardada en el envío
- [x] 1.3 Reemplazar los tres `TextField` de `EditProfileForm` por el componente y enviar los nombres elegidos en `PUT /perfil` (contrato sin cambios)

## 2. Pruebas

- [x] 2.1 Handlers de MSW de `/locations` (departamentos, provincias y distritos) si aún no existen para las pruebas del perfil; verificar que las pruebas existentes del perfil siguen pasando
- [x] 2.2 Pruebas de componentes con Vitest Browser Mode: elegir y guardar envía los nombres del catálogo; cambiar el departamento vacía las otras listas; una ubicación guardada con otras mayúsculas o tildes se preselecciona; una que no está en el catálogo muestra el aviso; el catálogo que falla avisa y conserva la ubicación guardada

## 3. Verificación

- [x] 3.1 `npm run lint`, `npm run typecheck`, `npm test` y `npm run build` en verde
- [x] 3.2 Prueba manual contra el backend local: elegir Lima / Lima / Miraflores, guardar y ver que "Recomendadas para ti" mide distancias desde Miraflores

## Workflow follow-up

- Abrir el PR, esperar CI y fusionar.
- Probar en el despliegue y archivar el change.
