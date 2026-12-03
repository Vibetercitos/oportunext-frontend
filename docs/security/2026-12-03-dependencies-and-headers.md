# Evidencia de pruebas: dependencias y cabeceras

Rama: `security/dependency-audit`. La auditoría inicial de dependencias de producción detectó dos hallazgos altos: `react-router` anterior a 8.5.1 y `zod` anterior a 4.6.6. El lockfile y los mínimos declarados se actualizaron a `react-router` 8.5.3 y `zod` 4.6.7. El CI bloquea futuras vulnerabilidades altas de producción.

| Caso | Prueba | Criterio de aceptación | Resultado local |
| --- | --- | --- | --- |
| Dependencias | `npm audit --omit=dev --audit-level=high` | 0 altas/críticas en producción | 0 vulnerabilidades |
| Build y lint | `npm run build && npm run lint` | Salida 0 | Pasó |
| Regresión UI | `npm test` | Todas las pruebas de navegador pasan | 34 archivos, 219 pruebas aprobadas |
| Nginx | `nginx -t` con el archivo y el include del repositorio | Configuración válida | Pasó en `nginx:1.27-alpine` |
| Respuesta HTML y JS | `curl -I http://127.0.0.1:8089/` y un asset JS contra Nginx local | HSTS, `nosniff`, `X-Frame-Options`, `Referrer-Policy` y `frame-ancestors` en ambas | Pasó, HTTP 200 |

La CSP del build Vite continúa en la meta etiqueta; el header HTTP añade `frame-ancestors`, que debe entregarse como cabecera. No se tomó captura de pantalla: esta modificación no cambia la interfaz y las cabeceras se comprueban en la respuesta HTTP. El PR conservará los logs automáticos como evidencia reproducible.
