'use client';

import { useEffect, useMemo, useState } from 'react';

type PetType = 'cat' | 'dog' | 'bird';
type DeliveryType = 'asap' | 'scheduled';
type PaymentMethod = 'click' | 'payme' | 'cash';
type SubscriptionInterval = '2_weeks' | '1_month';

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

type HomeClientProps = {
  initialHomeData: HomeApiResponse;
  initialProducts: Product[];
};

type ActionState = {
  type: 'idle' | 'success' | 'error';
  message: string;
};

type PaymentFormState = {
  cardNumber: string;
  cardHolder: string;
  expiry: string;
  cvv: string;
};

const petImages: Record<PetType, { title: string; subtitle: string; imageUrl: string }> = {
  cat: {
    title: 'Mushuk',
    subtitle: "Asosiy segment: quruq yem va mushuk qumi",
    imageUrl: 'https://images.unsplash.com/photo-1519052537078-e6302a4968d4?w=1400&q=80&auto=format&fit=crop'
  },
  dog: {
    title: 'It',
    subtitle: "Quruq yem, nam yem va gazaklar",
    imageUrl: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=1400&q=80&auto=format&fit=crop'
  },
  bird: {
    title: 'Qush',
    subtitle: "Urug'lar va aralash yem",
    imageUrl: 'https://images.unsplash.com/photo-1444464666168-49d633b86797?w=1400&q=80&auto=format&fit=crop'
  }
};

const productImageById: Record<string, string> = {
  prd_cat_dry_1: 'https://images.unsplash.com/photo-1519052537078-e6302a4968d4?w=1400&q=80&auto=format&fit=crop',
  prd_cat_wet_1: 'https://images.unsplash.com/photo-1596854407944-bf87f6fdd49e?w=1400&q=80&auto=format&fit=crop',
  prd_cat_litter_1: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=1400&q=80&auto=format&fit=crop',
  prd_dog_dry_1: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=1400&q=80&auto=format&fit=crop',
  prd_dog_treats_1: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=1400&q=80&auto=format&fit=crop',
  prd_bird_seed_1: 'https://images.unsplash.com/photo-1444464666168-49d633b86797?w=1400&q=80&auto=format&fit=crop'
};

const productNameUzById: Record<string, string> = {
  prd_cat_dry_1: 'Mushuk uchun quruq yem Premium',
  prd_cat_wet_1: 'Mushuk uchun nam yem (losos)',
  prd_cat_litter_1: 'Mushuk qumi Classic',
  prd_dog_dry_1: 'It uchun quruq yem Active',
  prd_dog_treats_1: 'It uchun gazaklar aralashmasi',
  prd_bird_seed_1: "Qushlar uchun tabiiy urug'lar"
};

const categoryUz: Record<string, string> = {
  'Dry Food': 'Quruq yem',
  'Wet Food': 'Nam yem',
  Litter: 'Mushuk qumi',
  Treats: 'Gazaklar',
  Seeds: "Urug'lar",
  'Mixed feed': 'Aralash yem'
};

const initialActionState: ActionState = { type: 'idle', message: '' };
const initialPaymentForm: PaymentFormState = {
  cardNumber: '',
  cardHolder: '',
  expiry: '',
  cvv: ''
};

