'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { apiFetch, getToken, ProductItem } from '@/lib/api';

interface CartEntry {
  id: string;
  quantity: number;
  product: ProductItem;
}

interface CartResponse {
  items: CartEntry[];
  totalAmount?: number;
}

export default function CheckoutPage() {
  const router = useRouter();
  const [items, setItems] = useState<CartEntry[]>([]);
  const [totalAmount, setTotalAmount] = useState<number>(0);
  const [shippingAddress, setShippingAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [loadingCart, setLoadingCart] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!getToken()) {
      router.push('/login');
      return;
    }

    async function loadSummary() {
      setLoadingCart(true);
      try {
        const data = await apiFetch<CartResponse>('/cart');
        const list = Array.isArray(data?.items) ? data.items : [];
        setItems(list);
        const sum =
          typeof data?.totalAmount === 'number'
            ? data.totalAmount
            : list.reduce(
                (acc, entry) =>
                  acc + (entry.product?.price || 0) * entry.quantity,
                0,
              );
        setTotalAmount(sum);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Savat ma’lumotini olib bo‘lmadi',
        );
      } finally {
        setLoadingCart(false);
      }
    }

    loadSummary();
  }, []);

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await apiFetch('/orders/checkout', {
        method: 'POST',
        body: JSON.stringify({
          shippingAddress: shippingAddress.trim(),
          phone: phone.trim(),
          paymentMethod,
        }),
      });
      router.push('/products');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Buyurtmani rasmiylashtirishda xatolik',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col justify-between bg-gray-50 text-gray-900">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-12 flex-grow w-full">
        <h1 className="text-3xl font-bold tracking-tight mb-8">
          Buyurtmani rasmiylashtirish
        </h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <form
            onSubmit={handleCheckout}
            className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl p-8 shadow-sm space-y-5"
          >
            <h2 className="text-xl font-bold">Yetkazib berish ma’lumotlari</h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Telefon raqam
              </label>
              <input
                type="tel"
                required
                minLength={7}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+998901234567"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Yetkazib berish manzili
              </label>
              <input
                type="text"
                required
                minLength={4}
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="Toshkent sh., Chilonzor tumani, 5-mavze..."
                className="w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
              />
            </div>

            <div>
              <h2 className="text-lg font-bold mb-3">To‘lov usuli</h2>
              <div className="space-y-3">
                <label className="flex items-center gap-3 p-4 border border-gray-200 rounded-xl cursor-pointer hover:bg-gray-50">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="CASH"
                    checked={paymentMethod === 'CASH'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <span className="text-sm font-medium">
                    Naqd pul orqali (CASH)
                  </span>
                </label>

                <label className="flex items-center gap-3 p-4 border border-gray-200 rounded-xl cursor-pointer hover:bg-gray-50">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="CARD"
                    checked={paymentMethod === 'CARD'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <span className="text-sm font-medium">
                    Karta orqali (CARD)
                  </span>
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || loadingCart || items.length === 0}
              className="w-full py-3.5 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 transition shadow-md disabled:opacity-50"
            >
              {submitting ? 'Rasmiylashtirilmoqda...' : 'Buyurtmani tasdiqlash'}
            </button>
          </form>

          <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm h-fit">
            <h2 className="text-lg font-bold mb-6">Buyurtma xulosasi</h2>

            {loadingCart ? (
              <p className="text-sm text-gray-500">Yuklanmoqda...</p>
            ) : (
              <>
                <div className="space-y-3 text-sm text-gray-600 mb-6 border-b border-gray-100 pb-6">
                  {items.map((entry) => (
                    <div key={entry.id} className="flex justify-between gap-2">
                      <span>
                        {entry.product?.name} × {entry.quantity}
                      </span>
                      <span className="font-medium text-gray-900">
                        {(
                          (entry.product?.price || 0) * entry.quantity
                        ).toLocaleString()}{' '}
                        so‘m
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between text-base font-bold text-gray-900">
                  <span>Jami summa:</span>
                  <span className="text-indigo-600 text-xl">
                    {totalAmount.toLocaleString()} so‘m
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}