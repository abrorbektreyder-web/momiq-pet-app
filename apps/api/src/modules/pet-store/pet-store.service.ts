import { Injectable, NotFoundException } from '@nestjs/common';
import { AdminUpsertProductDto } from './pet-store.dto';
import {
  DeliveryType,
  Order,
  OrderStatus,
  PaymentMethod,
  PetType,
  Product,
  Subscription,
  SubscriptionInterval
} from './pet-store.types';

const productsSeed: Product[] = [
  {
    id: 'prd_cat_dry_1',
    name: 'Cat Dry Food Premium',
    category: 'Dry Food',
    petType: 'cat',
    price: 65000,
    stock: 120,
    imageUrl: 'https://placecats.com/neo/800/520',
    weight: '2kg',
    description: 'High-protein dry food for adult cats.'
  },
  {
    id: 'prd_cat_wet_1',
    name: 'Cat Wet Food Salmon',
    category: 'Wet Food',
    petType: 'cat',
    price: 18000,
    stock: 230,
    imageUrl: 'https://placecats.com/millie/800/520',
    weight: '400g',
    description: 'Wet formula with salmon and vitamins.'
  },
  {
    id: 'prd_cat_litter_1',
    name: 'Cat Litter Classic',
    category: 'Litter',
    petType: 'cat',
    price: 52000,
    stock: 78,
    imageUrl: 'https://placecats.com/bella/800/520',
    weight: '5kg',
    description: 'Dust-free litter with strong odor control.'
  },
  {
    id: 'prd_dog_dry_1',
    name: 'Dog Dry Food Active',
    category: 'Dry Food',
    petType: 'dog',
    price: 92000,
    stock: 96,
    imageUrl: 'https://placedog.net/800/520?id=4',
    weight: '3kg',
    description: 'Balanced dry food for active dogs.'
  },
  {
    id: 'prd_dog_treats_1',
    name: 'Dog Treats Mix',
    category: 'Treats',
    petType: 'dog',
    price: 26000,
    stock: 164,
    imageUrl: 'https://placedog.net/800/520?id=16',
    weight: '500g',
    description: 'Training treats with calcium support.'
  },
  {
    id: 'prd_bird_seed_1',
    name: 'Bird Seeds Natural',
    category: 'Seeds',
    petType: 'bird',
    price: 22000,
    stock: 112,
    imageUrl: 'https://loremflickr.com/800/520/parrot',
    weight: '1kg',
    description: 'Natural seed blend for daily bird nutrition.'
  }
];

@Injectable()
export class PetStoreService {
  private readonly products = [...productsSeed];
  private readonly orders: Order[] = [
    {
      id: 'ord_1001',
      userId: 'demo-user',
      petType: 'cat',
      items: [
        { productId: 'prd_cat_dry_1', qty: 1, unitPrice: 65000 },
        { productId: 'prd_cat_litter_1', qty: 1, unitPrice: 52000 }
      ],
      totalPrice: 117000,
      deliveryFee: 10000,
      finalPrice: 127000,
      status: 'delivered',
      paymentMethod: 'click',
      deliveryType: 'asap',
      address: 'Tashkent, Yunusabad',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString()
    }
  ];

  private readonly subscriptions: Subscription[] = [];

  listProducts(petType?: PetType, category?: string): Product[] {
    return this.products.filter((product) => {
      if (petType && product.petType !== petType) return false;
      if (category && product.category.toLowerCase() !== category.toLowerCase()) return false;
      return true;
    });
  }

