'use client';

import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Suspense } from 'react';

const productsData = [
  { id: '1', name: 'Mountain Bike X-100', price: '$450', vendor: 'VeloMaster', description: 'Professional tog\' velosipedi, tog\'li hududlar va qo\'pol yo\'llar uchun ideal tanlov. Mustahkam rama va sifatli tormoz tizimiga ega.', image: '🚴‍♂️' },
  { id: '2', name: 'Road Bicycle Pro', price: '$680', vendor: 'SpeedCycle', description: 'Tezlik va yengillikni sevuvchilar uchun shosse velosipedi. Aerodinamik dizayn va yuqori tezlik.', image: '🚲' },
  { id: '3', name: 'Electric City Bike', price: '$950', vendor: 'EcoRide', description: 'Shahar ichida qatnov uchun zamonaviy elektro-velosiped. Bir quvvatlash bilan 60 km masofani bosib o\'tadi.', image: '⚡' },
  { id: '4', name: 'Kids Bicycle Junior', price: '$180', vendor: 'VeloMaster', description: 'Bolalar uchun xavfsiz va qulay velosiped. Yorqin dizayn va qo\'shimcha kichik g\'ildiraklar bilan jihozlangan.', image: '🧒' },
];

function ProductsContent() {
  const searchParams = useSearchParams();
  const selectedId = searchParams.get('id');

  // Agar id tanlangan bo'lsa, mahsulot tafsilotini ko'rsatamiz
  if (selectedId) {
    const product = productsData.find((p) => p.id === selectedId);

    if (!product) {
      return (
        <div className="text-center py-20">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Mahsulot topilmadi!</h1>
          <Link href="/products" className="text-indigo-600 hover:underline">
            &larr; Katalogga qaytish
          </Link>
        </div>
      );
    }

    return (
      <div>
        <Link href="/products" className="text-sm font-medium text-indigo-600 hover:underline mb-8 inline-block">
          &larr; Barcha mahsulotlarga qaytish
        </Link>

        <div className="bg-white border border-gray-200 rounded-3xl p-8 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="w-full h-80 bg-gray-100 rounded-2xl flex items-center justify-center text-8xl shadow-inner">
            {product.image}
          </div>

          <div>
            <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
              Sotuvchi: {product.vendor}
            </span>
            <h1 className="text-3xl font-extrabold mt-3 mb-4">{product.name}</h1>
            <p className="text-2xl font-bold text-indigo-600 mb-6">{product.price}</p>
            <p className="text-gray-600 mb-8 leading-relaxed">{product.description}</p>

            <div className="flex gap-4">
              <button className="px-6 py-3 text-base font-medium text-white bg-indigo-600 rounded-xl shadow-md hover:bg-indigo-700 transition">
                Savatchaga qo'shish
              </button>
              <Link 
                href="/cart" 
                className="px-6 py-3 text-base font-medium text-indigo-600 bg-indigo-50 rounded-xl hover:bg-indigo-100 transition flex items-center justify-center"
              >
                Savatchaga o'tish
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Aks holda mahsulotlar ro'yxatini (katalogni) chiqaramiz
  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Mahsulotlar Katalogi (Products Catalog)</h1>
        <span className="text-sm text-gray-500">Jami: {productsData.length} ta mahsulot</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {productsData.map((product) => (
          <div 
            key={product.id} 
            className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm hover:shadow-md transition flex flex-col justify-between"
          >
            <div>
              <div className="w-full h-40 bg-gray-100 rounded-xl flex items-center justify-center text-5xl mb-4">
                {product.image}
              </div>
              <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-md">
                {product.vendor}
              </span>
              <h3 className="font-semibold text-lg mt-2">{product.name}</h3>
            </div>
            
            <div className="mt-4 flex items-center justify-between">
              <span className="text-xl font-bold text-gray-900">{product.price}</span>
              <Link 
                href={`/products?id=${product.id}`}
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition"
              >
                Sotib olish
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <div className="min-h-screen flex flex-col justify-between bg-gray-50 text-gray-900">
      <Navbar />
      <main className="max-w-7xl mx-auto px-6 py-12 flex-grow w-full">
        <Suspense fallback={<div className="text-center py-20">Yuklanmoqda...</div>}>
          <ProductsContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}