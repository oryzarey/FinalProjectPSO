'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useTransactions } from '@/hooks/useTransactions';
import { useAccounts } from '@/hooks/useAccounts';
import { useCategories } from '@/hooks/useCategories';
import { apiService } from '@/services/apiService';
import BottomNav from '@/components/BottomNav';
import NumericKeypad from '@/components/NumericKeypad';
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  ArrowUpCircle, 
  ArrowDownCircle, 
  X,
  Calendar,
  ArrowRightLeft
} from 'lucide-react';

type Period = 'Daily' | 'Weekly' | 'Monthly' | 'Yearly';
type TransType = 'expense' | 'income' | 'transfer';

export default function TransactionsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<Period>('Monthly');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isOverlayOpen, setIsOverlayOpen] = useState(false);

  // Add Transaction Form State
  const [amountStr, setAmountStr] = useState('0');
  const [type, setType] = useState<TransType>('expense');
  const [accountId, setAccountId] = useState('');
  const [destAccountId, setDestAccountId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState(new Date().toLocaleDateString('en-CA')); // YYYY-MM-DD local
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      router.push('/login');
    } else {
      setUser(JSON.parse(storedUser));
    }
  }, [router]);

  const { transactions, loading: transLoading, fetchTransactions } = useTransactions(user?.id);
  const { accounts, fetchAccounts } = useAccounts(user?.id);
  const { categories } = useCategories();

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const handleKeyPress = (val: string) => {
    setAmountStr(prev => {
      if (prev === '0' && val !== '.') return val;
      if (val === '.' && prev.includes('.')) return prev;
      return prev + val;
    });
  };

  const handleDelete = () => {
    setAmountStr(prev => (prev.length > 1 ? prev.slice(0, -1) : '0'));
  };

  const handleClear = () => setAmountStr('0');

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

  const periodLabel = useMemo(() => {
    if (selectedPeriod === 'Monthly') {
      return currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    }
    if (selectedPeriod === 'Daily') {
      return currentDate.toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
    }
    if (selectedPeriod === 'Yearly') {
      return currentDate.getFullYear().toString();
    }
    return 'Period';
  }, [currentDate, selectedPeriod]);

  // Use local date for filtering to avoid UTC offset issues
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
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
  }, [transactions, currentDate, selectedPeriod]);

  const summary = useMemo(() => {
    return filteredTransactions.reduce((acc, curr) => {
      if (curr.type === 'income') acc.income += curr.amount;
      else if (curr.type === 'expense') acc.expense += curr.amount;
      return acc;
    }, { income: 0, expense: 0 });
  }, [filteredTransactions]);

  const groupedTransactions = useMemo(() => {
    const groups: { [key: string]: typeof filteredTransactions } = {};
    filteredTransactions.forEach(t => {
      // Group by local date string
      const dateKey = new Date(t.date).toLocaleDateString('en-CA'); 
      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(t);
    });
    return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filteredTransactions]);

  const handleSaveTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (parseFloat(amountStr) <= 0) return alert('Please enter an amount');
    if (!accountId) return alert('Please select an account');
    
    let finalCategoryId = categoryId;
    if (type === 'transfer') {
      if (!destAccountId) return alert('Please select a destination account');
      // Find the 'Transfer' category
      const transferCat = categories.find(c => c.type === 'transfer');
      if (transferCat) finalCategoryId = transferCat.id;
      else return alert('Transfer category not found. Please sync with server.');
    } else {
      if (!categoryId) return alert('Please select a category');
    }

    setIsSubmitting(true);
    try {
      await apiService.createTransaction(user.id, {
        accountId,
        destinationAccountId: type === 'transfer' ? destAccountId : undefined,
        categoryId: finalCategoryId,
        type,
        amount: parseFloat(amountStr),
        date: new Date(date).toISOString(),
        description
      });
      
      // Refresh both transactions and accounts to update total balance
      await Promise.all([fetchTransactions(), fetchAccounts()]);
      
      setIsOverlayOpen(false);
      setAmountStr('0');
      setDescription('');
    } catch (err) {
      alert('Failed to save: ' + (err as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user) return null;

  return (
    <main className="min-h-screen bg-gray-50 pb-24">
      {/* Top Filter */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="flex justify-around p-2">
          {(['Daily', 'Weekly', 'Monthly', 'Yearly'] as Period[]).map((p) => (
            <button
              key={p}
              onClick={() => setSelectedPeriod(p)}
              className={`px-4 py-2 text-xs font-bold uppercase tracking-widest rounded-xl transition-all ${
                selectedPeriod === p ? 'text-[#2AC3BE] bg-teal-50' : 'text-gray-400'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between px-6 py-4">
          <button onClick={handlePrevPeriod} className="p-2 hover:bg-gray-50 rounded-full transition-colors text-gray-400">
            <ChevronLeft size={24} />
          </button>
          <div className="flex items-center gap-2 font-black text-gray-900">
            <Calendar size={18} className="text-[#2AC3BE]" />
            {periodLabel}
          </div>
          <button onClick={handleNextPeriod} className="p-2 hover:bg-gray-50 rounded-full transition-colors text-gray-400">
            <ChevronRight size={24} />
          </button>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Summary Card */}
        <div className="bg-white rounded-[32px] p-6 shadow-sm border border-gray-100 flex justify-between text-center">
          <div className="flex-1">
            <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest mb-1">Income</p>
            <p className="text-sm font-black text-[#2AC3BE]">{formatCurrency(summary.income)}</p>
          </div>
          <div className="w-[1px] bg-gray-100 mx-2"></div>
          <div className="flex-1">
            <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest mb-1">Expense</p>
            <p className="text-sm font-black text-[#F5A572]">{formatCurrency(summary.expense)}</p>
          </div>
          <div className="w-[1px] bg-gray-100 mx-2"></div>
          <div className="flex-1">
            <p className="text-[10px] text-gray-400 uppercase font-black tracking-widest mb-1">Net</p>
            <p className="text-sm font-black text-gray-900">{formatCurrency(summary.income - summary.expense)}</p>
          </div>
        </div>

        {/* Transaction List Grouped by Date */}
        <div className="space-y-8">
          {transLoading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#2AC3BE]"></div>
            </div>
          ) : groupedTransactions.length > 0 ? (
            groupedTransactions.map(([dateKey, items]) => {
              const d = new Date(dateKey);
              const dayName = d.toLocaleDateString('en-US', { weekday: 'long' });
              const dayIncome = items.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
              const dayExpense = items.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);

              return (
                <div key={dateKey} className="space-y-4">
                  <div className="flex justify-between items-end pb-2 border-b-2 border-gray-100">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl font-black text-gray-900 tracking-tighter">{d.getDate()}</span>
                      <div className="flex flex-col">
                        <span className="text-[10px] text-gray-400 font-black uppercase tracking-widest">{dayName}</span>
                        <span className="text-[10px] text-gray-300 font-bold">{d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
                      </div>
                    </div>
                    <div className="flex gap-4 text-[10px] font-black">
                      {dayIncome > 0 && <span className="text-[#2AC3BE]">{formatCurrency(dayIncome)}</span>}
                      {dayExpense > 0 && <span className="text-[#F5A572]">{formatCurrency(dayExpense)}</span>}
                    </div>
                  </div>

                  <div className="space-y-3">
                    {items.map((t) => (
                      <div key={t.id} className="bg-white p-5 rounded-[28px] border border-gray-50 flex justify-between items-center shadow-sm active:scale-[0.98] transition-transform">
                        <div className="flex items-center gap-4">
                          <div className={`p-3 rounded-2xl ${
                            t.type === 'income' ? 'bg-teal-50 text-[#2AC3BE]' : 
                            t.type === 'expense' ? 'bg-orange-50 text-[#F5A572]' : 'bg-blue-50 text-blue-500'
                          }`}>
                            {t.type === 'income' ? <ArrowUpCircle size={22} /> : 
                             t.type === 'expense' ? <ArrowDownCircle size={22} /> : <ArrowRightLeft size={22} />}
                          </div>
                          <div>
                            <p className="font-black text-sm text-gray-900">
                              {t.type === 'transfer' ? 'Transfer' : (t.categoryName || 'General')}
                            </p>
                            <p className="text-xs font-bold text-gray-400">
                              {t.accountName} {t.type === 'transfer' ? `→ ${t.destinationAccountName}` : ''} • {t.description || 'No note'}
                            </p>
                          </div>
                        </div>
                        <p className={`font-black text-sm ${
                          t.type === 'income' ? 'text-[#2AC3BE]' : 
                          t.type === 'expense' ? 'text-[#F5A572]' : 'text-blue-500'
                        }`}>
                          {t.type === 'expense' ? '-' : ''}{formatCurrency(t.amount)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-20 bg-white rounded-[40px] border border-dashed border-gray-200">
              <p className="text-gray-400 font-bold">No transactions found.</p>
            </div>
          )}
        </div>
      </div>

      <button
        onClick={() => setIsOverlayOpen(true)}
        className="fixed bottom-24 right-6 bg-[#2AC3BE] text-white p-4 rounded-full shadow-lg shadow-teal-200 hover:bg-[#1A9E9A] transition-all active:scale-90 z-40"
      >
        <Plus size={24} />
      </button>

      {/* Add Transaction Overlay */}
      {isOverlayOpen && (
        <div className="fixed inset-0 bg-white z-[70] flex flex-col animate-in slide-in-from-bottom duration-300">
          <div className="bg-white border-b border-gray-100">
            <div className="flex items-center p-4">
              <button onClick={() => setIsOverlayOpen(false)} className="text-gray-400 p-2 hover:bg-gray-50 rounded-full transition-colors">
                <X size={24} />
              </button>
              <h3 className="flex-1 text-center font-black text-lg text-gray-900">New Transaction</h3>
              <div className="w-10"></div>
            </div>
            
            <div className="flex gap-1 p-1 mx-6 mb-6 bg-gray-100 rounded-[20px]">
              {(['expense', 'income', 'transfer'] as TransType[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setType(t)}
                  className={`flex-1 py-3 text-xs font-black rounded-[16px] capitalize transition-all ${
                    type === t 
                      ? t === 'expense' ? 'bg-white text-[#F5A572] shadow-sm' 
                      : t === 'income' ? 'bg-white text-[#2AC3BE] shadow-sm'
                      : 'bg-white text-blue-500 shadow-sm'
                      : 'text-gray-400'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-8 space-y-8">
            <div className="flex justify-between items-center border-b-2 border-gray-50 pb-4">
              <span className="text-gray-400 font-black text-xs uppercase tracking-widest">Date</span>
              <input 
                type="date" 
                value={date} 
                onChange={(e) => setDate(e.target.value)}
                className="font-black text-[#2AC3BE] focus:outline-none bg-transparent"
              />
            </div>

            <div className="space-y-2">
              <span className="text-gray-400 font-black text-xs uppercase tracking-widest">Total Amount</span>
              <div className="text-5xl font-black text-gray-900 flex items-baseline gap-2 tracking-tighter">
                <span className="text-xl text-gray-300">Rp</span>
                <span>{parseFloat(amountStr).toLocaleString('id-ID')}</span>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-gray-400 font-black text-xs uppercase tracking-widest mb-3 ml-1">From Account</label>
                <select
                  className="w-full p-5 bg-gray-50 rounded-[24px] border-none focus:ring-2 focus:ring-[#2AC3BE] font-bold text-gray-900 appearance-none"
                  value={accountId}
                  onChange={(e) => setAccountId(e.target.value)}
                >
                  <option value="">Select Account</option>
                  {accounts.map(acc => (
                    <option key={acc.id} value={acc.id}>{acc.name}</option>
                  ))}
                </select>
              </div>

              {type === 'transfer' ? (
                <div>
                  <label className="block text-gray-400 font-black text-xs uppercase tracking-widest mb-3 ml-1">To Account</label>
                  <select
                    className="w-full p-5 bg-gray-50 rounded-[24px] border-none focus:ring-2 focus:ring-[#2AC3BE] font-bold text-gray-900 appearance-none"
                    value={destAccountId}
                    onChange={(e) => setDestAccountId(e.target.value)}
                  >
                    <option value="">Select Destination</option>
                    {accounts.filter(acc => acc.id !== accountId).map(acc => (
                      <option key={acc.id} value={acc.id}>{acc.name}</option>
                    ))}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block text-gray-400 font-black text-xs uppercase tracking-widest mb-3 ml-1">Category</label>
                  <div className="grid grid-cols-3 gap-3">
                    {categories.filter(c => c.type === type).map(cat => (
                      <button
                        key={cat.id}
                        onClick={() => setCategoryId(cat.id)}
                        className={`p-4 text-[10px] font-black rounded-2xl border-2 transition-all text-center uppercase tracking-tighter ${
                          categoryId === cat.id 
                            ? type === 'expense' ? 'border-[#F5A572] bg-orange-50 text-[#F5A572]' : 'border-[#2AC3BE] bg-teal-50 text-[#2AC3BE]'
                            : 'border-gray-50 text-gray-400 bg-gray-50'
                        }`}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-gray-400 font-black text-xs uppercase tracking-widest mb-3 ml-1">Note</label>
                <input
                  type="text"
                  placeholder="What's this for?"
                  className="w-full p-5 bg-gray-50 rounded-[24px] border-none focus:ring-2 focus:ring-[#2AC3BE] font-bold text-gray-900"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="bg-white p-4">
            <NumericKeypad 
              onPress={handleKeyPress} 
              onDelete={handleDelete} 
              onClear={handleClear} 
            />
            <div className="pt-4 px-4 pb-8 bg-gray-50 rounded-b-[40px]">
              <button
                onClick={handleSaveTransaction}
                disabled={isSubmitting}
                className={`w-full py-5 rounded-[24px] font-black shadow-lg transition-all active:scale-95 disabled:opacity-50 text-white ${
                  type === 'expense' ? 'bg-[#F5A572] shadow-orange-100' : 
                  type === 'income' ? 'bg-[#2AC3BE] shadow-teal-100' : 'bg-blue-500 shadow-blue-100'
                }`}
              >
                {isSubmitting ? 'Saving...' : 'Save Transaction'}
              </button>
            </div>
          </div>
        </div>
      )}

      <BottomNav />
    </main>
  );
}
