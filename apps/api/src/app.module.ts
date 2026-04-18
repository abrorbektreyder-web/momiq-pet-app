import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HealthController } from './modules/health/health.controller';
import { AdminController } from './modules/pet-store/admin.controller';
import { HomeController } from './modules/pet-store/home.controller';
import { OrdersController } from './modules/pet-store/orders.controller';
import { ProductsController } from './modules/pet-store/products.controller';
import { SubscriptionsController } from './modules/pet-store/subscriptions.controller';
import { PetStoreService } from './modules/pet-store/pet-store.service';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true })],
  controllers: [
    HealthController,
    AdminController,
    HomeController,
    ProductsController,
    OrdersController,
    SubscriptionsController
  ],
  providers: [PetStoreService]
})
export class AppModule {}
