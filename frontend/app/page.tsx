import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col justify-between bg-gray-50 text-gray-900">
      <Navbar />

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-6 py-20 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl mb-6">
          Multi-Vendor E-Commerce Platformasi
        </h1>
        <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
          Eng sara mahsulotlar, ishonchli sotuvchilar va qulay xarid qilish tizimi bir joyda.
        </p>
        <Link 
          href="/products" 
          className="inline-block px-6 py-3 text-base font-medium text-white bg-indigo-600 rounded-xl shadow-md hover:bg-indigo-700 transition"
        >
          Mahsulotlarni ko'rish
        </Link>
      </main>

      <Footer />
    </div>
  );
}