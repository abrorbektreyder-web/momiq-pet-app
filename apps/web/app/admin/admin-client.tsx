'use client';

import { useMemo, useState } from 'react';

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

type AdminClientProps = {
  initialDashboard: DashboardData;
  initialOrders: Order[];
  initialProducts: Product[];
};

type ProductFormState = {
  id?: string;
  name: string;
  category: string;
  petType: PetType;
  price: string;
  stock: string;
  imageUrl: string;
  imageName: string;
  weight: string;
  description: string;
};

const initialProductForm: ProductFormState = {
  name: '',
  category: 'Dry Food',
  petType: 'cat',
  price: '',
  stock: '',
  imageUrl: '',
  imageName: '',
  weight: '',
  description: ''
};

const petTypeUz: Record<PetType, string> = {
  cat: 'Mushuk',
  dog: 'It',
  bird: 'Qush'
};

const categoryUz: Record<string, string> = {
  'Dry Food': "Quruq yem",
  'Wet Food': 'Nam yem',
  Litter: 'Mushuk qumi',
  Treats: 'Gazaklar',
  Seeds: "Urug'lar",
  'Mixed feed': "Aralash yem"
};

const orderStatusUz: Record<OrderStatus, string> = {
  pending: 'Kutilmoqda',
  confirmed: 'Tasdiqlandi',
  on_the_way: "Yo'lda",
  delivered: 'Yetkazildi',
  cancelled: 'Bekor qilindi'
};

