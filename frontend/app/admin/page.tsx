import Link from 'next/link';

export default function AdminDashboard() {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex">
      {/* Sidebar (Yon menyu) */}
      <aside className="w-64 bg-white border-r border-gray-200 p-6 hidden md:flex flex-col justify-between">
        <div>
          <Link href="/" className="text-xl font-bold text-indigo-600 block mb-8">
            VeloMarket <span className="text-xs text-red-500 block font-normal">Admin Panel</span>
          </Link>
          <nav className="space-y-2">
            <a href="#" className="flex items-center gap-3 px-4 py-3 bg-indigo-50 text-indigo-600 font-medium rounded-xl text-sm">
              📊 Boshqaruv (Dashboard)
            </a>
            <a href="#" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 font-medium rounded-xl text-sm transition">
              👥 Sotuvchilar (Vendors)
            </a>
            <a href="#" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 font-medium rounded-xl text-sm transition">
              📦 Mahsulotlar (Products)
            </a>
            <a href="#" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 font-medium rounded-xl text-sm transition">
              🛒 Buyurtmalar (Orders)
            </a>
          </nav>
        </div>
        <div>
          <Link href="/" className="text-sm font-medium text-red-600 hover:underline">
            &larr; Asosiy saytga qaytish
          </Link>
        </div>
      </aside>

      {/* Main Content (Asosiy qism) */}
      <main className="flex-grow p-8">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold">Admin Boshqaruv Markazi</h1>
            <p className="text-sm text-gray-500 mt-1">Platformadagi barcha jarayonlarni nazorat qiling</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-gray-700 bg-white border border-gray-200 px-4 py-2 rounded-xl shadow-sm">
              👑 Super Admin
            </span>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
            <p className="text-sm text-gray-500 font-medium">Jami foydalanuvchilar</p>
            <h3 className="text-3xl font-extrabold mt-2">1,240</h3>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
            <p className="text-sm text-gray-500 font-medium">Faol sotuvchilar (Vendors)</p>
            <h3 className="text-3xl font-extrabold mt-2 text-indigo-600">24 ta</h3>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
            <p className="text-sm text-gray-500 font-medium">Jami mahsulotlar</p>
            <h3 className="text-3xl font-extrabold mt-2 text-blue-600">310 ta</h3>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
            <p className="text-sm text-gray-500 font-medium">Platforma tushumi</p>
            <h3 className="text-3xl font-extrabold mt-2 text-green-600">$14,890</h3>
          </div>
        </div>

        {/* Vendors Approval Table */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm mb-8">
          <h2 className="text-lg font-bold mb-4">Tasdiqlashni kutayotgan sotuvchilar (Pending Vendors)</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600">
              <thead className="border-b border-gray-200 text-gray-700 bg-gray-50">
                <tr>
                  <th className="py-3 px-4">Do'kon nomi</th>
                  <th className="py-3 px-4">Egasi (Owner)</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4 text-right">Amallar</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 font-medium text-gray-900">SpeedCycle Store</td>
                  <td className="py-3 px-4">Jasur Alimov</td>
                  <td className="py-3 px-4">jasur@speedcycle.com</td>
                  <td className="py-3 px-4 text-right">
                    <button className="bg-green-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-green-700 transition mr-2">
                      Tasdiqlash
                    </button>
                    <button className="bg-red-50 text-red-600 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-red-100 transition">
                      Rad etish
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}