import { Controller, Get } from '@nestjs/common';

@Controller('health')
export class HealthController {
  @Get()
  getHealth() {
    return {
      service: 'pet-food-delivery-api',
      status: 'ok',
      timestamp: new Date().toISOString()
    };
  }
}
