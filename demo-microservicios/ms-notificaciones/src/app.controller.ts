import { Controller } from '@nestjs/common'
import { EventPattern, Payload } from '@nestjs/microservices'

@Controller()
export class AppController {
  @EventPattern('postulacion_creada')
  handlePostulacionCreada(@Payload() data: any) {
    console.log('---------------------------------------------------------')
    console.log('[ms-notificaciones] Evento recibido desde RabbitMQ!')
    console.log(`Enviando correo a: ${data.voluntarioEmail}`)
    console.log(`Convocatoria: ${data.convocatoriaTitulo}`)
    console.log(`ID Postulación: ${data.id}`)
    console.log('---------------------------------------------------------')
  }
}
