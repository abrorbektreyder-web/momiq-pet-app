import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { AdminUpsertProductDto } from './pet-store.dto';
import { PetStoreService } from './pet-store.service';

@Controller('admin')
export class AdminController {
  constructor(private readonly petStoreService: PetStoreService) {}

  @Get('dashboard')
  getDashboard() {
    return this.petStoreService.getAdminDashboard();
  }

  @Get('orders')
  getOrders() {
    return this.petStoreService.getAdminOrders();
  }

  @Get('products')
  getProducts() {
    return this.petStoreService.listProducts();
  }

  @Post('products')
  createProduct(@Body() body: AdminUpsertProductDto) {
    return this.petStoreService.createProduct(body);
  }

  @Patch('products/:id')
  updateProduct(@Param('id') productId: string, @Body() body: AdminUpsertProductDto) {
    return this.petStoreService.updateProduct(productId, body);
  }

  @Delete('products/:id')
  deleteProduct(@Param('id') productId: string) {
    return this.petStoreService.deleteProduct(productId);
  }

  @Post('products/reset-demo')
  resetProducts() {
    return this.petStoreService.resetProductsToDefault();
  }
}
