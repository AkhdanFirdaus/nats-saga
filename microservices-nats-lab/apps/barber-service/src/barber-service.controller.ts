import { Controller, Get } from '@nestjs/common';
import { BarberServiceService } from './barber-service.service';

@Controller()
export class BarberServiceController {
  constructor(private readonly barberServiceService: BarberServiceService) {}

  @Get()
  getHello(): string {
    return this.barberServiceService.getHello();
  }
}
