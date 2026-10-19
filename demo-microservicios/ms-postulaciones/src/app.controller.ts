import { Body, Controller, Inject, Post } from '@nestjs/common'
import { ClientProxy } from '@nestjs/microservices'

@Controller('postulaciones')
export class AppController {
  constructor(@Inject('RABBITMQ_SERVICE') private readonly client: ClientProxy) {}

  @Post()
  async crearPostulacion(@Body() body: any) {
    const postulacion = {
      id: `post-${Date.now()}`,
      voluntarioEmail: body.email || 'voluntario@test.com',
      convocatoriaTitulo: body.convocatoria || 'Taller de Lectura para Niños',
      fecha: new Date().toISOString(),
    }

    // Emitir evento asíncrono hacia RabbitMQ
    this.client.emit('postulacion_creada', postulacion)

    console.log('[ms-postulaciones] Evento postulacion_creada emitido:', postulacion)

    return {
      message: 'Postulación registrada con éxito',
      postulacion,
    }
  }
}
