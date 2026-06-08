import { Home, Grid, FileText, User } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '../../lib/utils';

export function BottomNav() {
  const location = useLocation();
  const path = location.pathname;

  const tabs = [
    { name: 'Home', path: '/dashboard', icon: Home },
    { name: 'Services', path: '/services', icon: Grid },
    { name: 'History', path: '/transactions', icon: FileText },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  return (
    <div className="fixed bottom-0 z-50 w-full border-t border-slate-200 bg-white/80 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/80">
      <div className="mx-auto flex h-16 max-w-md items-center justify-around px-4">
        {tabs.map((tab) => {
          const isActive = path.startsWith(tab.path);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.name}
              to={tab.path}
              className={cn(
                "flex flex-col items-center justify-center space-y-1 rounded-xl p-2 transition-colors",
                isActive ? "text-emerald-600 dark:text-emerald-400" : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-50"
              )}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[10px] font-medium">{tab.name}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
