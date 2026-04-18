export type PetType = 'cat' | 'dog' | 'bird';

export type DeliveryType = 'asap' | 'scheduled';
export type PaymentMethod = 'click' | 'payme' | 'cash';
export type OrderStatus = 'pending' | 'confirmed' | 'on_the_way' | 'delivered' | 'cancelled';
export type SubscriptionInterval = '2_weeks' | '1_month';
export type SubscriptionStatus = 'active' | 'paused' | 'cancelled';

export type Product = {
  id: string;
  name: string;
  category: string;
  petType: PetType;
  price: number;
  stock: number;
  imageUrl: string;
  weight: string;
  description: string;
};

export type OrderItem = {
  productId: string;
  qty: number;
  unitPrice: number;
};

export type Order = {
  id: string;
  userId: string;
  petType: PetType;
  items: OrderItem[];
  totalPrice: number;
  deliveryFee: number;
  finalPrice: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  deliveryType: DeliveryType;
  address: string;
  scheduledAt?: string;
  createdAt: string;
};

export type Subscription = {
  id: string;
  userId: string;
  petType: PetType;
  interval: SubscriptionInterval;
  status: SubscriptionStatus;
  nextOrderDate: string;
  paymentMethod: PaymentMethod;
  createdAt: string;
};
