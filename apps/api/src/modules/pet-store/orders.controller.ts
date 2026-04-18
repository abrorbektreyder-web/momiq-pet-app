import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { CreateOrderDto, UpdateOrderStatusDto } from './pet-store.dto';
import { PetStoreService } from './pet-store.service';

@Controller('orders')
export class OrdersController {
  constructor(private readonly petStoreService: PetStoreService) {}

  @Get()
  listOrders(@Query('userId') userId?: string) {
    return this.petStoreService.listOrders(userId);
  }

  @Post()
  createOrder(@Body() body: CreateOrderDto) {
    return this.petStoreService.createOrder(body);
  }

  @Post(':id/reorder')
  reorder(@Param('id') orderId: string) {
    return this.petStoreService.reorder(orderId);
  }

  @Patch(':id/status')
  updateStatus(@Param('id') orderId: string, @Body() body: UpdateOrderStatusDto) {
    return this.petStoreService.updateOrderStatus(orderId, body.status);
  }
}
