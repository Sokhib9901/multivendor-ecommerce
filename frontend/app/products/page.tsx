'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { apiFetch, ProductItem } from '@/lib/api';

export default function ProductsPage() {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadProducts(query?: string) {
    setLoading(true);
    setError(null);
    try {
      const params = query?.trim()
        ? `?search=${encodeURIComponent(query.trim())}`
        : '';
      const data = await apiFetch<ProductItem[]>(`/products${params}`);
      setProducts(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Mahsulotlarni yuklab bo‘lmadi',
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    loadProducts(search);
  }

  return (
    <div className="min-h-screen flex flex-col justify-between bg-gray-50 text-gray-900">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-12 flex-grow w-full">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Mahsulotlar Katalogi
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Jami: {products.length} ta mahsulot
            </p>
          </div>

          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Mahsulot qidirish..."
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition"
            >
              Qidirish
            </button>
          </form>
        </div>

        {loading && (
          <div className="text-center py-20 text-gray-500">
            Mahsulotlar yuklanmoqda...
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6">
            {error}
          </div>
        )}

        {!loading && !error && products.length === 0 && (
          <div className="text-center py-20 text-gray-500">
            Hozircha mahsulotlar topilmadi.
          </div>
        )}

        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product) => {
              const coverImage =
                product.images?.[0]?.url || product.image || null;

              return (
                <div
                  key={product.id}
                  className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm hover:shadow-md transition flex flex-col justify-between"
                >
                  <div>
                    <div className="w-full h-44 bg-gray-100 rounded-xl overflow-hidden flex items-center justify-center mb-4">
                      {coverImage ? (
                        <img
                          src={coverImage}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-4xl">📦</span>
                      )}
                    </div>

                    {product.vendor?.storeName && (
                      <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-md">
                        {product.vendor.storeName}
                      </span>
                    )}

                    <h3 className="font-semibold text-lg mt-2">{product.name}</h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Qoldiq: {product.stock} dona
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2">
                    <span className="text-lg font-bold text-gray-900">
                      {product.price.toLocaleString()} so‘m
                    </span>
                    <Link
                      href={`/products/${product.id}`}
                      className="px-3.5 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition"
                    >
                      Ko‘rish
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}