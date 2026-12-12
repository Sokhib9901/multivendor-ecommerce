'use client';

import { Suspense, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { apiFetch, getToken, ProductItem } from '@/lib/api';

function ProductDetailContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const productId = params?.id;

  const [product, setProduct] = useState<ProductItem | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!productId) return;

    async function loadProduct() {
      setLoading(true);
      setError(null);
      try {
        const data = await apiFetch<ProductItem>(`/products/${productId}`);
        setProduct(data);
        const firstImg = data.images?.[0]?.url || data.image || null;
        setSelectedImage(firstImg);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Mahsulotni yuklab bo‘lmadi',
        );
      } finally {
        setLoading(false);
      }
    }

    loadProduct();
  }, [productId]);

  async function handleAddToCart() {
    if (!product) return;

    if (!getToken()) {
      router.push('/login');
      return;
    }

    setAdding(true);
    setError(null);
    setSuccessMsg(null);

    try {
      await apiFetch('/cart/items', {
        method: 'POST',
        body: JSON.stringify({
          productId: product.id,
          quantity,
        }),
      });
      setSuccessMsg('Mahsulot savatchaga qo‘shildi!');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Savatchaga qo‘shishda xatolik',
      );
    } finally {
      setAdding(false);
    }
  }

  return (
    <>
      <Link
        href="/products"
        className="text-sm font-medium text-indigo-600 hover:underline mb-8 inline-block"
      >
        &larr; Barcha mahsulotlarga qaytish
      </Link>

      {loading && (
        <div className="text-center py-20 text-gray-500">
          Ma’lumotlar yuklanmoqda...
        </div>
      )}

      {!loading && error && !product && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-2xl">
          {error}
        </div>
      )}

      {!loading && product && (
        <div className="bg-white border border-gray-200 rounded-3xl p-8 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
          <div>
            <div className="w-full h-80 sm:h-96 bg-gray-100 rounded-2xl overflow-hidden flex items-center justify-center border border-gray-200">
              {selectedImage ? (
                <img
                  src={selectedImage}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-6xl">📦</span>
              )}
            </div>

            {product.images && product.images.length > 1 && (
              <div className="flex gap-3 mt-4 overflow-x-auto pb-1">
                {product.images.map((img) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setSelectedImage(img.url)}
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 flex-shrink-0 transition ${
                      selectedImage === img.url
                        ? 'border-indigo-600'
                        : 'border-gray-200 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img.url}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              {product.vendor?.storeName && (
                <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
                  Sotuvchi: {product.vendor.storeName}
                </span>
              )}
              {product.category && (
                <span className="text-xs font-medium text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
                  {product.category}
                </span>
              )}
            </div>

            <h1 className="text-3xl font-extrabold mt-3 mb-3">
              {product.name}
            </h1>

            <p className="text-2xl font-bold text-indigo-600 mb-4">
              {product.price.toLocaleString()} so‘m
            </p>

            <p className="text-sm text-gray-500 mb-6">
              Omborda mavjud:{' '}
              <span className="font-semibold text-gray-800">
                {product.stock} dona
              </span>
            </p>

            <p className="text-gray-600 mb-8 leading-relaxed">
              {product.description}
            </p>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl mb-4">
                {error}
              </div>
            )}

            {successMsg && (
              <div className="bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-3 rounded-xl mb-4">
                {successMsg}
              </div>
            )}

            <div className="flex items-center gap-3 mb-6">
              <span className="text-sm font-medium text-gray-700">Miqdor:</span>
              <div className="flex items-center border border-gray-300 rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3.5 py-2 text-gray-700 hover:bg-gray-100"
                >
                  -
                </button>
                <span className="px-4 py-2 text-sm font-semibold">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(product.stock || 1, q + 1))
                  }
                  disabled={product.stock <= 0}
                  className="px-3.5 py-2 text-gray-700 hover:bg-gray-100 disabled:opacity-40"
                >
                  +
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-4">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={adding || product.stock <= 0}
                className="px-6 py-3 text-base font-medium text-white bg-indigo-600 rounded-xl shadow-md hover:bg-indigo-700 transition disabled:opacity-50"
              >
                {product.stock <= 0
                  ? 'Omborda qolmagan'
                  : adding
                    ? 'Qo‘shilmoqda...'
                    : 'Savatchaga qo‘shish'}
              </button>

              <Link
                href="/cart"
                className="px-6 py-3 text-base font-medium text-indigo-600 bg-indigo-50 rounded-xl hover:bg-indigo-100 transition flex items-center justify-center"
              >
                Savatchaga o‘tish
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default function ProductDetailPage() {
  return (
    <div className="min-h-screen flex flex-col justify-between bg-gray-50 text-gray-900">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-12 flex-grow w-full">
        <Suspense
          fallback={
            <div className="text-center py-20 text-gray-500">
              Ma’lumotlar yuklanmoqda...
            </div>
          }
        >
          <ProductDetailContent />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}