import { Type } from 'class-transformer';
import {
  IsArray,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
  ValidateNested
} from 'class-validator';
import { DeliveryType, OrderStatus, PaymentMethod, PetType, SubscriptionInterval } from './pet-store.types';

class CreateOrderItemDto {
  @IsString()
  @IsNotEmpty()
  productId!: string;

  @Min(1)
  qty!: number;
}

export class CreateOrderDto {
  @IsString()
  @IsNotEmpty()
  userId!: string;

  @IsIn(['cat', 'dog', 'bird'])
  petType!: PetType;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items!: CreateOrderItemDto[];

  @IsIn(['asap', 'scheduled'])
  deliveryType!: DeliveryType;

  @IsIn(['click', 'payme', 'cash'])
  paymentMethod!: PaymentMethod;

  @IsString()
  @IsNotEmpty()
  address!: string;

  @IsOptional()
  @IsString()
  scheduledAt?: string;
}

export class UpdateOrderStatusDto {
  @IsIn(['pending', 'confirmed', 'on_the_way', 'delivered', 'cancelled'])
  status!: OrderStatus;
}

export class CreateSubscriptionDto {
  @IsString()
  @IsNotEmpty()
  userId!: string;

  @IsIn(['cat', 'dog', 'bird'])
  petType!: PetType;

  @IsIn(['2_weeks', '1_month'])
  interval!: SubscriptionInterval;

  @IsIn(['click', 'payme', 'cash'])
  paymentMethod!: PaymentMethod;
}

export class AdminUpsertProductDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsNotEmpty()
  category!: string;

  @IsIn(['cat', 'dog', 'bird'])
  petType!: PetType;

  @IsInt()
  @Min(0)
  price!: number;

  @IsInt()
  @Min(0)
  stock!: number;

  @IsString()
  @IsNotEmpty()
  imageUrl!: string;

  @IsString()
  @IsNotEmpty()
  weight!: string;

  @IsString()
  @IsNotEmpty()
  description!: string;
}
