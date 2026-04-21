'use client';

import { useState } from 'react';
import { useAccounts } from '@/hooks/useAccounts';
import { useAuth } from '@/hooks/useAuth';
import BottomNav from '@/components/BottomNav';
import AccountCard from '@/components/AccountCard';
import { Plus, X, Trash2 } from 'lucide-react';
import { Account } from '@/types';
import { formatCurrency } from '@/utils/formatters';

export default function AccountsPage() {
  const { user } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  
  const [name, setName] = useState('');
  const [type, setType] = useState('Bank');
  const [balance, setBalance] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { accounts, loading, addAccount, updateAccount, deleteAccount } = useAccounts(user?.id);

  const handleOpenAdd = () => {
    setEditingAccount(null);
    setName('');
    setType('Bank');
    setBalance('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (account: Account) => {
    setEditingAccount(account);
    setName(account.name);
    setType(account.type);
    setBalance(account.balance.toString());
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = {
        name,
        type,
        balance: balance === '' ? 0 : parseFloat(balance),
      };

      if (editingAccount) {
        await updateAccount(editingAccount.id, payload);
      } else {
        await addAccount(payload);
      }
      setIsModalOpen(false);
    } catch (err) {
      alert('Operation failed: ' + (err as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!editingAccount) return;
    if (!confirm('Are you sure you want to delete this account?')) return;
    
    setIsSubmitting(true);
    try {
      await deleteAccount(editingAccount.id);
      setIsModalOpen(false);
    } catch (err) {
      alert('Delete failed: ' + (err as Error).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user) return null;

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

  return (
    <main className="min-h-screen bg-gray-50 pb-24">
      <header className="bg-white p-6 border-b border-gray-100 sticky top-0 z-10">
        <h1 className="text-xl font-bold text-gray-900">Accounts</h1>
      </header>

      <div className="p-6 space-y-6">
        <div className="bg-gradient-to-r from-[#2AC3BE] to-[#7DD8D5] rounded-[32px] p-8 text-white shadow-lg shadow-teal-100">
          <p className="text-white/80 text-xs font-bold uppercase tracking-wider mb-1">Available Balance</p>
          <h2 className="text-3xl font-black">{formatCurrency(totalBalance)}</h2>
        </div>

        <section>
          <h3 className="text-lg font-bold text-gray-900 mb-4">My Account</h3>
          <div className="grid gap-4">
            {loading ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#2AC3BE]"></div>
              </div>
            ) : accounts.length > 0 ? (
              accounts.map((account) => (
                <AccountCard 
                  key={account.id} 
                  account={account} 
                  onClick={handleOpenEdit}
                />
              ))
            ) : (
              <div className="text-center py-12 bg-white rounded-[32px] border border-dashed border-gray-200">
                <p className="text-gray-400 text-sm">No accounts yet. Tap + to add one.</p>
              </div>
            )}
          </div>
        </section>
      </div>

      <button
        onClick={handleOpenAdd}
        className="fixed bottom-24 right-6 bg-[#2AC3BE] text-white p-4 rounded-full shadow-lg shadow-teal-200 hover:bg-[#1A9E9A] transition-all active:scale-90 z-40"
      >
        <Plus size={24} />
      </button>

      {/* Account Modal (Add/Edit) */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-[60]">
          <div className="bg-white rounded-[40px] w-full max-w-md p-8 relative shadow-2xl animate-in fade-in zoom-in duration-300">
            <button onClick={() => setIsModalOpen(false)} className="absolute right-6 top-6 text-gray-400 hover:text-gray-600 p-2 bg-gray-50 rounded-full">
              <X size={20} />
            </button>
            <h3 className="text-2xl font-black mb-8">{editingAccount ? 'Edit Account' : 'New Account'}</h3>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2 ml-1">Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. BCA, OVO, Cash"
                  className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-[#2AC3BE] focus:outline-none font-bold text-gray-900"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2 ml-1">Type</label>
                <select
                  className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-[#2AC3BE] focus:outline-none bg-white font-bold text-gray-900"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                >
                  <option value="Bank">Bank</option>
                  <option value="E-Wallet">E-Wallet</option>
                  <option value="Cash">Cash</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2 ml-1">Balance</label>
                <input
                  type="number"
                  placeholder="0"
                  className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-[#2AC3BE] focus:outline-none font-bold text-gray-900"
                  value={balance}
                  onChange={(e) => setBalance(e.target.value)}
                />
              </div>
              <div className="flex gap-3 mt-4">
                {editingAccount && (
                  <button type="button" onClick={handleDelete} disabled={isSubmitting} className="flex-1 bg-red-50 text-red-500 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-red-100 transition-all active:scale-95 disabled:opacity-50">
                    <Trash2 size={20} /> Delete
                  </button>
                )}
                <button type="submit" disabled={isSubmitting} className={`flex-[2] py-4 rounded-2xl font-bold shadow-lg transition-all active:scale-95 disabled:opacity-50 text-white ${editingAccount ? 'bg-gray-900 shadow-gray-200' : 'bg-[#2AC3BE] shadow-teal-100'}`}>
                  {isSubmitting ? 'Saving...' : editingAccount ? 'Update Account' : 'Add Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <BottomNav />
    </main>
  );
}
