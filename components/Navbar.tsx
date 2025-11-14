'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, MessageCircle, Bell, User, Search } from 'lucide-react';
import { getCurrentUser, logout, onAuthChange } from '@/lib/firebase/auth';
import { useEffect, useState } from 'react';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    // Listen for auth state changes
    const unsubscribe = onAuthChange((user) => {
      setUser(user);
    });

    return () => unsubscribe();
  }, []);

  const handleSignOut = async () => {
    await logout();
    router.push('/auth/login');
  };

  const navItems = [
    { href: '/feed', icon: Home, label: 'Home' },
    { href: '/chat', icon: MessageCircle, label: 'Chat' },
    { href: '/notifications', icon: Bell, label: 'Notifications' },
    { href: '/profile', icon: User, label: 'Profile' },
  ];

  return (
    <>
      {/* Desktop/Tablet Top Nav */}
      <nav className="hidden md:block fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-md border-b border-gray-200 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/feed" className="flex items-center">
              <span className="text-2xl font-bold gradient-text">nua</span>
            </Link>

            <div className="flex items-center space-x-8">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition ${
                      isActive
                        ? 'gradient-primary text-white'
                        : 'text-gray-600 hover:text-purple-600'
                    }`}
                  >
                    <Icon size={20} />
                    <span className="text-sm font-medium">{item.label}</span>
                  </Link>
                );
              })}
            </div>

            <div className="flex items-center space-x-4">
              <Link
                href="/join"
                className="text-sm text-gray-600 hover:text-purple-600 transition font-medium hidden lg:block"
              >
                Join Circle
              </Link>
              <button className="p-2 text-gray-600 hover:text-purple-600 transition hidden lg:block">
                <Search size={20} />
              </button>
              {user && (
                <button
                  onClick={handleSignOut}
                  className="text-sm text-gray-600 hover:text-purple-600 transition px-3 py-1.5"
                >
                  Sign Out
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Top Nav */}
      <nav className="md:hidden fixed top-0 left-0 right-0 bg-white/95 backdrop-blur-md border-b border-gray-200 z-50">
        <div className="flex items-center justify-between h-14 px-4">
          <Link href="/feed" className="flex items-center">
            <span className="text-xl font-bold gradient-text">nua</span>
          </Link>
          <div className="flex items-center space-x-3">
            <Link
              href="/join"
              className="text-xs text-purple-600 font-medium px-2 py-1"
            >
              Join
            </Link>
            {user && (
              <button
                onClick={handleSignOut}
                className="text-xs text-gray-600 px-2 py-1"
              >
                Out
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Mobile bottom nav */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 safe-area-inset-bottom">
        <div className="flex items-center justify-around h-16 pb-safe">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center flex-1 h-full transition ${
                  isActive ? 'text-purple-600' : 'text-gray-600'
                }`}
              >
                <Icon size={22} />
                <span className="text-xs mt-0.5">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </>
  );
}

