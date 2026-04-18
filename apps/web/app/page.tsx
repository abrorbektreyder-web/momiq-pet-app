import { HomeClient } from './components/home-client';

type PetType = 'cat' | 'dog' | 'bird';

type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  weight: string;
  imageUrl?: string;
};

type HomeApiResponse = {
  selectedPet: PetType;
  petPriority: PetType[];
  recommendations: Product[];
  reorder: null | {
    orderId: string;
    finalPrice: number;
    itemCount: number;
    createdAt: string;
  };
};

const fallbackHomeData: HomeApiResponse = {
  selectedPet: 'cat',
  petPriority: ['cat', 'dog', 'bird'],
  recommendations: [],
  reorder: {
    orderId: 'ord_1001',
    finalPrice: 127000,
    itemCount: 2,
    createdAt: '2026-04-10T10:00:00.000Z'
  }
};

const fallbackProducts: Product[] = [
  {
    id: 'prd_cat_dry_1',
    name: 'Cat Dry Food Premium',
    category: 'Dry Food',
    price: 65000,
    stock: 120,
    weight: '2kg'
  },
  {
    id: 'prd_cat_wet_1',
    name: 'Cat Wet Food Salmon',
    category: 'Wet Food',
    price: 18000,
    stock: 230,
    weight: '400g'
  },
  {
    id: 'prd_cat_litter_1',
    name: 'Cat Litter Classic',
    category: 'Litter',
    price: 52000,
    stock: 78,
    weight: '5kg'
  }
];

async function getInitialData() {
  try {
    const [homeResponse, productsResponse] = await Promise.all([
      fetch('http://localhost:4000/api/v1/home?userId=demo-user&petType=cat', { next: { revalidate: 0 } }),
      fetch('http://localhost:4000/api/v1/products?petType=cat', { next: { revalidate: 0 } })
    ]);

    return {
      initialHomeData: homeResponse.ok ? ((await homeResponse.json()) as HomeApiResponse) : fallbackHomeData,
      initialProducts: productsResponse.ok ? ((await productsResponse.json()) as Product[]) : fallbackProducts
    };
  } catch {
    return {
      initialHomeData: fallbackHomeData,
      initialProducts: fallbackProducts
    };
  }
}

export default async function HomePage() {
  const { initialHomeData, initialProducts } = await getInitialData();
  return <HomeClient initialHomeData={initialHomeData} initialProducts={initialProducts} />;
}
