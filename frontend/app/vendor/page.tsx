'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { apiFetch, getToken } from '@/lib/api';

interface VendorOrderItem {
  id: string;
  quantity: number;
  price: number;
  product?: {
    id: string;
    name: string;
    image?: string | null;
  };
}

interface VendorOrder {
  id: string;
  status: string;
  totalAmount: number;
  shippingAddress: string;
  phone: string;
  createdAt: string;
  user?: {
    id: string;
    fullName: string;
    email: string;
    phone?: string | null;
  };
  items: VendorOrderItem[];
}

const ORDER_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
];

export default function VendorPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<VendorOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Yangi mahsulot qo'shish formasi
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [category, setCategory] = useState('');
  const [imagesText, setImagesText] = useState('');
  const [creatingProduct, setCreatingProduct] = useState(false);
  const [productMsg, setProductMsg] = useState<string | null>(null);

  async function loadVendorOrders() {
    if (!getToken()) {
      setLoading(false);
      router.push('/login');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<VendorOrder[]>('/orders/vendor');
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Sotuvchi buyurtmalarini yuklab bo‘lmadi',
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadVendorOrders();
  }, []);

  async function handleStatusChange(orderId: string, nextStatus: string) {
    setUpdatingOrderId(orderId);
    setError(null);
    try {
      await apiFetch(`/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      await loadVendorOrders();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Buyurtma holatini yangilab bo‘lmadi',
      );
    } finally {
      setUpdatingOrderId(null);
    }
  }

  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    setCreatingProduct(true);
    setError(null);
    setProductMsg(null);

    const parsedImages = imagesText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    try {
      await apiFetch('/products', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
          price: Number(price),
          stock: Number(stock),
          category: category.trim() || undefined,
          images: parsedImages.length > 0 ? parsedImages : undefined,
        }),
      });

      setProductMsg('Yangi mahsulot muvaffaqiyatli qo‘shildi!');
      setName('');
      setDescription('');
      setPrice('');
      setStock('');
      setCategory('');
      setImagesText('');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Mahsulot qo‘shishda xatolik',
      );
    } finally {
      setCreatingProduct(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col justify-between bg-gray-50 text-gray-900">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-12 flex-grow w-full space-y-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Sotuvchi paneli
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Mahsulot qo‘shing va do‘koningiz buyurtmalarini boshqaring
            </p>
          </div>
          <Link
            href="/products"
            className="text-sm font-medium text-indigo-600 hover:underline"
          >
            Katalogga o‘tish &rarr;
          </Link>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl">
            {error}
          </div>
        )}

        {/* Yangi mahsulot qo'shish */}
        <section className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-bold mb-4">Yangi mahsulot qo‘shish</h2>

          {productMsg && (
            <div className="bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-3 rounded-xl mb-4">
              {productMsg}
            </div>
          )}

          <form
            onSubmit={handleCreateProduct}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Mahsulot nomi
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Simsiz quloqchin Pro"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Kategoriya (ixtiyoriy)
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Electronics"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Narxi (so‘m)
              </label>
              <input
                type="number"
                required
                min={0}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="350000"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Ombordagi qoldiq (dona)
              </label>
              <input
                type="number"
                required
                min={0}
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                placeholder="15"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tavsif
              </label>
              <textarea
                required
                minLength={2}
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Mahsulot haqida qisqacha ma’lumot"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Rasm URL manzillari (har bir qatorga bittadan, ixtiyoriy)
              </label>
              <textarea
                rows={3}
                value={imagesText}
                onChange={(e) => setImagesText(e.target.value)}
                placeholder={`https://example.com/img-1.jpg\nhttps://example.com/img-2.jpg`}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={creatingProduct}
                className="px-6 py-3 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 transition disabled:opacity-50"
              >
                {creatingProduct ? 'Saqlanmoqda...' : 'Mahsulotni qo‘shish'}
              </button>
            </div>
          </form>
        </section>

        {/* Sotuvchi buyurtmalari */}
        <section className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Do‘kon buyurtmalari</h2>
            <span className="text-sm text-gray-500">
              Jami: {orders.length} ta buyurtma
            </span>
          </div>

          {loading ? (
            <p className="text-sm text-gray-500 py-8 text-center">
              Buyurtmalar yuklanmoqda...
            </p>
          ) : orders.length === 0 ? (
            <p className="text-sm text-gray-500 py-8 text-center">
              Hozircha buyurtmalar yo‘q.
            </p>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="border border-gray-200 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm">
                        Buyurtma #{order.id.slice(0, 8)}
                      </span>
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700">
                        {order.status}
                      </span>
                    </div>

                    <p className="text-sm text-gray-600">
                      Xaridor:{' '}
                      <span className="font-medium text-gray-900">
                        {order.user?.fullName || 'Mijoz'}
                      </span>{' '}
                      • Tel: {order.phone}
                    </p>

                    <p className="text-sm text-gray-500">
                      Manzil: {order.shippingAddress}
                    </p>

                    <div className="text-xs text-gray-600 pt-1">
                      Mahsulotlar:{' '}
                      {order.items
                        ?.map(
                          (it) =>
                            `${it.product?.name || 'Mahsulot'} (${it.quantity} dona)`,
                        )
                        .join(', ')}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-bold text-base text-gray-900">
                      {order.totalAmount.toLocaleString()} so‘m
                    </span>

                    <select
                      value={order.status}
                      disabled={updatingOrderId === order.id}
                      onChange={(e) =>
                        handleStatusChange(order.id, e.target.value)
                      }
                      className="px-3 py-2 border border-gray-300 rounded-xl text-sm bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-none disabled:opacity-50"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}