export function HomeClient({ initialHomeData, initialProducts }: HomeClientProps) {
  const [selectedPet, setSelectedPet] = useState<PetType>(initialHomeData.selectedPet);
  const [homeData, setHomeData] = useState<HomeApiResponse>(initialHomeData);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [address, setAddress] = useState('Toshkent, Yunusobod');
  const [deliveryType, setDeliveryType] = useState<DeliveryType>('asap');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('click');
  const [scheduledAt, setScheduledAt] = useState('Bugun 18:00');
  const [subscriptionInterval, setSubscriptionInterval] = useState<SubscriptionInterval>('1_month');
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [orderLoading, setOrderLoading] = useState(false);
  const [reorderLoading, setReorderLoading] = useState(false);
  const [subscriptionLoading, setSubscriptionLoading] = useState(false);
  const [paymentSheetOpen, setPaymentSheetOpen] = useState(false);
  const [paymentForm, setPaymentForm] = useState<PaymentFormState>(initialPaymentForm);
  const [paymentError, setPaymentError] = useState('');
  const [orderState, setOrderState] = useState<ActionState>(initialActionState);
  const [reorderState, setReorderState] = useState<ActionState>(initialActionState);
  const [subscriptionState, setSubscriptionState] = useState<ActionState>(initialActionState);

  useEffect(() => {
    let active = true;

    async function loadPetData() {
      try {
        setCatalogLoading(true);
        const [homeResponse, productsResponse] = await Promise.all([
          fetch(`http://localhost:4000/api/v1/home?userId=demo-user&petType=${selectedPet}`),
          fetch(`http://localhost:4000/api/v1/products?petType=${selectedPet}`)
        ]);

        if (!active) return;

        if (homeResponse.ok) {
          const homePayload = (await homeResponse.json()) as HomeApiResponse;
          setHomeData(homePayload);
        }

        if (productsResponse.ok) {
          const productPayload = (await productsResponse.json()) as Product[];
          setProducts(productPayload);
        }
      } finally {
        if (active) {
          setCatalogLoading(false);
          setCart({});
          setOrderState(initialActionState);
          setReorderState(initialActionState);
          setSubscriptionState(initialActionState);
        }
      }
    }

    loadPetData();
    return () => {
      active = false;
    };
  }, [selectedPet]);

  const productMap = useMemo(() => new Map(products.map((product) => [product.id, product])), [products]);

  const cartItems = useMemo(
    () =>
      Object.entries(cart)
        .map(([productId, qty]) => {
          const product = productMap.get(productId);
          if (!product || qty <= 0) return null;
          return { product, qty };
        })
        .filter((item): item is { product: Product; qty: number } => item !== null),
    [cart, productMap]
  );

  const subtotal = cartItems.reduce((sum, item) => sum + item.product.price * item.qty, 0);
  const deliveryFee = subtotal === 0 ? 0 : subtotal >= 100000 ? 0 : 10000;
  const total = subtotal + deliveryFee;
  const isCardPayment = paymentMethod === 'click' || paymentMethod === 'payme';
  const cardBrand = getCardBrand(paymentForm.cardNumber);
  const previewCardNumber = formatCardNumber(paymentForm.cardNumber || '8600123412341234');
  const previewCardHolder = paymentForm.cardHolder.trim() || 'KARTA EGASI';
  const previewExpiry = paymentForm.expiry || 'MM/YY';

  function addToCart(productId: string) {
    setCart((current) => ({ ...current, [productId]: (current[productId] ?? 0) + 1 }));
  }

  function updateQty(productId: string, nextQty: number) {
    setCart((current) => {
      if (nextQty <= 0) {
        const copy = { ...current };
        delete copy[productId];
        return copy;
      }
      return { ...current, [productId]: nextQty };
    });
  }

  async function submitOrder() {
    try {
      setOrderLoading(true);
      setOrderState(initialActionState);

      const response = await fetch('http://localhost:4000/api/v1/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'demo-user',
          petType: selectedPet,
          items: cartItems.map((item) => ({ productId: item.product.id, qty: item.qty })),
          deliveryType,
          paymentMethod,
          address,
          scheduledAt: deliveryType === 'scheduled' ? scheduledAt : undefined
        })
      });

      if (!response.ok) {
        setOrderState({ type: 'error', message: "Buyurtma yuborilmadi. Yana bir marta urinib ko'ring." });
        return false;
      }

      const data = (await response.json()) as { id: string; finalPrice: number };
      setOrderState({
        type: 'success',
        message: `Buyurtma qabul qilindi: ${data.id}. Jami ${data.finalPrice.toLocaleString()} UZS`
      });
      setCart({});
      setPaymentSheetOpen(false);
      setPaymentForm(initialPaymentForm);
      setPaymentError('');
      return true;
    } catch {
      setOrderState({ type: 'error', message: "Server bilan bog'lanib bo'lmadi." });
      return false;
    } finally {
      setOrderLoading(false);
    }
  }

  async function handleOrder() {
    if (cartItems.length === 0) {
      setOrderState({ type: 'error', message: "Avval savatga mahsulot qo'shing." });
      return;
    }

    if (!address.trim()) {
      setOrderState({ type: 'error', message: 'Yetkazib berish manzilini kiriting.' });
      return;
    }

    if (isCardPayment) {
      setOrderState(initialActionState);
      setPaymentError('');
      setPaymentSheetOpen(true);
      return;
    }

    await submitOrder();
  }

  async function handleReorder() {
    if (!homeData.reorder?.orderId) {
      setReorderState({ type: 'error', message: "Qayta buyurtma uchun oxirgi buyurtma topilmadi." });
      return;
    }

    try {
      setReorderLoading(true);
      setReorderState(initialActionState);

      const response = await fetch(`http://localhost:4000/api/v1/orders/${homeData.reorder.orderId}/reorder`, {
        method: 'POST'
      });

      if (!response.ok) {
        setReorderState({ type: 'error', message: "Qayta buyurtma yuborilmadi." });
        return;
      }

      const data = (await response.json()) as { id: string };
      setReorderState({ type: 'success', message: `Qayta buyurtma yuborildi: ${data.id}` });
    } catch {
      setReorderState({ type: 'error', message: "Server bilan bog'lanib bo'lmadi." });
    } finally {
      setReorderLoading(false);
    }
  }

  async function handleSubscription() {
    try {
      setSubscriptionLoading(true);
      setSubscriptionState(initialActionState);

      const response = await fetch('http://localhost:4000/api/v1/subscriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'demo-user',
          petType: selectedPet,
          interval: subscriptionInterval,
          paymentMethod
        })
      });

      if (!response.ok) {
        setSubscriptionState({ type: 'error', message: "Obuna yoqilmadi." });
        return;
      }

      const data = (await response.json()) as { nextOrderDate: string };
      setSubscriptionState({
        type: 'success',
        message: `Obuna yoqildi. Keyingi buyurtma sanasi: ${data.nextOrderDate}`
      });
    } catch {
      setSubscriptionState({ type: 'error', message: "Server bilan bog'lanib bo'lmadi." });
    } finally {
      setSubscriptionLoading(false);
    }
  }

  async function handleCardPaymentSubmit() {
    const digits = paymentForm.cardNumber.replace(/\D/g, '');
    const cvvDigits = paymentForm.cvv.replace(/\D/g, '');
    const expiry = paymentForm.expiry;

    if (digits.length < 16) {
      setPaymentError("Karta raqami to'liq kiritilmadi.");
      return;
    }

    if (!paymentForm.cardHolder.trim()) {
      setPaymentError("Karta egasi ismini kiriting.");
      return;
    }

    if (!/^\d{2}\/\d{2}$/.test(expiry) || isExpired(expiry)) {
      setPaymentError("Karta amal muddati noto'g'ri.");
      return;
    }

    if (cvvDigits.length < 3) {
      setPaymentError("CVV kodini to'liq kiriting.");
      return;
    }

    setPaymentError('');
    await submitOrder();
  }

  function updatePaymentField(field: keyof PaymentFormState, value: string) {
    if (field === 'cardNumber') {
      setPaymentForm((current) => ({ ...current, cardNumber: formatCardNumber(value) }));
      return;
    }

    if (field === 'expiry') {
      setPaymentForm((current) => ({ ...current, expiry: formatExpiry(value) }));
      return;
    }

    if (field === 'cvv') {
      setPaymentForm((current) => ({ ...current, cvv: value.replace(/\D/g, '').slice(0, 4) }));
      return;
    }

    setPaymentForm((current) => ({ ...current, [field]: value }));
  }

  return (
    <main className="mx-auto max-w-7xl px-5 py-8 md:px-8 md:py-12">
      <section className="mb-6">
        <div className="mb-3 flex flex-wrap gap-2">
          {homeData.petPriority.map((pet) => (
            <button
              key={pet}
              type="button"
              onClick={() => setSelectedPet(pet)}
              className={`rounded-md border px-4 py-2 text-sm font-semibold transition ${
                selectedPet === pet
                  ? 'border-[#7be495] bg-[#7be495] text-[#09111b]'
                  : 'border-white/20 text-white hover:border-[#7be495]/60'
              }`}
            >
              {petImages[pet].title}
            </button>
          ))}
        </div>
        <p className="text-xs uppercase text-[#a4afcf]">O'zbekistonda uy hayvoni yemi yetkazib berish</p>
        <h1 className="mt-2 text-3xl font-semibold md:text-5xl">3 qadamda buyurtma</h1>
        <p className="mt-3 max-w-2xl text-sm text-[#d8def8] md:text-base">
          Hayvonni tanlang, mahsulotni savatga qo'shing, manzilni kiriting va buyurtmani yuboring.
        </p>
      </section>

      <section className="mb-6 grid gap-4 md:grid-cols-3">
        {homeData.petPriority.map((pet) => {
          const petData = petImages[pet];
          return (
            <button
              key={pet}
              type="button"
              onClick={() => setSelectedPet(pet)}
              className={`overflow-hidden rounded-lg border text-left transition ${
                selectedPet === pet ? 'border-[#7be495]' : 'border-white/15 hover:border-white/35'
              }`}
            >
              <div className="h-44 w-full">
                <img src={petData.imageUrl} alt={petData.title} className="h-full w-full object-cover" loading="lazy" />
              </div>
              <div className="p-4">
                <p className="text-xs uppercase text-[#a4afcf]">Hayvon turi</p>
                <h2 className="mt-2 text-2xl font-semibold">{petData.title}</h2>
                <p className="mt-2 text-sm text-[#d8def8]">{petData.subtitle}</p>
              </div>
            </button>
          );
        })}
      </section>

      <section className="mb-6 grid gap-4 lg:grid-cols-[1.35fr_0.9fr]">
        <div>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold">{petImages[selectedPet].title} uchun mahsulotlar</h2>
              <p className="mt-1 text-sm text-[#a4afcf]">
                {catalogLoading ? 'Yuklanmoqda...' : `${products.length} ta mahsulot tayyor`}
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {products.map((item) => {
              const productImage = productImageById[item.id] ?? item.imageUrl;
              const qty = cart[item.id] ?? 0;
              return (
                <article key={item.id} className="glass overflow-hidden p-0">
                  <div className="h-44 w-full">
                    {productImage ? (
                      <img src={productImage} alt={item.name} className="h-full w-full object-cover" loading="lazy" />
                    ) : (
                      <div className="h-full w-full bg-[#101827]" />
                    )}
                  </div>
                  <div className="p-4">
                    <p className="text-xs uppercase text-[#a4afcf]">{categoryUz[item.category] ?? item.category}</p>
                    <h3 className="mt-2 text-lg font-semibold">{productNameUzById[item.id] ?? item.name}</h3>
                    <p className="mt-2 text-sm text-[#d8def8]">Og'irligi: {item.weight}</p>
                    <p className="mt-1 text-sm text-[#d8def8]">Omborda: {item.stock}</p>
                    <p className="mt-3 text-base font-semibold text-[#7be495]">{item.price.toLocaleString()} UZS</p>
                    <div className="mt-4 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => addToCart(item.id)}
                        className="rounded-md bg-[#7be495] px-3 py-2 text-sm font-semibold text-[#08111b]"
                      >
                        Savatga qo'shish
                      </button>
                      {qty > 0 ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, qty - 1)}
                            className="rounded-md border border-white/20 px-3 py-2 text-sm"
                          >
                            -
                          </button>
                          <span className="min-w-6 text-center text-sm">{qty}</span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, qty + 1)}
                            className="rounded-md border border-white/20 px-3 py-2 text-sm"
                          >
                            +
                          </button>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          <section className="glass p-5">
            <h2 className="text-2xl font-semibold">Savat</h2>
            <div className="mt-4 space-y-3">
              {cartItems.length === 0 ? (
                <p className="text-sm text-[#a4afcf]">Savat hozircha bo'sh.</p>
              ) : (
                cartItems.map((item) => (
                  <div key={item.product.id} className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
                    <div>
                      <p className="font-medium">{productNameUzById[item.product.id] ?? item.product.name}</p>
                      <p className="text-sm text-[#a4afcf]">{item.qty} x {item.product.price.toLocaleString()} UZS</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => updateQty(item.product.id, 0)}
                      className="rounded-md border border-white/20 px-2 py-1 text-xs"
                    >
                      Olib tashlash
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Mahsulotlar</span>
                <span>{subtotal.toLocaleString()} UZS</span>
              </div>
              <div className="flex justify-between">
                <span>Yetkazib berish</span>
                <span>{deliveryFee.toLocaleString()} UZS</span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#7be495]">
                <span>Jami</span>
                <span>{total.toLocaleString()} UZS</span>
              </div>
            </div>
          </section>

          <section className="glass p-5">
            <h2 className="text-2xl font-semibold">Buyurtmani yakunlash</h2>
            <div className="mt-4 space-y-3">
              <label className="block text-sm">
                <span className="mb-1 block text-[#a4afcf]">Manzil</span>
                <input
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  className="w-full rounded-md border border-white/15 bg-[#0d1320] px-3 py-2 text-white outline-none"
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1 block text-[#a4afcf]">Yetkazish turi</span>
                <select
                  value={deliveryType}
                  onChange={(event) => setDeliveryType(event.target.value as DeliveryType)}
                  className="w-full rounded-md border border-white/15 bg-[#0d1320] px-3 py-2 text-white outline-none"
                >
                  <option value="asap">Tezroq</option>
                  <option value="scheduled">Belgilangan vaqtda</option>
                </select>
              </label>
              {deliveryType === 'scheduled' ? (
                <label className="block text-sm">
                  <span className="mb-1 block text-[#a4afcf]">Vaqt</span>
                  <input
                    value={scheduledAt}
                    onChange={(event) => setScheduledAt(event.target.value)}
                    className="w-full rounded-md border border-white/15 bg-[#0d1320] px-3 py-2 text-white outline-none"
                  />
                </label>
              ) : null}
              <label className="block text-sm">
                <span className="mb-1 block text-[#a4afcf]">To'lov turi</span>
                <select
                  value={paymentMethod}
                  onChange={(event) => setPaymentMethod(event.target.value as PaymentMethod)}
                  className="w-full rounded-md border border-white/15 bg-[#0d1320] px-3 py-2 text-white outline-none"
                >
                  <option value="click">Click</option>
                  <option value="payme">Payme</option>
                  <option value="cash">Naqd</option>
                </select>
              </label>
              <button
                type="button"
                onClick={handleOrder}
                disabled={orderLoading}
                className="w-full rounded-md bg-[#7be495] px-4 py-3 text-sm font-semibold text-[#07101b] disabled:opacity-60"
              >
                {orderLoading ? 'Yuborilmoqda...' : 'Buyurtma berish'}
              </button>
              {orderState.message ? (
                <p className={`text-sm ${orderState.type === 'success' ? 'text-[#7be495]' : 'text-[#ff8a8a]'}`}>
                  {orderState.message}
                </p>
              ) : null}
            </div>
          </section>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <section className="glass p-5">
          <h2 className="text-2xl font-semibold">1 bosishda qayta buyurtma</h2>
          {homeData.reorder ? (
            <div className="mt-3 text-sm text-[#d8def8]">
              <p>Oxirgi buyurtma: {homeData.reorder.orderId}</p>
              <p>Mahsulotlar soni: {homeData.reorder.itemCount}</p>
              <p>Jami: {homeData.reorder.finalPrice.toLocaleString()} UZS</p>
            </div>
          ) : (
            <p className="mt-3 text-sm text-[#a4afcf]">Bu foydalanuvchi uchun tayyor buyurtma topilmadi.</p>
          )}
          <button
            type="button"
            onClick={handleReorder}
            disabled={reorderLoading}
            className="mt-4 w-full rounded-md border border-[#7be495]/50 px-4 py-3 text-sm font-semibold text-[#7be495] disabled:opacity-60"
          >
            {reorderLoading ? 'Yuborilmoqda...' : 'Qayta buyurtma berish'}
          </button>
          {reorderState.message ? (
            <p className={`mt-3 text-sm ${reorderState.type === 'success' ? 'text-[#7be495]' : 'text-[#ff8a8a]'}`}>
              {reorderState.message}
            </p>
          ) : null}
        </section>

        <section className="glass p-5">
          <h2 className="text-2xl font-semibold">Obuna</h2>
          <p className="mt-3 text-sm text-[#d8def8]">
            Oylik yoki ikki haftalik avtomatik buyurtma yoqing. Hozir tanlangan hayvon turi uchun ishlaydi.
          </p>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => setSubscriptionInterval('2_weeks')}
              className={`rounded-md px-3 py-2 text-sm font-semibold ${
                subscriptionInterval === '2_weeks' ? 'bg-[#7be495] text-[#09111b]' : 'border border-white/20 text-white'
              }`}
            >
              2 hafta
            </button>
            <button
              type="button"
              onClick={() => setSubscriptionInterval('1_month')}
              className={`rounded-md px-3 py-2 text-sm font-semibold ${
                subscriptionInterval === '1_month' ? 'bg-[#7be495] text-[#09111b]' : 'border border-white/20 text-white'
              }`}
            >
              1 oy
            </button>
          </div>
          <button
            type="button"
            onClick={handleSubscription}
            disabled={subscriptionLoading}
            className="mt-4 w-full rounded-md bg-[#7be495] px-4 py-3 text-sm font-semibold text-[#07101b] disabled:opacity-60"
          >
            {subscriptionLoading ? 'Yoqilmoqda...' : 'Obunani yoqish'}
          </button>
          {subscriptionState.message ? (
            <p
              className={`mt-3 text-sm ${
                subscriptionState.type === 'success' ? 'text-[#7be495]' : 'text-[#ff8a8a]'
              }`}
            >
              {subscriptionState.message}
            </p>
          ) : null}
        </section>
      </section>

      {paymentSheetOpen ? (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm">
          <div className="absolute inset-x-0 bottom-0 mx-auto max-w-3xl rounded-t-lg border border-white/10 bg-[#121a2b] p-5 shadow-[0_-30px_80px_rgba(0,0,0,0.45)] md:bottom-6 md:rounded-lg">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase text-[#7be495]">{paymentMethod === 'click' ? 'Click' : 'Payme'} to'lovi</p>
                <h3 className="mt-2 text-3xl font-semibold">Kartani tasdiqlang</h3>
                <p className="mt-2 text-sm text-[#a4afcf]">To'lovdan so'ng buyurtma avtomatik ravishda yuboriladi.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!orderLoading) {
                    setPaymentSheetOpen(false);
                    setPaymentError('');
                  }
                }}
                className="rounded-md border border-white/15 px-3 py-2 text-sm"
              >
                Yopish
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-[1.05fr_0.95fr]">
              <div className="rounded-lg border border-[#7be495]/20 bg-[linear-gradient(135deg,#162237_0%,#223654_50%,#1a8f76_100%)] p-5 text-white">
                <div className="flex items-center justify-between text-sm text-white/80">
                  <span>{cardBrand}</span>
                  <span>{paymentMethod === 'click' ? 'Secure Checkout' : 'Fast Transfer'}</span>
                </div>
                <div className="mt-10 text-2xl font-semibold tracking-[0.08em]">{previewCardNumber}</div>
                <div className="mt-8 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-[11px] uppercase text-white/60">Karta egasi</p>
                    <p className="mt-1 text-base">{previewCardHolder}</p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase text-white/60">Amal muddati</p>
                    <p className="mt-1 text-base">{previewExpiry}</p>
                  </div>
                </div>
                <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-4 text-sm text-white/85">
                  <span>Jami to'lov</span>
                  <span className="text-xl font-semibold">{total.toLocaleString()} UZS</span>
                </div>
              </div>

              <div className="space-y-3">
                <label className="block text-sm">
                  <span className="mb-1 block text-[#a4afcf]">Karta raqami</span>
                  <input
                    value={paymentForm.cardNumber}
                    onChange={(event) => updatePaymentField('cardNumber', event.target.value)}
                    placeholder="8600 1234 5678 9012"
                    inputMode="numeric"
                    className="w-full rounded-md border border-white/15 bg-[#0d1320] px-3 py-3 text-white outline-none"
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-[#a4afcf]">Karta egasi</span>
                  <input
                    value={paymentForm.cardHolder}
                    onChange={(event) => updatePaymentField('cardHolder', event.target.value.toUpperCase())}
                    placeholder="AZIZBEK NORMATOV"
                    className="w-full rounded-md border border-white/15 bg-[#0d1320] px-3 py-3 text-white outline-none"
                  />
                </label>
                <div className="grid gap-3 grid-cols-2">
                  <label className="block text-sm">
                    <span className="mb-1 block text-[#a4afcf]">Amal muddati</span>
                    <input
                      value={paymentForm.expiry}
                      onChange={(event) => updatePaymentField('expiry', event.target.value)}
                      placeholder="08/28"
                      inputMode="numeric"
                      className="w-full rounded-md border border-white/15 bg-[#0d1320] px-3 py-3 text-white outline-none"
                    />
                  </label>
                  <label className="block text-sm">
                    <span className="mb-1 block text-[#a4afcf]">CVV</span>
                    <input
                      value={paymentForm.cvv}
                      onChange={(event) => updatePaymentField('cvv', event.target.value)}
                      placeholder="123"
                      inputMode="numeric"
                      className="w-full rounded-md border border-white/15 bg-[#0d1320] px-3 py-3 text-white outline-none"
                    />
                  </label>
                </div>
                <div className="rounded-md border border-white/10 bg-white/5 px-3 py-3 text-sm text-[#a4afcf]">
                  Kartangiz ma'lumotlari faqat shu sessiyada tekshiriladi va saqlanmaydi.
                </div>
                <button
                  type="button"
                  onClick={handleCardPaymentSubmit}
                  disabled={orderLoading}
                  className="w-full rounded-md bg-[#7be495] px-4 py-3 text-sm font-semibold text-[#07101b] shadow-[0_12px_30px_rgba(123,228,149,0.2)] disabled:opacity-60"
                >
                  {orderLoading ? "To'lov amalga oshirilmoqda..." : `${total.toLocaleString()} UZS to'lash`}
                </button>
                {paymentError ? <p className="text-sm text-[#ff8a8a]">{paymentError}</p> : null}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}

function formatCardNumber(value: string) {
  return value
    .replace(/\D/g, '')
    .slice(0, 16)
    .replace(/(.{4})/g, '$1 ')
    .trim();
}

function formatExpiry(value: string) {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length < 3) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

function getCardBrand(cardNumber: string) {
  const digits = cardNumber.replace(/\D/g, '');
  if (digits.startsWith('8600')) return 'UzCard';
  if (digits.startsWith('9860')) return 'Humo';
  if (digits.startsWith('4')) return 'Visa';
  if (digits.startsWith('5')) return 'Mastercard';
  return 'Bank kartasi';
}

function isExpired(expiry: string) {
  const [monthRaw, yearRaw] = expiry.split('/');
  const month = Number(monthRaw);
  const year = Number(yearRaw);
  if (!month || month < 1 || month > 12) return true;
  const fullYear = 2000 + year;
  const now = new Date();
  const expiryDate = new Date(fullYear, month, 0, 23, 59, 59, 999);
  return expiryDate < now;
}
