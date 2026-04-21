'use client';

import { useState, useMemo } from 'react';
import { useTransactions } from '@/hooks/useTransactions';
import { useAccounts } from '@/hooks/useAccounts';
import { useAuth } from '@/hooks/useAuth';
import BottomNav from '@/components/BottomNav';
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  PieChart as PieIcon
} from 'lucide-react';
import { formatCurrency } from '@/utils/formatters';
import { useRouter } from 'next/navigation';

type Period = 'Daily' | 'Weekly' | 'Monthly' | 'Yearly';
type ViewType = 'expense' | 'income';

export default function StatisticsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [viewType, setViewType] = useState<ViewType>('expense');
  const [selectedPeriod, setSelectedPeriod] = useState<Period>('Monthly');
  const [currentDate, setCurrentDate] = useState(new Date());

  const { transactions, loading: transLoading } = useTransactions(user?.id);
  const { accounts } = useAccounts(user?.id);

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

  const handlePrevPeriod = () => {
    const newDate = new Date(currentDate);
    if (selectedPeriod === 'Monthly') newDate.setMonth(newDate.getMonth() - 1);
    else if (selectedPeriod === 'Daily') newDate.setDate(newDate.getDate() - 1);
    else if (selectedPeriod === 'Yearly') newDate.setFullYear(newDate.getFullYear() - 1);
    setCurrentDate(newDate);
  };

  const handleNextPeriod = () => {
    const newDate = new Date(currentDate);
    if (selectedPeriod === 'Monthly') newDate.setMonth(newDate.getMonth() + 1);
    else if (selectedPeriod === 'Daily') newDate.setDate(newDate.getDate() + 1);
    else if (selectedPeriod === 'Yearly') newDate.setFullYear(newDate.getFullYear() + 1);
    setCurrentDate(newDate);
  };

  const statsData = useMemo(() => {
    const filtered = transactions.filter(t => {
      if (t.type !== viewType) return false;
      const tDate = new Date(t.date);
      if (selectedPeriod === 'Monthly') {
        return tDate.getMonth() === currentDate.getMonth() && tDate.getFullYear() === currentDate.getFullYear();
      }
      if (selectedPeriod === 'Daily') {
        return tDate.toDateString() === currentDate.toDateString();
      }
      if (selectedPeriod === 'Yearly') {
        return tDate.getFullYear() === currentDate.getFullYear();
      }
      return true;
    });

    const totalsByCategory: { [key: string]: { name: string, amount: number, color: string } } = {};
    let grandTotal = 0;

    const colors = viewType === 'expense' 
      ? ['#F5A572', '#F5C842', '#EF4444', '#EC4899', '#8B5CF6', '#F97316', '#DC2626'] 
      : ['#2AC3BE', '#48CAE4', '#10B981', '#3B82F6', '#6366F1', '#22D3EE', '#059669'];

    filtered.forEach(t => {
      const catName = t.categoryName || 'Other';
      if (!totalsByCategory[catName]) {
        totalsByCategory[catName] = { 
          name: catName, 
          amount: 0, 
          color: colors[Object.keys(totalsByCategory).length % colors.length] 
        };
      }
      totalsByCategory[catName].amount += t.amount;
      grandTotal += t.amount;
    });

    return {
      items: Object.values(totalsByCategory).sort((a, b) => b.amount - a.amount),
      grandTotal
    };
  }, [transactions, viewType, currentDate, selectedPeriod]);

  if (!user) return null;

  return (
    <main className="min-h-screen bg-gray-50 pb-24">
      <div className="bg-white sticky top-0 z-10 shadow-sm">
        <div className="flex p-4 gap-2">
          <button onClick={() => setViewType('expense')} className={`flex-1 py-3 rounded-2xl font-black transition-all ${viewType === 'expense' ? 'bg-orange-50 text-[#F5A572] ring-2 ring-[#F5A572]/20' : 'text-gray-400'}`}>
            Expense
          </button>
          <button onClick={() => setViewType('income')} className={`flex-1 py-3 rounded-2xl font-black transition-all ${viewType === 'income' ? 'bg-teal-50 text-[#2AC3BE] ring-2 ring-[#2AC3BE]/20' : 'text-gray-400'}`}>
            Income
          </button>
        </div>
        <div className="flex items-center justify-between px-6 py-2 border-t border-gray-50">
          <select value={selectedPeriod} onChange={(e) => setSelectedPeriod(e.target.value as Period)} className="text-xs font-black text-gray-900 bg-transparent focus:outline-none uppercase tracking-widest">
            <option value="Daily">Daily</option>
            <option value="Weekly">Weekly</option>
            <option value="Monthly">Monthly</option>
            <option value="Yearly">Yearly</option>
          </select>
          <div className="flex items-center gap-2">
            <button onClick={handlePrevPeriod} className="p-2 hover:bg-gray-100 rounded-full text-gray-400">
              <ChevronLeft size={20} />
            </button>
            <span className="text-xs font-black text-gray-900 min-w-[100px] text-center uppercase tracking-tighter">
              {currentDate.toLocaleDateString('en-US', selectedPeriod === 'Monthly' ? { month: 'long', year: 'numeric' } : { year: 'numeric' })}
            </span>
            <button onClick={handleNextPeriod} className="p-2 hover:bg-gray-100 rounded-full text-gray-400">
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-8">
        <section className="flex flex-col items-center justify-center py-10 bg-white rounded-[40px] shadow-sm border border-gray-50 relative">
          <div className="relative w-64 h-64 flex items-center justify-center">
            <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
              <circle cx="18" cy="18" r="15.915" fill="transparent" stroke="#f8fafc" strokeWidth="3.5" />
              {statsData.items.reduce((acc, item, idx) => {
                const percentage = (item.amount / statsData.grandTotal) * 100;
                const offset = acc.totalOffset;
                acc.elements.push(
                  <circle key={idx} cx="18" cy="18" r="15.915" fill="transparent" stroke={item.color} strokeWidth="4.5" strokeDasharray={`${percentage} ${100 - percentage}`} strokeDashoffset={-offset} className="transition-all duration-1000 ease-out" strokeLinecap="round" />
                );
                acc.totalOffset += percentage;
                return acc;
              }, { elements: [] as any[], totalOffset: 0 }).elements}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mb-1">Total {viewType}</p>
              <p className={`text-xl font-black tracking-tighter ${viewType === 'expense' ? 'text-[#F5A572]' : 'text-[#2AC3BE]'}`}>
                {formatCurrency(statsData.grandTotal)}
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h3 className="text-lg font-black text-gray-900 ml-1">Categories</h3>
          <div className="space-y-3">
            {transLoading ? (
              <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#2AC3BE]"></div></div>
            ) : statsData.items.length > 0 ? (
              statsData.items.map((item, idx) => (
                <div key={idx} className="bg-white p-5 rounded-[28px] border border-gray-50 shadow-sm flex items-center justify-between active:scale-[0.98] transition-transform">
                  <div className="flex items-center gap-4">
                    <div className="w-4 h-12 rounded-2xl" style={{ backgroundColor: item.color }}></div>
                    <div>
                      <p className="font-black text-gray-900 text-sm">{item.name}</p>
                      <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">{((item.amount / statsData.grandTotal) * 100).toFixed(1)}%</p>
                    </div>
                  </div>
                  <p className="font-black text-gray-900">{formatCurrency(item.amount)}</p>
                </div>
              ))
            ) : (
              <div className="text-center py-16 bg-white rounded-[40px] border border-dashed border-gray-200">
                <PieIcon size={48} className="mx-auto text-gray-100 mb-2" />
                <p className="text-gray-400 font-bold text-sm">No data available</p>
              </div>
            )}
          </div>
        </section>
      </div>

      <button onClick={() => router.push('/transactions')} className="fixed bottom-24 right-6 bg-[#2AC3BE] text-white p-4 rounded-full shadow-lg shadow-teal-200 hover:bg-[#1A9E9A] transition-all active:scale-90 z-40">
        <Plus size={24} />
      </button>
      <BottomNav />
    </main>
  );
}
