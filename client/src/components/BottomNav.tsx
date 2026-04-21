'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, History, PieChart, CreditCard, User } from 'lucide-react';

const navItems = [
  { name: 'Home', href: '/', icon: Home },
  { name: 'Transaction', href: '/transactions', icon: History },
  { name: 'Statistics', href: '/statistics', icon: PieChart },
  { name: 'Account', href: '/accounts', icon: CreditCard },
  { name: 'Profile', href: '/profile', icon: User },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-lg border-t border-gray-100 px-4 py-2 z-50 rounded-t-[32px] shadow-[0_-4px_20px_rgba(0,0,0,0.03)]">
      <div className="max-w-md mx-auto flex justify-between items-center">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex flex-col items-center p-3 rounded-2xl transition-all duration-300 ${
                isActive 
                  ? 'text-[#2AC3BE] bg-teal-50 scale-110' 
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <Icon size={22} strokeWidth={isActive ? 3 : 2} />
              <span className={`text-[9px] mt-1 font-black uppercase tracking-tighter ${isActive ? 'opacity-100' : 'opacity-0'}`}>
                {item.name}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
