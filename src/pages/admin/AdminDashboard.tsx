import { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useWallet } from "../../contexts/WalletContext";
import { useTheme } from "../../contexts/ThemeContext";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Users, Activity, LogOut, Moon, Sun, Settings } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { formatNaira } from "../../lib/utils";
import { User } from "../../lib/mockData";
import { Transaction } from "../../lib/mockData";
import { db } from "../../firebase";
import { collection, getDocs } from "firebase/firestore";

export function AdminDashboard() {
  const { logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { getAllTransactions } = useWallet();
  const [activeTab, setActiveTab] = useState<"overview" | "users">("overview");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const txs = await getAllTransactions();
        setTransactions(txs);

        const usersSnap = await getDocs(collection(db, "users"));
        const usersData = usersSnap.docs.map(
          (doc) => ({ id: doc.id, ...doc.data() }) as User,
        );
        setAllUsers(usersData);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [getAllTransactions]);

  const totalVolume = transactions.reduce((acc, curr) => acc + curr.amount, 0);
  const totalUsers = allUsers.length;
  const successCount = transactions.filter(
    (t) => t.status === "success",
  ).length;

  const chartData = [
    { name: "Mon", volume: 4000 },
    { name: "Tue", volume: 3000 },
    { name: "Wed", volume: 2000 },
    { name: "Thu", volume: 2780 },
    { name: "Fri", volume: 1890 },
    { name: "Sat", volume: 2390 },
    { name: "Sun", volume: Math.max(3490, totalVolume / 10) }, // Fake dynamic data
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200">
        Loading admin panel...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Sidebar - Hidden on mobile, visible on lg */}
      <aside className="w-64 hidden flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:flex">
        <div className="flex h-16 items-center px-6 text-lg font-bold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800">
          Credible Easy Admin
        </div>
        <nav className="flex-1 space-y-2 p-4">
          <Button
            variant={activeTab === "overview" ? "secondary" : "ghost"}
            className="w-full justify-start"
            onClick={() => setActiveTab("overview")}
          >
            <Activity className="mr-2 h-4 w-4" /> Overview
          </Button>
          <Button
            variant={activeTab === "users" ? "secondary" : "ghost"}
            className="w-full justify-start"
            onClick={() => setActiveTab("users")}
          >
            <Users className="mr-2 h-4 w-4" /> Manage Users
          </Button>
        </nav>
        <div className="border-t border-slate-200 p-4 dark:border-slate-800">
          <Button
            variant="ghost"
            className="w-full justify-start"
            onClick={toggleTheme}
          >
            {theme === "dark" ? (
              <>
                <Sun className="mr-2 h-4 w-4" /> Light Mode
              </>
            ) : (
              <>
                <Moon className="mr-2 h-4 w-4" /> Dark Mode
              </>
            )}
          </Button>
          <Button
            variant="destructive"
            className="w-full justify-start mt-2"
            onClick={logout}
          >
            <LogOut className="mr-2 h-4 w-4" /> Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6 dark:border-slate-800 dark:bg-slate-900 lg:hidden">
          <span className="font-bold text-slate-900 dark:text-white">
            Admin Panel
          </span>
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="icon" onClick={toggleTheme}>
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() =>
                setActiveTab(activeTab === "overview" ? "users" : "overview")
              }
            >
              <Users className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={logout}>
              <LogOut className="h-4 w-4 text-red-500" />
            </Button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === "overview" && (
            <>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                Dashboard Overview
              </h1>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-slate-500 dark:text-slate-400">
                      Total Volume
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-slate-900 dark:text-white">
                      {formatNaira(totalVolume)}
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-slate-500 dark:text-slate-400">
                      Total Users
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-slate-900 dark:text-white">
                      {totalUsers}
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-slate-500 dark:text-slate-400">
                      Successful Tx
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-slate-900 dark:text-white">
                      {successCount}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Transaction Volume (Week)</CardTitle>
                </CardHeader>
                <CardContent className="h-[300px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke={theme === "dark" ? "#334155" : "#e2e8f0"}
                      />
                      <XAxis
                        dataKey="name"
                        axisLine={false}
                        tickLine={false}
                        tick={{
                          fill: theme === "dark" ? "#94a3b8" : "#64748b",
                        }}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{
                          fill: theme === "dark" ? "#94a3b8" : "#64748b",
                        }}
                        tickFormatter={(val) => `₦${val}`}
                      />
                      <Tooltip
                        cursor={{
                          fill: theme === "dark" ? "#334155" : "#f1f5f9",
                        }}
                        contentStyle={{
                          backgroundColor:
                            theme === "dark" ? "#1e293b" : "#fff",
                          border: "none",
                          borderRadius: "8px",
                        }}
                      />
                      <Bar
                        dataKey="volume"
                        fill="#10b981"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </>
          )}

          {activeTab === "users" && (
            <>
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                  Manage Users
                </h1>
              </div>
              <Card>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left border-collapse">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800/50 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                      <tr>
                        <th className="px-6 py-4 font-medium">Name</th>
                        <th className="px-6 py-4 font-medium">Email</th>
                        <th className="px-6 py-4 font-medium">Role</th>
                        <th className="px-6 py-4 font-medium">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {allUsers.map((u) => (
                        <tr
                          key={u.id}
                          className="bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800/50"
                        >
                          <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">
                            {u.fullName}
                          </td>
                          <td className="px-6 py-4 text-slate-500 dark:text-slate-400">
                            {u.email}
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`rounded-xl px-2.5 py-0.5 text-xs font-semibold ${u.role === "admin" ? "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400" : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400"}`}
                            >
                              {u.role}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 group text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400"
                            >
                              <Settings className="h-4 w-4 mr-1" /> Edit
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
