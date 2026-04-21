'use client';

import { Account } from '../types';
import { Wallet, Banknote } from 'lucide-react';

interface AccountCardProps {
  account: Account;
  onClick?: (account: Account) => void;
}

export default function AccountCard({ account, onClick }: AccountCardProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const isBank = account.type === 'Bank';

  return (
    <div
      onClick={() => onClick?.(account)}
      className={`relative overflow-hidden p-6 rounded-[32px] text-white shadow-lg transition-all active:scale-[0.97] cursor-pointer h-40 flex flex-col justify-between ${
        isBank 
          ? 'bg-gradient-to-br from-[#4B7BE5] to-[#2AC3BE]' 
          : 'bg-gradient-to-br from-[#9B6DD5] to-[#48CAE4]'
      }`}
    >
      {/* Decorative circles */}
      <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 rounded-full blur-2xl"></div>
      <div className="absolute -left-4 -bottom-4 w-32 h-32 bg-black/5 rounded-full blur-2xl"></div>

      <div className="flex justify-between items-start relative z-10">
        <div className="p-3 bg-white/20 backdrop-blur-md rounded-2xl">
          {isBank ? <Banknote size={24} /> : <Wallet size={24} />}
        </div>
        <span className="text-[10px] font-black uppercase tracking-widest bg-white/20 px-3 py-1 rounded-full backdrop-blur-md">
          {account.type}
        </span>
      </div>

      <div className="relative z-10">
        <p className="text-white/80 text-xs font-bold mb-1">{account.name}</p>
        <p className="text-2xl font-black tracking-tight">
          {formatCurrency(account.balance)}
        </p>
      </div>
    </div>
  );
}
