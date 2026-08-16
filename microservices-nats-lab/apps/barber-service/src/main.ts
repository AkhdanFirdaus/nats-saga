import { NestFactory } from '@nestjs/core';
import { BarberServiceModule } from './barber-service.module';

async function bootstrap() {
  const app = await NestFactory.create(BarberServiceModule);
  await app.listen(process.env.port ?? 3000);
}
bootstrap();
