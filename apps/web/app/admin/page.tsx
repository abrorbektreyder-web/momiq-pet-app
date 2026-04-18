import { AdminClient } from './admin-client';

type PetType = 'cat' | 'dog' | 'bird';
type OrderStatus = 'pending' | 'confirmed' | 'on_the_way' | 'delivered' | 'cancelled';

type Product = {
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

type Order = {
  id: string;
  userId: string;
  petType: PetType;
  totalPrice: number;
  finalPrice: number;
  status: OrderStatus;
  paymentMethod: string;
  address: string;
  createdAt: string;
  itemCount: number;
};

type DashboardData = {
  ordersToday: number;
  revenue: number;
  activeUsers: number;
  petBreakdown: Record<PetType, number>;
  recentOrders: Order[];
};

const fallbackDashboard: DashboardData = {
  ordersToday: 0,
  revenue: 0,
  activeUsers: 0,
  petBreakdown: { cat: 0, dog: 0, bird: 0 },
  recentOrders: []
};

async function getAdminData() {
  try {
    const [dashboardResponse, ordersResponse, productsResponse] = await Promise.all([
      fetch('http://localhost:4000/api/v1/admin/dashboard', { next: { revalidate: 0 } }),
      fetch('http://localhost:4000/api/v1/admin/orders', { next: { revalidate: 0 } }),
      fetch('http://localhost:4000/api/v1/admin/products', { next: { revalidate: 0 } })
    ]);

    return {
      initialDashboard: dashboardResponse.ok
        ? ((await dashboardResponse.json()) as DashboardData)
        : fallbackDashboard,
      initialOrders: ordersResponse.ok ? ((await ordersResponse.json()) as Order[]) : [],
      initialProducts: productsResponse.ok ? ((await productsResponse.json()) as Product[]) : []
    };
  } catch {
    return {
      initialDashboard: fallbackDashboard,
      initialOrders: [],
      initialProducts: []
    };
  }
}

export default async function AdminPage() {
  const { initialDashboard, initialOrders, initialProducts } = await getAdminData();
  return (
    <AdminClient
      initialDashboard={initialDashboard}
      initialOrders={initialOrders}
      initialProducts={initialProducts}
    />
  );
}
