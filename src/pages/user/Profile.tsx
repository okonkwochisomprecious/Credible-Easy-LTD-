import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { Button } from '../../components/ui/button';
import { Card, CardContent } from '../../components/ui/card';
import { User, LogOut, Moon, Sun, ShieldCheck, FileText, Lock } from 'lucide-react';

export function Profile() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [show2FA, setShow2FA] = useState(false);

  return (
    <div className="p-6">
      <h1 className="mb-6 text-2xl font-bold text-slate-900 dark:text-white">Profile</h1>

      <Card className="mb-6 border-slate-100 shadow-sm dark:border-slate-800">
        <CardContent className="flex flex-col items-center p-6 text-center">
          <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 text-3xl font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            {user?.fullName.charAt(0)}
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">{user?.fullName}</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">{user?.email}</p>
          <div className="mt-2 text-xs font-medium text-emerald-600 dark:text-emerald-500">
            {user?.phone} • Verified
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <div className="rounded-2xl border border-slate-100 bg-white p-2 dark:border-slate-800 dark:bg-slate-900">
          <button onClick={toggleTheme} className="flex w-full items-center justify-between p-3 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50">
            <div className="flex items-center space-x-3">
              <div className="rounded-xl bg-slate-100 p-2 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </div>
              <span className="text-sm font-medium text-slate-900 dark:text-white">{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
            </div>
          </button>
          
          <button onClick={() => setShow2FA(!show2FA)} className="flex w-full items-center justify-between p-3 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50">
            <div className="flex items-center space-x-3">
              <div className="rounded-xl bg-blue-100 p-2 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                <Lock className="h-5 w-5" />
              </div>
              <span className="text-sm font-medium text-slate-900 dark:text-white">Two-Factor Auth (2FA)</span>
            </div>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Off</span>
          </button>
          
          {show2FA && (
            <div className="p-4 text-center text-sm text-slate-500 dark:text-slate-400">
              2FA Sandbox Mode: In a production environment, this will generate a QR code for Google Authenticator.
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-2 dark:border-slate-800 dark:bg-slate-900">
          <button className="flex w-full items-center space-x-3 p-3 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50">
            <div className="rounded-xl bg-slate-100 p-2 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <span className="text-sm font-medium text-slate-900 dark:text-white">Privacy Policy</span>
          </button>
          <button className="flex w-full items-center space-x-3 p-3 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50">
            <div className="rounded-xl bg-slate-100 p-2 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
              <FileText className="h-5 w-5" />
            </div>
            <span className="text-sm font-medium text-slate-900 dark:text-white">Terms of Service</span>
          </button>
        </div>

        <Button variant="destructive" onClick={logout} className="w-full">
          <LogOut className="mr-2 h-4 w-4" /> Sign Out
        </Button>
      </div>
    </div>
  );
}
