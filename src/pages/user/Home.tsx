import { useAuth } from '../../contexts/AuthContext';
import { useWallet } from '../../contexts/WalletContext';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { formatNaira } from '../../lib/utils';
import { Wallet, Phone, Wifi, Zap, Droplet, Tv, BookOpen, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';

export function Home() {
  const { user } = useAuth();
  const { balance, transactions } = useWallet();

  const recentTransactions = transactions.slice(0, 3);

  const quickActions = [
    { name: 'Airtime', icon: Phone, color: 'bg-orange-500', path: '/services?type=airtime' },
    { name: 'Data', icon: Wifi, color: 'bg-blue-500', path: '/services?type=data' },
    { name: 'Electricity', icon: Zap, color: 'bg-yellow-500', path: '/services?type=electricity' },
    { name: 'Cable TV', icon: Tv, color: 'bg-purple-500', path: '/services?type=tv' },
  ];

  return (
    <div className="flex flex-col space-y-6 p-6 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">Good to see you,</p>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">{user?.fullName.split(' ')[0]}</h1>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-200 font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
          {user?.fullName.charAt(0)}
        </div>
      </div>

      {/* Wallet Balance */}
      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <Card className="overflow-hidden border-0 bg-emerald-600 text-white shadow-xl shadow-emerald-600/20 dark:bg-emerald-700 dark:shadow-none">
          <CardContent className="p-6">
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center space-x-2 text-emerald-100">
                <Wallet className="h-5 w-5" />
                <span className="text-sm font-medium">Available Balance</span>
              </div>
            </div>
            <div className="mb-6">
              <h2 className="text-4xl font-bold tracking-tight">{formatNaira(balance)}</h2>
            </div>
            <div className="flex space-x-3">
              <Button asChild variant="secondary" className="w-full bg-white text-emerald-700 hover:bg-slate-50 dark:bg-emerald-900 dark:text-white dark:hover:bg-emerald-800">
                <Link to="/services?type=fund">
                  <ArrowUpRight className="mr-2 h-4 w-4" />
                  Fund Wallet
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Quick Actions */}
      <div className="grid grid-cols-4 gap-4">
        {quickActions.map((action, i) => {
          const Icon = action.icon;
          return (
            <motion.div
              key={action.name}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: i * 0.1 }}
              className="flex flex-col items-center space-y-2"
            >
              <Link
                to={action.path}
                className={`flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-md transition-transform hover:scale-105 active:scale-95 ${action.color}`}
              >
                <Icon className="h-6 w-6" />
              </Link>
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                {action.name}
              </span>
            </motion.div>
          );
        })}
      </div>

      {/* Recent Transactions */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Recent Activity</h3>
          <Link to="/transactions" className="text-sm font-medium text-emerald-600 dark:text-emerald-500">
            View All
          </Link>
        </div>
        
        <div className="space-y-3">
          {recentTransactions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center dark:border-slate-800">
              <p className="text-sm text-slate-500 dark:text-slate-400">No recent transactions</p>
            </div>
          ) : (
            recentTransactions.map((tx) => (
              <Card key={tx.id} className="border-slate-100 shadow-none dark:border-slate-800">
                <CardContent className="flex items-center justify-between p-4">
                  <div className="flex items-center space-x-4">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-full ${
                      tx.type === 'fund' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30' : 'bg-rose-100 text-rose-600 dark:bg-rose-900/30'
                    }`}>
                      {tx.type === 'fund' ? <ArrowUpRight className="h-5 w-5" /> : <Zap className="h-5 w-5" />}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">{tx.details}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{new Date(tx.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className={`text-sm font-bold ${tx.type === 'fund' ? 'text-emerald-600 dark:text-emerald-500' : 'text-slate-900 dark:text-slate-200'}`}>
                    {tx.type === 'fund' ? '+' : '-'}{formatNaira(tx.amount)}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
