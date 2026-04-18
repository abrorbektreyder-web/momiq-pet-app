import { Controller, Get, Query } from '@nestjs/common';
import { PetStoreService } from './pet-store.service';
import { PetType } from './pet-store.types';

@Controller('products')
export class ProductsController {
  constructor(private readonly petStoreService: PetStoreService) {}

  @Get()
  listProducts(@Query('petType') petType?: string, @Query('category') category?: string) {
    const normalizedPetType = this.normalizePetType(petType);
    return this.petStoreService.listProducts(normalizedPetType, category);
  }

  private normalizePetType(value?: string): PetType | undefined {
    if (!value) return undefined;
    if (value === 'cat' || value === 'dog' || value === 'bird') return value;
    return undefined;
  }
}
