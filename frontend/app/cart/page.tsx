'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { apiFetch, getToken, ProductItem } from '@/lib/api';

interface CartEntry {
  id: string;
  productId: string;
  quantity: number;
  product: ProductItem;
}

interface CartResponse {
  items: CartEntry[];
  totalAmount?: number;
}

export default function CartPage() {
  const router = useRouter();
  const [items, setItems] = useState<CartEntry[]>([]);
  const [totalAmount, setTotalAmount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadCart() {
    if (!getToken()) {
      setLoading(false);
      router.push('/login');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<CartResponse>('/cart');
      const list = Array.isArray(data?.items) ? data.items : [];
      setItems(list);
      const computed =
        typeof data?.totalAmount === 'number'
          ? data.totalAmount
          : list.reduce(
              (sum, entry) => sum + (entry.product?.price || 0) * entry.quantity,
              0,
            );
      setTotalAmount(computed);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Savatchani yuklab bo‘lmadi',
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCart();
  }, []);

  async function handleQuantityChange(itemId: string, nextQuantity: number) {
    if (nextQuantity < 1) return;
    setUpdatingId(itemId);
    setError(null);
    try {
      await apiFetch(`/cart/items/${itemId}`, {
        method: 'PATCH',
        body: JSON.stringify({ quantity: nextQuantity }),
      });
      await loadCart();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Miqdorni yangilab bo‘lmadi',
      );
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleRemoveItem(itemId: string) {
    setUpdatingId(itemId);
    setError(null);
    try {
      await apiFetch(`/cart/items/${itemId}`, {
        method: 'DELETE',
      });
      await loadCart();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Mahsulotni o‘chirib bo‘lmadi',
      );
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="min-h-screen flex flex-col justify-between bg-gray-50 text-gray-900">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-12 flex-grow w-full">
        <h1 className="text-3xl font-bold tracking-tight mb-8">
          Sizning savatchangiz
        </h1>

        {loading && (
          <div className="text-center py-20 text-gray-500">
            Savatcha yuklanmoqda...
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6">
            {error}
          </div>
        )}

        {!loading && items.length === 0 ? (
          <div className="text-center py-20 bg-white border border-gray-200 rounded-3xl shadow-sm">
            <p className="text-lg text-gray-500 mb-4">Savatchangiz bo‘sh</p>
            <Link
              href="/products"
              className="inline-block px-6 py-3 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 transition"
            >
              Mahsulotlarni ko‘rish
            </Link>
          </div>
        ) : (
          !loading && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-4">
                {items.map((item) => {
                  const thumb =
                    item.product?.images?.[0]?.url || item.product?.image || null;
                  const unitPrice = item.product?.price || 0;

                  return (
                    <div
                      key={item.id}
                      className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-20 h-20 bg-gray-100 rounded-xl overflow-hidden flex items-center justify-center flex-shrink-0">
                          {thumb ? (
                            <img
                              src={thumb}
                              alt={item.product.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-3xl">📦</span>
                          )}
                        </div>
                        <div>
                          {item.product?.vendor?.storeName && (
                            <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                              {item.product.vendor.storeName}
                            </span>
                          )}
                          <h3 className="font-semibold text-lg mt-1">
                            {item.product?.name}
                          </h3>
                          <p className="text-gray-500 text-sm mt-1">
                            {unitPrice.toLocaleString()} so‘m / dona
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4">
                        <div className="flex items-center border border-gray-300 rounded-xl overflow-hidden">
                          <button
                            type="button"
                            disabled={updatingId === item.id || item.quantity <= 1}
                            onClick={() =>
                              handleQuantityChange(item.id, item.quantity - 1)
                            }
                            className="px-3 py-1.5 text-gray-700 hover:bg-gray-100 disabled:opacity-40"
                          >
                            -
                          </button>
                          <span className="px-3 py-1.5 text-sm font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={updatingId === item.id}
                            onClick={() =>
                              handleQuantityChange(item.id, item.quantity + 1)
                            }
                            className="px-3 py-1.5 text-gray-700 hover:bg-gray-100 disabled:opacity-40"
                          >
                            +
                          </button>
                        </div>

                        <span className="font-bold text-base min-w-[110px] text-right">
                          {(unitPrice * item.quantity).toLocaleString()} so‘m
                        </span>

                        <button
                          type="button"
                          disabled={updatingId === item.id}
                          onClick={() => handleRemoveItem(item.id)}
                          className="text-red-500 hover:text-red-700 text-sm font-medium disabled:opacity-40"
                        >
                          O‘chirish
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm h-fit">
                <h2 className="text-lg font-bold mb-6">Buyurtma xulosasi</h2>

                <div className="space-y-3 text-sm text-gray-600 mb-6 border-b border-gray-100 pb-6">
                  <div className="flex justify-between">
                    <span>Mahsulotlar soni:</span>
                    <span className="font-medium text-gray-900">
                      {items.reduce((s, i) => s + i.quantity, 0)} dona
                    </span>
                  </div>
                </div>

                <div className="flex justify-between text-base font-bold text-gray-900 mb-8">
                  <span>Jami summa:</span>
                  <span className="text-indigo-600 text-xl">
                    {totalAmount.toLocaleString()} so‘m
                  </span>
                </div>

                <Link
                  href="/checkout"
                  className="block w-full text-center py-3.5 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 transition shadow-md"
                >
                  Buyurtmani rasmiylashtirish
                </Link>
              </div>
            </div>
          )
        )}
      </main>

      <Footer />
    </div>
  );
}