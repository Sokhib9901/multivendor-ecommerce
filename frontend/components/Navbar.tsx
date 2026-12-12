'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import UserAvatar from '@/components/UserAvatar';
import {
  apiFetch,
  AUTH_CHANGE_EVENT,
  AuthUser,
  clearAuth,
  getEffectiveUser,
  getToken,
  setUser,
} from '@/lib/api';

export const PRODUCT_CATEGORIES = [
  'Elektronika',
  'Kiyim-kechak',
  'Maishiy texnika',
  'Uy va bog‘',
  'Go‘zallik va parvarish',
  'Sport va hordiq',
  'Bolalar buyumlari',
  'Kitoblar',
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const [user, setCurrentUser] = useState<AuthUser | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('');

  useEffect(() => {
    let cancelled = false;

    async function syncAuth() {
      const token = getToken();
      const logged = Boolean(token);
      if (!cancelled) {
        setIsLoggedIn(logged);
        setCurrentUser(getEffectiveUser());
      }

      if (token) {
        try {
          const meRes = await apiFetch<AuthUser & { user?: AuthUser }>(
            '/auth/me',
          );
          const serverUser = meRes?.user || meRes;
          if (!cancelled && serverUser) {
            const existing = getEffectiveUser();
            const merged: AuthUser = {
              ...existing,
              ...serverUser,
              avatar: existing?.avatar ?? serverUser.avatar ?? null,
            };
            setUser(merged);
            setCurrentUser(merged);
          }
        } catch {
          // /auth/me ishlamasa mavjud localStorage ma'lumoti qoladi
        }
      }
    }

    syncAuth();
    window.addEventListener(AUTH_CHANGE_EVENT, syncAuth);
    window.addEventListener('storage', syncAuth);

    return () => {
      cancelled = true;
      window.removeEventListener(AUTH_CHANGE_EVENT, syncAuth);
      window.removeEventListener('storage', syncAuth);
    };
  }, [pathname]);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setCategoryOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  function handleSelectCategory(cat: string) {
    setSelectedCategory(cat);
    setCategoryOpen(false);
    const params = new URLSearchParams();
    if (cat) params.set('category', cat);
    router.push(params.toString() ? `/products?${params.toString()}` : '/products');
  }

  function handleLogout() {
    clearAuth();
    setIsLoggedIn(false);
    setCurrentUser(null);
    router.push('/login');
  }

  const role = user?.role?.toUpperCase();
  const displayName = user?.fullName?.trim() || user?.email || 'Profil';

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center shadow-sm sticky top-0 z-50">
      <div className="flex items-center gap-6">
        <Link
          href="/"
          className="text-xl font-bold text-indigo-600 hover:opacity-90"
        >
          VeloMarket
        </Link>

        <nav className="flex items-center gap-5 text-sm font-medium text-gray-700">
          {/* Tanlanadigan Kategoriya menyusi */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setCategoryOpen((prev) => !prev)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium transition"
            >
              <span>{selectedCategory || 'Kategoriya'}</span>
              <span className="text-xs">&#9662;</span>
            </button>

            {categoryOpen && (
              <div className="absolute left-0 mt-2 w-56 bg-white border border-gray-200 rounded-2xl shadow-lg py-2 z-50">
                <button
                  type="button"
                  onClick={() => handleSelectCategory('')}
                  className={`w-full text-left px-4 py-2 text-sm hover:bg-indigo-50 hover:text-indigo-600 transition ${
                    selectedCategory === ''
                      ? 'font-semibold text-indigo-600 bg-indigo-50/50'
                      : 'text-gray-700'
                  }`}
                >
                  Barcha kategoriyalar
                </button>
                <div className="my-1 border-t border-gray-100" />
                {PRODUCT_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleSelectCategory(cat)}
                    className={`w-full text-left px-4 py-2 text-sm hover:bg-indigo-50 hover:text-indigo-600 transition ${
                      selectedCategory === cat
                        ? 'font-semibold text-indigo-600 bg-indigo-50/50'
                        : 'text-gray-700'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>

          {isLoggedIn && (
            <Link href="/cart" className="hover:text-indigo-600 transition">
              Savat
            </Link>
          )}

          {(role === 'VENDOR' || role === 'ADMIN') && (
            <Link
              href="/vendor"
              className="text-indigo-600 hover:underline font-semibold"
            >
              Sotuvchi paneli
            </Link>
          )}

          {role === 'ADMIN' && (
            <Link
              href="/admin"
              className="text-amber-700 hover:underline font-semibold"
            >
              Admin
            </Link>
          )}
        </nav>
      </div>

      <div className="flex items-center gap-3">
        {isLoggedIn ? (
          <>
            <Link
              href="/profile"
              className="flex items-center gap-2.5 bg-gray-100 hover:bg-gray-200 pl-1.5 pr-3 py-1.5 rounded-full text-xs sm:text-sm transition"
            >
              <UserAvatar
                src={user?.avatar}
                alt={displayName}
                sizeClass="w-8 h-8"
              />
              <span className="font-semibold text-gray-900">
                {displayName}
              </span>
              {role && (
                <span className="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-700 font-semibold text-xs">
                  {role}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="px-3.5 py-2 text-xs sm:text-sm font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition"
            >
              Chiqish
            </button>
          </>
        ) : (
          <>
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-indigo-600 transition"
            >
              Kirish
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 shadow-sm transition"
            >
              Ro&apos;yxatdan o&apos;tish
            </Link>
          </>
        )}
      </div>
    </header>
  );
}