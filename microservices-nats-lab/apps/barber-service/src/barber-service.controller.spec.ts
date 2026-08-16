import { Test, TestingModule } from '@nestjs/testing';
import { BarberServiceController } from './barber-service.controller';
import { BarberServiceService } from './barber-service.service';

describe('BarberServiceController', () => {
  let barberServiceController: BarberServiceController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [BarberServiceController],
      providers: [BarberServiceService],
    }).compile();

    barberServiceController = app.get<BarberServiceController>(BarberServiceController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(barberServiceController.getHello()).toBe('Hello World!');
    });
  });
});
