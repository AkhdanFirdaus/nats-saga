import { Module } from '@nestjs/common';
import { BarberServiceController } from './barber-service.controller';
import { BarberServiceService } from './barber-service.service';

@Module({
  imports: [],
  controllers: [BarberServiceController],
  providers: [BarberServiceService],
})
export class BarberServiceModule {}
