'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useTransactions } from '@/hooks/useTransactions';
import { useAuth } from '@/hooks/useAuth';
import BottomNav from '@/components/BottomNav';
import { 
  Moon, 
  UserPlus, 
  Wallet, 
  Info, 
  Trash2, 
  LogOut, 
  ChevronRight,
} from 'lucide-react';
import { formatCurrency } from '@/utils/formatters';
import { useRouter } from 'next/navigation';
import logo from '@/assets/img/logo.png';

export default function ProfilePage() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [isDarkMode, setIsDarkMode] = useState(false);

  const { income, expense } = useTransactions(user?.id);

  const handleClearLocalData = () => {
    if (confirm('Are you sure you want to clear local data? This will log you out.')) {
      localStorage.clear();
      router.push('/login');
    }
  };

  if (!user) return null;

  return (
    <main className="min-h-screen bg-gray-50 pb-24">
      <div className="bg-white p-6 border-b border-gray-100 flex items-center gap-4">
        <div className="w-16 h-16 relative overflow-hidden rounded-full border-2 border-[#2AC3BE]">
          <Image src={logo} alt="Profile Logo" fill className="object-cover" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900">{user.username}</h2>
          <p className="text-sm text-gray-500">{user.email}</p>
        </div>
      </div>

      <div className="p-6 space-y-6">
        <div className="bg-gradient-to-r from-[#2AC3BE] to-[#7DD8D5] rounded-[32px] p-6 text-white shadow-lg shadow-teal-100 flex justify-between divide-x divide-white/20">
          <div className="flex-1 pr-4 text-center">
            <p className="text-white/80 text-[10px] font-bold uppercase tracking-wider mb-1">Income</p>
            <p className="text-lg font-bold">{formatCurrency(income)}</p>
          </div>
          <div className="flex-1 pl-6 text-center">
            <p className="text-white/80 text-[10px] font-bold uppercase tracking-wider mb-1">Outcome</p>
            <p className="text-lg font-bold">{formatCurrency(expense)}</p>
          </div>
        </div>

        <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 flex items-center justify-between border-b border-gray-50">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gray-50 rounded-xl text-gray-600">
                <Moon size={20} />
              </div>
              <span className="font-bold text-gray-700">Dark Mode</span>
            </div>
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)} 
              className={`w-12 h-6 rounded-full transition-colors relative ${isDarkMode ? 'bg-[#2AC3BE]' : 'bg-gray-200'}`}
            >
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${isDarkMode ? 'left-7' : 'left-1'}`} />
            </button>
          </div>

          <button className="w-full p-4 flex items-center justify-between border-b border-gray-50 active:bg-gray-50">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gray-50 rounded-xl text-gray-600">
                <UserPlus size={20} />
              </div>
              <span className="font-bold text-gray-700">Invite Friends</span>
            </div>
            <ChevronRight size={18} className="text-gray-400" />
          </button>

          <button 
            onClick={() => router.push('/accounts')} 
            className="w-full p-4 flex items-center justify-between border-b border-gray-50 active:bg-gray-50"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gray-50 rounded-xl text-gray-600">
                <Wallet size={20} />
              </div>
              <span className="font-bold text-gray-700">My Wallet</span>
            </div>
            <ChevronRight size={18} className="text-gray-400" />
          </button>

          <button className="w-full p-4 flex items-center justify-between active:bg-gray-50">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gray-50 rounded-xl text-gray-600">
                <Info size={20} />
              </div>
              <span className="font-bold text-gray-700">About us</span>
            </div>
            <ChevronRight size={18} className="text-gray-400" />
          </button>
        </div>

        <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 overflow-hidden">
          <button 
            onClick={handleClearLocalData} 
            className="w-full p-4 flex items-center gap-3 text-red-600 active:bg-red-50 transition-colors"
          >
            <div className="p-2 bg-red-50 rounded-xl">
              <Trash2 size={20} />
            </div>
            <span className="font-bold">Hapus Data Lokal</span>
          </button>

          <button 
            onClick={logout} 
            className="w-full p-4 flex items-center gap-3 text-red-600 active:bg-red-50 transition-colors"
          >
            <div className="p-2 bg-red-50 rounded-xl">
              <LogOut size={20} />
            </div>
            <span className="font-bold">Logout</span>
          </button>
        </div>
      </div>
      <BottomNav />
    </main>
  );
}
