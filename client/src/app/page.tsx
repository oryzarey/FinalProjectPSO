'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useAccounts } from '@/hooks/useAccounts';
import { useTransactions } from '@/hooks/useTransactions';
import { useBudgets } from '@/hooks/useBudgets';
import { useAuth } from '@/hooks/useAuth';
import AccountCard from '@/components/AccountCard';
import BottomNav from '@/components/BottomNav';
import { ArrowUpCircle, ArrowDownCircle } from 'lucide-react';
import { formatCurrency } from '@/utils/formatters';
import logo from '@/assets/img/logo.png';

export default function Home() {
  const { user } = useAuth();
  const { accounts, loading: accountsLoading } = useAccounts(user?.id);
  const { income, expense } = useTransactions(user?.id);
  const { budgets, loading: budgetsLoading } = useBudgets(user?.id);

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

  if (!user) return null;

  return (
    <main className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <header className="bg-[#2AC3BE] text-white p-6 rounded-b-[40px] shadow-lg shadow-teal-100">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 relative bg-white rounded-full p-1 overflow-hidden">
              <Image src={logo} alt="User Logo" fill className="object-cover" />
            </div>
            <div>
              <p className="text-white/80 text-xs font-bold uppercase tracking-widest">Good morning,</p>
              <h1 className="text-lg font-bold">{user.username}</h1>
            </div>
          </div>
          <div className="bg-white/20 p-2 rounded-xl backdrop-blur-md">
            <Image src={logo} alt="Brand Logo" width={20} height={20} />
          </div>
        </div>

        {/* Balance Box */}
        <div className="bg-white text-gray-900 p-6 rounded-[32px] shadow-sm">
          <p className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-1">Total Balance</p>
          <h2 className="text-3xl font-black mb-6">
            {formatCurrency(totalBalance)}
          </h2>
          
          <div className="flex gap-3">
            <div className="flex-1 bg-teal-50 p-3 rounded-2xl flex items-center gap-3 border border-teal-100">
              <ArrowUpCircle className="text-[#2AC3BE]" size={24} />
              <div>
                <p className="text-[10px] text-teal-600 font-bold uppercase">Income</p>
                <p className="font-bold text-sm">{formatCurrency(income)}</p>
              </div>
            </div>
            <div className="flex-1 bg-orange-50 p-3 rounded-2xl flex items-center gap-3 border border-orange-100">
              <ArrowDownCircle className="text-[#F5A572]" size={24} />
              <div>
                <p className="text-[10px] text-orange-600 font-bold uppercase">Expense</p>
                <p className="font-bold text-sm">{formatCurrency(expense)}</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="px-6 py-8 space-y-8">
        {/* My Accounts Section */}
        <section>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-gray-900">My Accounts</h3>
            <Link href="/accounts" className="text-sm font-bold text-[#2AC3BE]">
              See all
            </Link>
          </div>
          
          <div className="flex overflow-x-auto gap-4 pb-4 scrollbar-hide -mx-6 px-6">
            {accountsLoading ? (
              <div className="h-32 w-full flex items-center justify-center bg-white rounded-[28px] border border-gray-100">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#2AC3BE]"></div>
              </div>
            ) : accounts.length > 0 ? (
              accounts.map((account) => (
                <div key={account.id} className="min-w-[280px]">
                  <AccountCard account={account} />
                </div>
              ))
            ) : (
              <div className="w-full py-8 bg-white rounded-[28px] border border-dashed border-gray-200 text-center">
                <p className="text-gray-400 text-sm">No accounts found</p>
              </div>
            )}
          </div>
        </section>

        {/* My Budget Section */}
        <section>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-gray-900">My Budget</h3>
            <Link href="/budgets" className="text-sm font-bold text-[#2AC3BE]">
              See all
            </Link>
          </div>

          <div className="space-y-4">
            {budgetsLoading ? (
              <div className="h-24 w-full flex items-center justify-center bg-white rounded-[28px] border border-gray-100">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#2AC3BE]"></div>
              </div>
            ) : budgets.length > 0 ? (
              budgets.map((budget) => (
                <div key={budget.id} className="bg-white p-5 rounded-[28px] border border-gray-100 shadow-sm">
                  <div className="flex justify-between items-center mb-3">
                    <p className="font-bold text-gray-900">{budget.title}</p>
                    <p className="text-sm font-bold text-[#2AC3BE]">{formatCurrency(budget.amount)}</p>
                  </div>
                  <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-[#2AC3BE] h-full rounded-full" 
                      style={{ width: '45%' }}
                    ></div>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-8 bg-white rounded-[28px] border border-dashed border-gray-200 text-center">
                <p className="text-gray-400 text-sm">No budgets set</p>
              </div>
            )}
          </div>
        </section>
      </div>

      <BottomNav />
    </main>
  );
}
