import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Card, CardContent } from '../../components/ui/card';
import { useWallet } from '../../contexts/WalletContext';
import { Phone, Wifi, Zap, Droplet, Tv, BookOpen, ArrowUpRight, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';
import { TransactionType } from '../../lib/mockData';

export function Services() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { performTransaction, fundWallet, isLoading, balance } = useWallet();
  const type = searchParams.get('type') as TransactionType | null;

  const [amount, setAmount] = useState('');
  const [phone, setPhone] = useState('');
  const [details, setDetails] = useState('');
  const [error, setError] = useState('');

  const services = [
    { id: 'fund', name: 'Fund Wallet', icon: ArrowUpRight, color: 'text-emerald-500 bg-emerald-100 dark:bg-emerald-900/30' },
    { id: 'airtime', name: 'Buy Airtime', icon: Phone, color: 'text-orange-500 bg-orange-100 dark:bg-orange-900/30' },
    { id: 'data', name: 'Buy Data', icon: Wifi, color: 'text-blue-500 bg-blue-100 dark:bg-blue-900/30' },
    { id: 'electricity', name: 'Electricity Bills', icon: Zap, color: 'text-yellow-500 bg-yellow-100 dark:bg-yellow-900/30' },
    { id: 'water', name: 'Water Bills', icon: Droplet, color: 'text-cyan-500 bg-cyan-100 dark:bg-cyan-900/30' },
    { id: 'tv', name: 'Cable TV', icon: Tv, color: 'text-purple-500 bg-purple-100 dark:bg-purple-900/30' },
    { id: 'waec', name: 'WAEC Result', icon: BookOpen, color: 'text-rose-500 bg-rose-100 dark:bg-rose-900/30' },
  ];

  const handleTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) return setError('Invalid amount');
    if (!type) return;

    setError('');
    try {
      if (type === 'fund') {
        await fundWallet(Number(amount));
      } else {
        await performTransaction({
          type,
          amount: Number(amount),
          details: details || `${type.toUpperCase()} Purchase - ${phone}`
        });
      }
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Transaction failed');
    }
  };

  if (!type) {
    return (
      <div className="p-6">
        <h1 className="mb-6 text-2xl font-bold text-slate-900 dark:text-white">Services</h1>
        <div className="grid grid-cols-2 gap-4">
          {services.map((svc) => {
            const Icon = svc.icon;
            return (
              <Card key={svc.id} className="cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-800" onClick={() => navigate(`/services?type=${svc.id}`)}>
                <CardContent className="flex flex-col items-center p-6 text-center">
                  <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl ${svc.color}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">{svc.name}</span>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  const activeService = services.find(s => s.id === type);

  return (
    <div className="flex h-full flex-col bg-white dark:bg-slate-950">
      <div className="flex items-center border-b border-slate-100 p-4 dark:border-slate-800">
        <button onClick={() => navigate('/services')} className="mr-4 rounded-xl p-2 hover:bg-slate-100 dark:hover:bg-slate-800">
          <ArrowLeft className="h-5 w-5 text-slate-900 dark:text-white" />
        </button>
        <h1 className="text-lg font-bold text-slate-900 dark:text-white">{activeService?.name}</h1>
      </div>

      <div className="p-6">
        <motion.form 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          onSubmit={handleTransaction} 
          className="space-y-6"
        >
          {error && (
            <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">
              {error}
            </div>
          )}

          {type !== 'fund' && (
            <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-900">
              <p className="text-sm text-slate-500 dark:text-slate-400">Available Balance</p>
              <p className="text-xl font-bold text-slate-900 dark:text-white">₦{balance.toLocaleString()}</p>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-900 dark:text-slate-200">Amount (₦)</label>
            <Input type="number" required value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" />
          </div>

          {type !== 'fund' && (
            <>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-900 dark:text-slate-200">
                  {type === 'electricity' || type === 'water' || type === 'tv' ? 'Meter/Smartcard Number' : 'Phone Number'}
                </label>
                <Input type="text" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Enter number..." />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-900 dark:text-slate-200">Service Provider / Details</label>
                <Input type="text" value={details} onChange={(e) => setDetails(e.target.value)} placeholder="e.g. MTN, IKEDC, DSTV Compact" />
              </div>
            </>
          )}

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? 'Processing...' : `Confirm ${type === 'fund' ? 'Funding' : 'Payment'}`}
          </Button>
        </motion.form>
      </div>
    </div>
  );
}
