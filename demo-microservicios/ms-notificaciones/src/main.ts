import { NestFactory } from '@nestjs/core'
import type { MicroserviceOptions } from '@nestjs/microservices'
import { Transport } from '@nestjs/microservices'
import { AppModule } from './app.module'

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(AppModule, {
    transport: Transport.RMQ,
    options: {
      urls: ['amqp://guest:guest@localhost:5672'],
      queue: 'notificaciones_queue',
      queueOptions: { durable: true },
    },
  })

  await app.listen()
  console.log('[ms-notificaciones] Escuchando eventos en notificaciones_queue...')
}
bootstrap()
