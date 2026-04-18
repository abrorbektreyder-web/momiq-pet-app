import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { CreateSubscriptionDto } from './pet-store.dto';
import { PetStoreService } from './pet-store.service';

@Controller('subscriptions')
export class SubscriptionsController {
  constructor(private readonly petStoreService: PetStoreService) {}

  @Get()
  listSubscriptions(@Query('userId') userId?: string) {
    return this.petStoreService.listSubscriptions(userId);
  }

  @Post()
  createSubscription(@Body() body: CreateSubscriptionDto) {
    return this.petStoreService.createSubscription(body);
  }
}