export function AdminClient({ initialDashboard, initialOrders, initialProducts }: AdminClientProps) {
  const [dashboard, setDashboard] = useState(initialDashboard);
  const [orders, setOrders] = useState(initialOrders);
  const [products, setProducts] = useState(initialProducts);
  const [productForm, setProductForm] = useState<ProductFormState>(initialProductForm);
  const [productState, setProductState] = useState('');
  const [orderState, setOrderState] = useState('');
  const [savingProduct, setSavingProduct] = useState(false);
  const [resettingProducts, setResettingProducts] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState('');
  const [editingProductId, setEditingProductId] = useState('');

  const stats = useMemo(
    () => [
      { title: 'Bugungi buyurtmalar', value: dashboard.ordersToday.toString() },
      { title: 'Jami savdo', value: `${dashboard.revenue.toLocaleString()} UZS` },
      { title: 'Faol mijozlar', value: dashboard.activeUsers.toString() },
      { title: 'Mushuk ulushi', value: `${dashboard.petBreakdown.cat}%` },
      { title: 'It ulushi', value: `${dashboard.petBreakdown.dog}%` },
      { title: 'Qush ulushi', value: `${dashboard.petBreakdown.bird}%` }
    ],
    [dashboard]
  );

  async function refreshAdminData() {
    const [dashboardResponse, ordersResponse, productsResponse] = await Promise.all([
      fetch('http://localhost:4000/api/v1/admin/dashboard'),
      fetch('http://localhost:4000/api/v1/admin/orders'),
      fetch('http://localhost:4000/api/v1/admin/products')
    ]);

    if (dashboardResponse.ok) {
      setDashboard((await dashboardResponse.json()) as DashboardData);
    }
    if (ordersResponse.ok) {
      setOrders((await ordersResponse.json()) as Order[]);
    }
    if (productsResponse.ok) {
      setProducts((await productsResponse.json()) as Product[]);
    }
  }

  async function handleOrderStatusChange(orderId: string, status: OrderStatus) {
    try {
      setUpdatingOrderId(orderId);
      setOrderState('');
      const response = await fetch(`http://localhost:4000/api/v1/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });

      if (!response.ok) {
        setOrderState("Buyurtma holati yangilanmadi.");
        return;
      }

      await refreshAdminData();
      setOrderState(`Buyurtma yangilandi: ${orderId}`);
    } catch {
      setOrderState("Server bilan bog'lanib bo'lmadi.");
    } finally {
      setUpdatingOrderId('');
    }
  }

  async function handleProductSubmit() {
    if (
      !productForm.name.trim() ||
      !productForm.imageUrl ||
      !productForm.weight.trim() ||
      !productForm.description.trim() ||
      !productForm.price ||
      !productForm.stock
    ) {
      setProductState("Mahsulot formasi to'liq to'ldirilmagan.");
      return;
    }

    try {
      setSavingProduct(true);
      setProductState('');

      const payload = {
        name: productForm.name.trim(),
        category: productForm.category,
        petType: productForm.petType,
        price: Number(productForm.price),
        stock: Number(productForm.stock),
        imageUrl: productForm.imageUrl.trim(),
        weight: productForm.weight.trim(),
        description: productForm.description.trim()
      };

      const response = await fetch(
        productForm.id
          ? `http://localhost:4000/api/v1/admin/products/${productForm.id}`
          : 'http://localhost:4000/api/v1/admin/products',
        {
          method: productForm.id ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        }
      );

      if (!response.ok) {
        setProductState("Mahsulot saqlanmadi.");
        return;
      }

      await refreshAdminData();
      setProductForm(initialProductForm);
      setEditingProductId('');
      setProductState(productForm.id ? 'Mahsulot yangilandi.' : "Yangi mahsulot qo'shildi.");
    } catch {
      setProductState("Server bilan bog'lanib bo'lmadi.");
    } finally {
      setSavingProduct(false);
    }
  }

  async function handleDeleteProduct(productId: string) {
    try {
      setProductState('');
      const response = await fetch(`http://localhost:4000/api/v1/admin/products/${productId}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        setProductState("Mahsulot o'chirilmadi.");
        return;
      }

      await refreshAdminData();
      if (productForm.id === productId) {
        setProductForm(initialProductForm);
        setEditingProductId('');
      }
      setProductState("Mahsulot o'chirildi.");
    } catch {
      setProductState("Server bilan bog'lanib bo'lmadi.");
    }
  }

  async function handleResetProducts() {
    try {
      setResettingProducts(true);
      setProductState('');
      const response = await fetch('http://localhost:4000/api/v1/admin/products/reset-demo', {
        method: 'POST'
      });
      if (!response.ok) {
        setProductState('Demo mahsulotlarni tiklab bo\'lmadi.');
        return;
      }
      await refreshAdminData();
      setProductForm(initialProductForm);
      setEditingProductId('');
      setProductState('Demo mahsulotlar tiklandi.');
    } catch {
      setProductState("Server bilan bog'lanib bo'lmadi.");
    } finally {
      setResettingProducts(false);
    }
  }

  function startEditProduct(product: Product) {
    setEditingProductId(product.id);
    setProductForm({
      id: product.id,
      name: product.name,
      category: product.category,
      petType: product.petType,
      price: String(product.price),
      stock: String(product.stock),
      imageUrl: product.imageUrl,
      imageName: '',
      weight: product.weight,
      description: product.description
    });
    setProductState(`Tahrirlash rejimi: ${product.name}`);
  }

  function resetForm() {
    setProductForm(initialProductForm);
    setEditingProductId('');
    setProductState('Tahrirlash bekor qilindi.');
  }

  function handleImageUpload(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setProductState('Faqat rasm fayl yuklash mumkin.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== 'string') return;
      setProductForm((current) => ({
        ...current,
        imageUrl: result,
        imageName: file.name
      }));
      setProductState(`Rasm yuklandi: ${file.name}`);
    };
    reader.onerror = () => {
      setProductState("Rasmni o'qib bo'lmadi. Qayta urinib ko'ring.");
    };
    reader.readAsDataURL(file);
  }

  return (
    <main className="mx-auto w-full max-w-7xl overflow-x-hidden px-5 py-8 md:px-8 md:py-12">
      <section className="mb-6">
        <p className="text-xs uppercase text-[#7be495]">Admin panel</p>
        <h1 className="mt-2 text-3xl font-semibold md:text-5xl">Boshqaruv markazi</h1>
        <p className="mt-3 max-w-2xl text-sm text-[#d8def8] md:text-base">
          Buyurtmalar, savdo va mahsulotlar shu yerda boshqariladi.
        </p>
      </section>

      <section className="mb-6 grid gap-4 md:grid-cols-3">
        {stats.map((item) => (
          <article key={item.title} className="glass min-w-0 p-5">
            <p className="text-sm text-[#a4afcf]">{item.title}</p>
            <h2 className="mt-3 break-words text-2xl font-semibold">{item.value}</h2>
          </article>
        ))}
      </section>

      <section className="mb-6 grid gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        <section className="glass min-w-0 p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-semibold">Buyurtmalar</h2>
            <span className="text-sm text-[#a4afcf]">{orders.length} ta buyurtma</span>
          </div>

          <div className="space-y-3">
            {orders.map((order) => (
              <div key={order.id} className="rounded-md border border-white/10 p-4">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0">
                    <p className="font-semibold">{order.id}</p>
                    <p className="mt-1 text-sm text-[#a4afcf]">{order.address}</p>
                    <p className="mt-1 text-sm text-[#a4afcf]">
                      {order.itemCount} ta mahsulot, {order.finalPrice.toLocaleString()} UZS
                    </p>
                    <p className="mt-1 text-sm text-[#a4afcf]">
                      To'lov: {order.paymentMethod === 'cash' ? 'Naqd' : order.paymentMethod}
                    </p>
                  </div>

                  <div className="w-full lg:max-w-[220px]">
                    <select
                      value={order.status}
                      onChange={(event) => handleOrderStatusChange(order.id, event.target.value as OrderStatus)}
                      disabled={updatingOrderId === order.id}
                      className="w-full rounded-md border border-white/15 bg-[#0d1320] px-3 py-2 text-white outline-none"
                    >
                      <option value="pending">{orderStatusUz.pending}</option>
                      <option value="confirmed">{orderStatusUz.confirmed}</option>
                      <option value="on_the_way">{orderStatusUz.on_the_way}</option>
                      <option value="delivered">{orderStatusUz.delivered}</option>
                      <option value="cancelled">{orderStatusUz.cancelled}</option>
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {orderState ? <p className="mt-4 text-sm text-[#7be495]">{orderState}</p> : null}
        </section>

        <section className="glass min-w-0 p-5">
          <h2 className="text-2xl font-semibold">
            {productForm.id ? 'Mahsulotni tahrirlash' : "Yangi mahsulot qo'shish"}
          </h2>
          <p className="mt-2 text-sm text-[#a4afcf]">
            {productForm.id
              ? "Tanlangan mahsulot ma'lumotlarini yangilang."
              : "Yangi mahsulot ma'lumotlarini kiriting."}
          </p>

          <div className="mt-4 space-y-3">
            <label className="block text-sm">
              <span className="mb-1 block text-[#a4afcf]">Mahsulot nomi</span>
              <input
                value={productForm.name}
                onChange={(event) => setProductForm((current) => ({ ...current, name: event.target.value }))}
                placeholder="Mahsulot nomi"
                className="w-full rounded-md border border-white/15 bg-[#0d1320] px-3 py-2 text-white outline-none"
              />
            </label>

            <div className="grid gap-3 md:grid-cols-2">
              <label className="block text-sm">
                <span className="mb-1 block text-[#a4afcf]">Kategoriya</span>
                <select
                  value={productForm.category}
                  onChange={(event) => setProductForm((current) => ({ ...current, category: event.target.value }))}
                  className="w-full rounded-md border border-white/15 bg-[#0d1320] px-3 py-2 text-white outline-none"
                >
                  <option value="Dry Food">Quruq yem</option>
                  <option value="Wet Food">Nam yem</option>
                  <option value="Litter">Mushuk qumi</option>
                  <option value="Treats">Gazaklar</option>
                  <option value="Seeds">Urug'lar</option>
                  <option value="Mixed feed">Aralash yem</option>
                </select>
              </label>

              <label className="block text-sm">
                <span className="mb-1 block text-[#a4afcf]">Hayvon turi</span>
                <select
                  value={productForm.petType}
                  onChange={(event) => setProductForm((current) => ({ ...current, petType: event.target.value as PetType }))}
                  className="w-full rounded-md border border-white/15 bg-[#0d1320] px-3 py-2 text-white outline-none"
                >
                  <option value="cat">Mushuk</option>
                  <option value="dog">It</option>
                  <option value="bird">Qush</option>
                </select>
              </label>
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              <label className="block text-sm">
                <span className="mb-1 block text-[#a4afcf]">Narx</span>
                <input
                  value={productForm.price}
                  onChange={(event) => setProductForm((current) => ({ ...current, price: event.target.value.replace(/\D/g, '') }))}
                  placeholder="65000"
                  className="w-full rounded-md border border-white/15 bg-[#0d1320] px-3 py-2 text-white outline-none"
                />
              </label>

              <label className="block text-sm">
                <span className="mb-1 block text-[#a4afcf]">Ombordagi soni</span>
                <input
                  value={productForm.stock}
                  onChange={(event) => setProductForm((current) => ({ ...current, stock: event.target.value.replace(/\D/g, '') }))}
                  placeholder="120"
                  className="w-full rounded-md border border-white/15 bg-[#0d1320] px-3 py-2 text-white outline-none"
                />
              </label>

              <label className="block text-sm">
                <span className="mb-1 block text-[#a4afcf]">Og'irligi</span>
                <input
                  value={productForm.weight}
                  onChange={(event) => setProductForm((current) => ({ ...current, weight: event.target.value }))}
                  placeholder="2kg"
                  className="w-full rounded-md border border-white/15 bg-[#0d1320] px-3 py-2 text-white outline-none"
                />
              </label>
            </div>

            <label className="block text-sm">
              <span className="mb-1 block text-[#a4afcf]">Rasm yuklash</span>
              <div className="rounded-md border border-white/15 bg-[#0d1320] p-3">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(event) => handleImageUpload(event.target.files?.[0])}
                  className="block w-full text-sm text-[#d8def8] file:mr-4 file:rounded-md file:border-0 file:bg-[#7be495] file:px-3 file:py-2 file:font-semibold file:text-[#07101b]"
                />
                <p className="mt-2 text-xs text-[#a4afcf]">
                  {productForm.imageName
                    ? `Tanlangan fayl: ${productForm.imageName}`
                    : "Rasm tanlang (jpg, png, webp)."}
                </p>
              </div>
            </label>

            {productForm.imageUrl ? (
              <div className="overflow-hidden rounded-md border border-white/15">
                <img
                  src={productForm.imageUrl}
                  alt="Yuklangan rasm"
                  className="h-44 w-full object-cover"
                  loading="lazy"
                />
              </div>
            ) : null}

            <label className="block text-sm">
              <span className="mb-1 block text-[#a4afcf]">Tavsif</span>
              <textarea
                value={productForm.description}
                onChange={(event) => setProductForm((current) => ({ ...current, description: event.target.value }))}
                placeholder="Mahsulot haqida qisqa ma'lumot"
                rows={4}
                className="w-full rounded-md border border-white/15 bg-[#0d1320] px-3 py-2 text-white outline-none"
              />
            </label>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleProductSubmit}
                disabled={savingProduct}
                className="rounded-md bg-[#7be495] px-4 py-3 text-sm font-semibold text-[#07101b] disabled:opacity-60"
              >
                {savingProduct
                  ? 'Saqlanmoqda...'
                  : productForm.id
                    ? "O'zgarishlarni saqlash"
                    : "Mahsulot qo'shish"}
              </button>

              {productForm.id ? (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-md border border-white/20 px-4 py-3 text-sm"
                >
                  Bekor qilish
                </button>
              ) : null}
              <button
                type="button"
                onClick={handleResetProducts}
                disabled={resettingProducts}
                className="rounded-md border border-white/20 px-4 py-3 text-sm disabled:opacity-60"
              >
                {resettingProducts ? 'Tiklanmoqda...' : 'Demo mahsulotlarni tiklash'}
              </button>
            </div>

            {productState ? <p className="text-sm text-[#7be495]">{productState}</p> : null}
          </div>
        </section>
      </section>

      <section className="glass p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-semibold">Mahsulotlar</h2>
          <span className="text-sm text-[#a4afcf]">{products.length} ta mahsulot</span>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => (
            <article
              key={product.id}
              className={`overflow-hidden rounded-md border ${
                editingProductId === product.id ? 'border-[#7be495]' : 'border-white/10'
              }`}
            >
              <div className="h-40 w-full">
                <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" loading="lazy" />
              </div>

              <div className="p-4">
                <p className="text-xs uppercase text-[#a4afcf]">{petTypeUz[product.petType]}</p>
                <h3 className="mt-2 text-lg font-semibold">{product.name}</h3>
                <p className="mt-2 text-sm text-[#a4afcf]">{categoryUz[product.category] ?? product.category}</p>
                <p className="mt-1 text-sm text-[#a4afcf]">Ombor: {product.stock}</p>
                <p className="mt-1 text-sm text-[#a4afcf]">Narx: {product.price.toLocaleString()} UZS</p>
                <p className="mt-1 text-sm text-[#a4afcf]">Og'irligi: {product.weight}</p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => startEditProduct(product)}
                    className="rounded-md border border-white/20 px-3 py-2 text-sm"
                  >
                    Tahrirlash
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteProduct(product.id)}
                    className="rounded-md border border-[#ff8a8a]/40 px-3 py-2 text-sm text-[#ff8a8a]"
                  >
                    O'chirish
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