  getHomeData(userId: string, petType: PetType) {
    const recommendations = this.products.filter((product) => product.petType === petType).slice(0, 6);
    const lastDelivered = [...this.orders]
      .filter((order) => order.userId === userId && order.status === 'delivered')
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))[0];

    return {
      selectedPet: petType,
      petPriority: ['cat', 'dog', 'bird'] as const,
      recommendations,
      reorder: lastDelivered
        ? {
            orderId: lastDelivered.id,
            finalPrice: lastDelivered.finalPrice,
            itemCount: lastDelivered.items.reduce((acc, item) => acc + item.qty, 0),
            createdAt: lastDelivered.createdAt
          }
        : null
    };
  }

  listOrders(userId?: string): Order[] {
    if (!userId) return this.orders;
    return this.orders.filter((order) => order.userId === userId);
  }

  getAdminDashboard() {
    const today = new Date().toISOString().slice(0, 10);
    const ordersToday = this.orders.filter((order) => order.createdAt.slice(0, 10) === today);
    const revenue = this.orders
      .filter((order) => order.status !== 'cancelled')
      .reduce((sum, order) => sum + order.finalPrice, 0);
    const activeUsers = new Set(this.orders.map((order) => order.userId)).size;
    const petCounts = {
      cat: this.orders.filter((order) => order.petType === 'cat').length,
      dog: this.orders.filter((order) => order.petType === 'dog').length,
      bird: this.orders.filter((order) => order.petType === 'bird').length
    };
    const totalOrders = Math.max(this.orders.length, 1);

    return {
      ordersToday: ordersToday.length,
      revenue,
      activeUsers,
      petBreakdown: {
        cat: Math.round((petCounts.cat / totalOrders) * 100),
        dog: Math.round((petCounts.dog / totalOrders) * 100),
        bird: Math.round((petCounts.bird / totalOrders) * 100)
      },
      recentOrders: this.orders.slice(0, 8)
    };
  }

  getAdminOrders() {
    return this.orders.map((order) => ({
      ...order,
      itemCount: order.items.reduce((sum, item) => sum + item.qty, 0)
    }));
  }

  createProduct(input: AdminUpsertProductDto): Product {
    const product: Product = {
      id: `prd_${input.petType}_${Date.now()}`,
      name: input.name,
      category: input.category,
      petType: input.petType,
      price: input.price,
      stock: input.stock,
      imageUrl: input.imageUrl,
      weight: input.weight,
      description: input.description
    };

    this.products.unshift(product);
    return product;
  }

  updateProduct(productId: string, input: AdminUpsertProductDto): Product {
    const product = this.products.find((current) => current.id === productId);
    if (!product) throw new NotFoundException(`Product ${productId} not found`);

    product.name = input.name;
    product.category = input.category;
    product.petType = input.petType;
    product.price = input.price;
    product.stock = input.stock;
    product.imageUrl = input.imageUrl;
    product.weight = input.weight;
    product.description = input.description;

    return product;
  }

  deleteProduct(productId: string) {
    const index = this.products.findIndex((current) => current.id === productId);
    if (index === -1) throw new NotFoundException(`Product ${productId} not found`);
    const [deleted] = this.products.splice(index, 1);
    return deleted;
  }

  resetProductsToDefault() {
    this.products.splice(0, this.products.length, ...productsSeed.map((product) => ({ ...product })));
    return this.products;
  }

  createOrder(input: {
    userId: string;
    petType: PetType;
    items: { productId: string; qty: number }[];
    deliveryType: DeliveryType;
    paymentMethod: PaymentMethod;
    address: string;
    scheduledAt?: string;
  }): Order {
    const pricedItems = input.items.map((item) => {
      const product = this.products.find((current) => current.id === item.productId);
      if (!product) throw new NotFoundException(`Product ${item.productId} not found`);
      return {
        productId: item.productId,
        qty: item.qty,
        unitPrice: product.price
      };
    });

    const totalPrice = pricedItems.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
    const deliveryFee = totalPrice >= 100000 ? 0 : 10000;
    const finalPrice = totalPrice + deliveryFee;

    const order: Order = {
      id: `ord_${Date.now()}`,
      userId: input.userId,
      petType: input.petType,
      items: pricedItems,
      totalPrice,
      deliveryFee,
      finalPrice,
      status: 'pending',
      paymentMethod: input.paymentMethod,
      deliveryType: input.deliveryType,
      address: input.address,
      scheduledAt: input.scheduledAt,
      createdAt: new Date().toISOString()
    };

    this.orders.unshift(order);
    return order;
  }

  reorder(orderId: string): Order {
    const source = this.orders.find((order) => order.id === orderId);
    if (!source) throw new NotFoundException(`Order ${orderId} not found`);

    const copy: Order = {
      ...source,
      id: `ord_${Date.now()}`,
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    this.orders.unshift(copy);
    return copy;
  }

  updateOrderStatus(orderId: string, status: OrderStatus): Order {
    const order = this.orders.find((current) => current.id === orderId);
    if (!order) throw new NotFoundException(`Order ${orderId} not found`);
    order.status = status;
    return order;
  }

  listSubscriptions(userId?: string): Subscription[] {
    if (!userId) return this.subscriptions;
    return this.subscriptions.filter((subscription) => subscription.userId === userId);
  }

  createSubscription(input: {
    userId: string;
    petType: PetType;
    interval: SubscriptionInterval;
    paymentMethod: PaymentMethod;
  }): Subscription {
    const nextDate = new Date();
    if (input.interval === '2_weeks') {
      nextDate.setDate(nextDate.getDate() + 14);
    } else {
      nextDate.setMonth(nextDate.getMonth() + 1);
    }

    const subscription: Subscription = {
      id: `sub_${Date.now()}`,
      userId: input.userId,
      petType: input.petType,
      interval: input.interval,
      status: 'active',
      paymentMethod: input.paymentMethod,
      nextOrderDate: nextDate.toISOString().slice(0, 10),
      createdAt: new Date().toISOString()
    };

    this.subscriptions.unshift(subscription);
    return subscription;
  }
}
