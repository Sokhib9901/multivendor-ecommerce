'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import UserAvatar from '@/components/UserAvatar';
import { PRODUCT_CATEGORIES } from '@/components/Navbar';
import {
  apiFetch,
  AuthUser,
  clearAuth,
  getEffectiveUser,
  getToken,
  setToken,
  setUser,
} from '@/lib/api';

type ProfileTab = 'info' | 'orders' | 'vendor' | 'admin';

interface AuthSwitchResponse {
  accessToken?: string;
  access_token?: string;
  user?: AuthUser;
}

export default function ProfilePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<ProfileTab>('info');
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [ready, setReady] = useState(false);

  // Shaxsiy ma'lumotlar (yil va jins olib tashlangan)
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [avatar, setAvatar] = useState<string | null>(null);

  // Sotuvchi (Vendor) qo'shimcha ma'lumotlari
  const [storeName, setStoreName] = useState('');
  const [storeDescription, setStoreDescription] = useState('');
  const [storeCategory, setStoreCategory] = useState('');
  const [storeAddress, setStoreAddress] = useState('');

  // Admin bo'lish uchun maxsus login va parol/kalit
  const [adminLogin, setAdminLogin] = useState('');
  const [adminSecret, setAdminSecret] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!getToken()) {
      router.push('/login');
      return;
    }

    const u = getEffectiveUser();
    setCurrentUser(u);
    setFullName(u?.fullName || '');
    setEmail(u?.email || '');
    setPhone(u?.phone || '');
    setAvatar(u?.avatar ?? null);
    setAdminLogin(u?.email || '');
    setReady(true);
  }, [router]);

  function applyAuthUpdate(res: AuthSwitchResponse) {
    const nextToken = res.accessToken || res.access_token;
    if (nextToken) {
      setToken(nextToken);
    }
    if (res.user) {
      const merged: AuthUser = {
        ...currentUser,
        ...res.user,
        avatar: res.user.avatar ?? avatar ?? null,
      };
      setUser(merged);
      setCurrentUser(merged);
    } else if (nextToken) {
      const updated = getEffectiveUser();
      setCurrentUser(updated);
    }
  }

  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Faqat rasm faylini tanlang (PNG, JPG, WEBP).');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError('Rasm hajmi 2 MB dan oshmasligi kerak.');
      return;
    }

    setError(null);
    setMessage(null);

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : null;
      setAvatar(result);
      const updatedUser: AuthUser = {
        ...currentUser,
        fullName: fullName.trim() || currentUser?.fullName,
        email: email || currentUser?.email,
        phone: phone.trim() || currentUser?.phone,
        avatar: result,
      };
      setUser(updatedUser);
      setCurrentUser(updatedUser);
    };
    reader.readAsDataURL(file);
  }

  function handleResetAvatar() {
    setAvatar(null);
    setError(null);
    setMessage(null);
    const updatedUser: AuthUser = {
      ...currentUser,
      avatar: null,
    };
    setUser(updatedUser);
    setCurrentUser(updatedUser);
  }

  async function handleSaveInfo(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setMessage(null);

    try {
      const updatedFromApi = await apiFetch<AuthUser & { user?: AuthUser }>(
        '/users/me',
        {
          method: 'PATCH',
          body: JSON.stringify({
            fullName: fullName.trim(),
            phone: phone.trim() || undefined,
          }),
        },
      );

      const serverUser = updatedFromApi?.user || updatedFromApi;
      const mergedUser: AuthUser = {
        ...currentUser,
        ...serverUser,
        fullName: serverUser?.fullName || fullName.trim(),
        email: serverUser?.email || email,
        phone: serverUser?.phone ?? (phone.trim() || undefined),
        avatar,
      };

      setUser(mergedUser);
      setCurrentUser(mergedUser);
      setFullName(mergedUser.fullName || '');
      setPhone(mergedUser.phone || '');
      setMessage('Ma’lumotlaringiz muvaffaqiyatli yangilandi.');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Ma’lumotlarni yangilab bo‘lmadi',
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleBecomeVendor(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setMessage(null);

    try {
      const res = await apiFetch<AuthSwitchResponse>('/vendors', {
        method: 'POST',
        body: JSON.stringify({
          storeName: storeName.trim(),
          description: storeDescription.trim() || undefined,
          category: storeCategory.trim() || undefined,
          address: storeAddress.trim() || undefined,
        }),
      });
      applyAuthUpdate(res);
      setMessage(
        'Tabriklaymiz! Sotuvchi ma’lumotlari saqlandi va VENDOR huquqi faollashdi.',
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Sotuvchi sifatida ro‘yxatdan o‘tishda xatolik',
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleUpgradeToAdmin(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setMessage(null);

    try {
      const res = await apiFetch<AuthSwitchResponse>('/auth/elevate-admin', {
        method: 'POST',
        body: JSON.stringify({
          login: adminLogin.trim(),
          secretKey: adminSecret,
        }),
      });
      applyAuthUpdate(res);
      setAdminSecret('');
      setMessage('Admin huquqi muvaffaqiyatli tasdiqlandi (ADMIN).');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Admin login yoki maxsus parol noto‘g‘ri',
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleLogout() {
    clearAuth();
    router.push('/login');
  }

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-500">
        Profil yuklanmoqda...
      </div>
    );
  }

  const role = currentUser?.role?.toUpperCase() || 'CUSTOMER';
  const headingName = fullName || currentUser?.fullName || 'Foydalanuvchi';

  return (
    <div className="min-h-screen flex flex-col justify-between bg-gray-50 text-gray-900">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-10 flex-grow w-full">
        {/* Yuqori sarlavha */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <UserAvatar src={avatar} alt={headingName} sizeClass="w-12 h-12" />
            <h1 className="text-3xl font-bold tracking-tight">{headingName}</h1>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-700">
              {role}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {(role === 'VENDOR' || role === 'ADMIN') && (
              <Link
                href="/vendor"
                className="px-4 py-2 rounded-xl text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 transition"
              >
                Sotuvchi paneli
              </Link>
            )}
            {role === 'ADMIN' && (
              <Link
                href="/admin"
                className="px-4 py-2 rounded-xl text-sm font-medium bg-amber-600 text-white hover:bg-amber-700 transition"
              >
                Admin panel
              </Link>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Chap yon menyu */}
          <aside className="lg:col-span-3 bg-white border border-gray-200 rounded-2xl p-3 space-y-1 shadow-sm">
            <button
              type="button"
              onClick={() => {
                setActiveTab('info');
                setError(null);
                setMessage(null);
              }}
              className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition ${
                activeTab === 'info'
                  ? 'bg-gray-100 text-gray-900 font-semibold'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              Ma’lumotlarim
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('orders');
                setError(null);
                setMessage(null);
              }}
              className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition ${
                activeTab === 'orders'
                  ? 'bg-gray-100 text-gray-900 font-semibold'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              Buyurtmalarim
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('vendor');
                setError(null);
                setMessage(null);
              }}
              className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition ${
                activeTab === 'vendor'
                  ? 'bg-gray-100 text-gray-900 font-semibold'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              Sotuvchi bo‘lish
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('admin');
                setError(null);
                setMessage(null);
              }}
              className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition ${
                activeTab === 'admin'
                  ? 'bg-gray-100 text-gray-900 font-semibold'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              Admin kirishi
            </button>

            <div className="pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full text-left px-4 py-3 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition"
              >
                Tizimdan chiqish
              </button>
            </div>
          </aside>

          {/* O'ng asosiy kontent */}
          <section className="lg:col-span-9 bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 shadow-sm">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl mb-6">
                {error}
              </div>
            )}

            {message && (
              <div className="bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-3 rounded-xl mb-6">
                {message}
              </div>
            )}

            {/* 1. Ma'lumotlarim */}
            {activeTab === 'info' && (
              <form onSubmit={handleSaveInfo} className="space-y-6">
                <h2 className="text-2xl font-bold">Ma’lumotlarim</h2>

                <div className="flex flex-wrap items-center gap-5 pb-4 border-b border-gray-100">
                  <UserAvatar
                    src={avatar}
                    alt={headingName}
                    sizeClass="w-20 h-20"
                  />

                  <div className="space-y-2">
                    <p className="text-sm font-semibold text-gray-900">
                      Profil rasmi
                    </p>
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs sm:text-sm font-medium rounded-xl cursor-pointer transition">
                        Rasmni o‘zgartirish
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleAvatarChange}
                          className="hidden"
                        />
                      </label>

                      {avatar && (
                        <button
                          type="button"
                          onClick={handleResetAvatar}
                          className="px-3.5 py-2 text-xs sm:text-sm font-medium text-gray-600 hover:text-gray-900 rounded-xl border border-gray-200 transition"
                        >
                          Standart rasmga qaytarish
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Ism-familiya *
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Soxib Amonov"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Elektron pochta *
                    </label>
                    <input
                      type="email"
                      value={email}
                      disabled
                      className="w-full px-4 py-2.5 border border-gray-200 bg-gray-50 text-gray-500 rounded-xl text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Telefon raqami
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+998 94 227-99-01"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 transition disabled:opacity-50"
                >
                  {submitting ? 'Saqlanmoqda...' : 'Saqlash'}
                </button>
              </form>
            )}

            {/* 2. Buyurtmalarim */}
            {activeTab === 'orders' && (
              <div className="space-y-4">
                <h2 className="text-2xl font-bold">Buyurtmalarim</h2>
                <p className="text-sm text-gray-600">
                  Siz rasmiylashtirgan buyurtmalar va mahsulotlarni ko‘rish
                  uchun katalog yoki savat bo‘limidan foydalaning.
                </p>
                <div className="flex gap-3 pt-2">
                  <Link
                    href="/products"
                    className="px-4 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 transition"
                  >
                    Mahsulotlarni ko‘rish
                  </Link>
                  <Link
                    href="/cart"
                    className="px-4 py-2.5 bg-gray-100 text-gray-800 text-sm font-medium rounded-xl hover:bg-gray-200 transition"
                  >
                    Savatchaga o‘tish
                  </Link>
                </div>
              </div>
            )}

            {/* 3. Sotuvchi bo'lish */}
            {activeTab === 'vendor' && (
              <form onSubmit={handleBecomeVendor} className="space-y-5">
                <div>
                  <h2 className="text-2xl font-bold">Sotuvchi bo‘lish</h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Do‘kon ma’lumotlarini kiriting — mahsulot joylash va
                    buyurtmalarni boshqarish imkoniyati ochiladi.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Do‘kon nomi *
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={storeName}
                      onChange={(e) => setStoreName(e.target.value)}
                      placeholder="Sohib Market"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>

                 <div>
  <label className="block text-xs font-medium text-gray-700 mb-1">
    Asosiy kategoriya
  </label>
  <select
    value={storeCategory}
    onChange={(e) => setStoreCategory(e.target.value)}
    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
  >
    <option value="">Kategoriyani tanlang</option>
    {PRODUCT_CATEGORIES.map((cat) => (
      <option key={cat} value={cat}>
        {cat}
      </option>
    ))}
  </select>
</div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Do‘kon manzili
                  </label>
                  <input
                    type="text"
                    value={storeAddress}
                    onChange={(e) => setStoreAddress(e.target.value)}
                    placeholder="Toshkent sh., Yunusobod tumani..."
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Do‘kon tavsifi
                  </label>
                  <textarea
                    rows={3}
                    value={storeDescription}
                    onChange={(e) => setStoreDescription(e.target.value)}
                    placeholder="Do‘koningiz va mahsulotlaringiz haqida qisqacha ma’lumot"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 transition disabled:opacity-50"
                >
                  {submitting
                    ? 'Yuborilmoqda...'
                    : 'Sotuvchi sifatida faollashtirish'}
                </button>
              </form>
            )}

            {/* 4. Admin kirishi */}
            {activeTab === 'admin' && (
              <form onSubmit={handleUpgradeToAdmin} className="space-y-5 max-w-lg">
                <div>
                  <h2 className="text-2xl font-bold">Admin huquqini olish</h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Admin bo‘lish uchun admin login va maxsus maxfiy parolni
                    kiriting.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Admin login (Email) *
                  </label>
                  <input
                    type="email"
                    required
                    value={adminLogin}
                    onChange={(e) => setAdminLogin(e.target.value)}
                    placeholder="admin@example.com"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Maxsus Admin parol / kalit *
                  </label>
                  <input
                    type="password"
                    required
                    value={adminSecret}
                    onChange={(e) => setAdminSecret(e.target.value)}
                    placeholder="Maxfiy admin parolini kiriting"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 bg-gray-900 text-white text-sm font-medium rounded-xl hover:bg-gray-800 transition disabled:opacity-50"
                >
                  {submitting ? 'Tekshirilmoqda...' : 'Admin sifatida tasdiqlash'}
                </button>
              </form>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}