# Demo de Microservicios Orientados a Eventos (RabbitMQ + NestJS)

Demostración práctica de una **Arquitectura Orientada a Eventos (EDA)** conectando dos microservicios mediante **RabbitMQ** y **NestJS Microservices**.

---

## Estructura del Demo

```text
demo-microservicios/
├── docker-compose.yml          # Servicio RabbitMQ (AMQP: 5672, Dashboard: 15672)
├── ms-postulaciones/           # Microservicio 1: API HTTP REST que emite eventos (Productor)
└── ms-notificaciones/          # Microservicio 2: Consumidor AMQP que procesa eventos (Consumidor)
```

---

## Guía de Ejecución Paso a Paso

### 1. Iniciar el Message Broker (RabbitMQ)

Desde la carpeta `demo-microservicios/`:

```bash
docker compose up -d
```

> Acceso al Dashboard de RabbitMQ:
> - URL: `http://localhost:15672`
> - Usuario: `guest`
> - Contraseña: `guest`

---

### 2. Iniciar el Microservicio Consumidor (`ms-notificaciones`)

En una terminal:

```bash
cd ms-notificaciones
npm install
npm run start:dev
```

*Verás en consola:* `[ms-notificaciones] Escuchando eventos en notificaciones_queue...`

---

### 3. Iniciar el Microservicio Productor (`ms-postulaciones`)

En otra terminal independiente:

```bash
cd ms-postulaciones
npm install
npm run start:dev
```

*Verás en consola:* `ms-postulaciones corriendo en HTTP http://localhost:3001`

---

### 4. Probar la Comunicación entre Microservicios

Envía una petición HTTP POST usando cURL, Postman o Thunder Client:

```bash

# Prueba 1: Postulación a causa educativa (Taller de Lectura)

curl -X POST http://localhost:3001/postulaciones \
  -H "Content-Type: application/json" \
  -d '{"email": "ana.torres@gmail.com", "convocatoria": "Taller de lectura para niños"}'

# Prueba 2: Postulación a causa ambiental (Reforestación)

curl -X POST http://localhost:3001/postulaciones \
  -H "Content-Type: application/json" \
  -d '{"email": "carlos.mendoza@gmail.com", "convocatoria": "Jornada de Reforestación EcoCusco"}'
  
# Prueba 3: Postulación a causa social (Comedor Comunitario)

curl -X POST http://localhost:3001/postulaciones \
  -H "Content-Type: application/json" \
  -d '{"email": "maria.gomez@gmail.com", "convocatoria": "Apoyo en Comedor Comunitario San José"}'

```

Envia una petición por terminal:

```bash

# Prueba 1: Postulación a causa educativa (Taller de Lectura)

Invoke-RestMethod -Uri "http://localhost:3001/postulaciones" 
-Method Post -ContentType "application/json" 
-Body '{"email": "ana.torres@gmail.com", "convocatoria": "Taller de lectura"}'

# Prueba 2: Postulación a causa ambiental (Reforestación)

Invoke-RestMethod -Uri "http://localhost:3001/postulaciones" 
-Method Post -ContentType "application/json" 
-Body '{"email": "carlos.mendoza@gmail.com", "convocatoria": "Jornada de Reforestación EcoCusco"}'

# Prueba 3: Postulación a causa social (Comedor Comunitario)

Invoke-RestMethod -Uri "http://localhost:3001/postulaciones" 
-Method Post -ContentType "application/json" 
-Body '{"email": "maria.gomez@gmail.com", "convocatoria": "Apoyo en Comedor Comunitario San José"}'

```
#### Resultado Esperado:
- **Respuesta HTTP (de `ms-postulaciones`):**
  ```json
  {
    "message": "Postulación registrada con éxito",
    "postulacion": {
      "id": "post-1729201234567",
      "voluntarioEmail": "ana.torres@gmail.com",
      "convocatoriaTitulo": "Taller de lectura para niños",
      "fecha": "2026-10-17T19:00:00.000Z"
    },
  
    "message": "Postulación registrada con éxito",
      "postulacion": {
        "id": "post-1792427331165",
        "voluntarioEmail": "carlos.mendoza@gmail.com",
        "convocatoriaTitulo": "Jornada de Reforestación EcoCusco",
        "fecha": "2026-10-19T16:28:51.165Z"
     },
    
    "message": "Postulación registrada con éxito",
      "postulacion": {
        "id": "post-1792427368797",
        "voluntarioEmail": "maria.gomez@gmail.com",
        "convocatoriaTitulo": "Apoyo en Comedor Comunitario San José",
        "fecha": "2026-10-19T16:29:28.797Z"
     }
  }
  ```
- **Consola del Consumidor (`ms-notificaciones`):**
  ```text
  ---------------------------------------------------------
  [ms-notificaciones] Evento recibido desde RabbitMQ!
  Enviando correo a: ana.torres@gmail.com 
  Convocatoria: Taller de lectura para niños
  ID Postulación: post-1729201234567
  ---------------------------------------------------------
  
  ---------------------------------------------------------
  [ms-notificaciones] Evento recibido desde RabbitMQ!
  Enviando correo a: carlos.mendoza@gmail.com
  Convocatoria: Jornada de Reforestación EcoCusco
  ID Postulación: post-1792427331165
  ---------------------------------------------------------
  
  ---------------------------------------------------------
  [ms-notificaciones] Evento recibido desde RabbitMQ!
  Enviando correo a: maria.gomez@gmail.com
  Convocatoria: Apoyo en Comedor Comunitario San Jos�
  ID Postulación: post-1792427368797
  ---------------------------------------------------------

  ```
