import { Controller, Get, Query } from '@nestjs/common';
import { PetStoreService } from './pet-store.service';
import { PetType } from './pet-store.types';

@Controller('home')
export class HomeController {
  constructor(private readonly petStoreService: PetStoreService) {}

  @Get()
  getHome(@Query('userId') userId = 'demo-user', @Query('petType') petType = 'cat') {
    const normalizedPet = this.normalizePetType(petType);
    return this.petStoreService.getHomeData(userId, normalizedPet);
  }

  private normalizePetType(rawPetType: string): PetType {
    if (rawPetType === 'dog' || rawPetType === 'bird') return rawPetType;
    return 'cat';
  }
}
