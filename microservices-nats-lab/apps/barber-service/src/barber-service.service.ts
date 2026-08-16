import { Injectable } from '@nestjs/common';

@Injectable()
export class BarberServiceService {
  getHello(): string {
    return 'Hello World!';
  }
}
