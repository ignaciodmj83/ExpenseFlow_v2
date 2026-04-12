import { useState, useEffect, useMemo } from "react";
import { 
  collection, 
  onSnapshot, 
  addDoc, 
  setDoc,
  query, 
  orderBy, 
  where,
  getDocFromServer,
  doc
} from "firebase/firestore";
import { onAuthStateChanged, getRedirectResult, User } from "firebase/auth";
import { auth, db, signInWithGoogle, logout } from "./lib/firebase";
import { Transaction, Budget, AppConfig } from "./types";
import { SummaryCards } from "./components/SummaryCards";
import { TransactionList } from "./components/TransactionList";
import { AddTransaction } from "./components/AddTransaction";
import { AddBudget } from "./components/AddBudget";
import { DashboardCharts } from "./components/DashboardCharts";
import { ImportCSV } from "./components/ImportCSV";
import { CategoryManager } from "./components/CategoryManager";
import { PeriodSelector } from "./components/PeriodSelector";
import { BudgetOverview } from "./components/BudgetOverview";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion, AnimatePresence } from "motion/react";
import { 
  LayoutDashboardIcon, 
  ListIcon, 
  TrendingUpIcon, 
  LogOutIcon, 
  LogInIcon,
  TargetIcon,
  AlertCircleIcon
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DEFAULT_CATEGORIES } from "./constants";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [categories, setCategories] = useState<string[]>(DEFAULT_CATEGORIES);
  const [error, setError] = useState<string | null>(null);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
  const [selectedMonth, setSelectedMonth] = useState<string | null>(new Date().toISOString().slice(5, 7));

  useEffect(() => {
    // Handle redirect result on mobile after Google login redirect
    getRedirectResult(auth).catch(() => {});

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!user) return;

    // Listen to config (categories)
    const unsubConfig = onSnapshot(doc(db, "config", "app"), (snapshot) => {
      if (snapshot.exists()) {
        setCategories((snapshot.data() as AppConfig).categories);
      } else {
        // Initialize with defaults if not exists
        setDoc(doc(db, "config", "app"), { categories: DEFAULT_CATEGORIES });
      }
    });

    // Listen to transactions
    const qTransactions = query(collection(db, "transactions"), orderBy("date", "desc"));
    const unsubTransactions = onSnapshot(qTransactions, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction));
      setTransactions(data);
    });

    // Listen to budgets
    const qBudgets = collection(db, "budgets");
    const unsubBudgets = onSnapshot(qBudgets, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Budget));
      setBudgets(data);
    });

    return () => {
      unsubConfig();
      unsubTransactions();
      unsubBudgets();
    };
  }, [user]);

  const handleUpdateCategories = async (newCategories: string[]) => {
    try {
      await setDoc(doc(db, "config", "app"), { categories: newCategories });
    } catch (err) {
      setError("No se pudieron actualizar las categorías.");
    }
  };

  const handleAddTransaction = async (newTransaction: Omit<Transaction, "id">) => {
    try {
      await addDoc(collection(db, "transactions"), newTransaction);
    } catch (err) {
      setError("No se pudo guardar la transacción.");
    }
  };

  const handleAddBudget = async (newBudget: Omit<Budget, "id">) => {
    try {
      // Use category as ID to ensure only one budget per category
      // We trim and replace slashes to avoid subcollection issues
      const budgetId = newBudget.category.trim().replace(/\//g, '-');
      if (!budgetId) throw new Error("La categoría no puede estar vacía");
      
      await setDoc(doc(db, "budgets", budgetId), newBudget);
      setError(null);
    } catch (err: any) {
      console.error("Error saving budget:", err);
      // If it's a permission error, it might be due to the rules
      const message = err.code === 'permission-denied' 
        ? "No tienes permiso para guardar presupuestos. Revisa las reglas de seguridad."
        : (err.message || 'Error desconocido');
      setError(`No se pudo guardar el presupuesto: ${message}`);
    }
  };

  const handleDeleteBudget = async (budgetId: string) => {
    try {
      const { deleteDoc } = await import("firebase/firestore");
      await deleteDoc(doc(db, "budgets", budgetId));
      setError(null);
    } catch (err: any) {
      console.error("Error deleting budget:", err);
      setError(`No se pudo eliminar el presupuesto: ${err.message || 'Error desconocido'}`);
    }
  };

  const handleImportCSV = async (imported: Omit<Transaction, "id">[]) => {
    try {
      for (const t of imported) {
        await addDoc(collection(db, "transactions"), t);
      }
    } catch (err) {
      setError("Error al importar algunas transacciones.");
    }
  };

  const filteredTransactions = useMemo(() => {
    const period = selectedMonth ? `${selectedYear}-${selectedMonth}` : selectedYear;
    return transactions.filter(t => t.date.startsWith(period));
  }, [transactions, selectedYear, selectedMonth]);

  const years = useMemo(() => {
    const uniqueYears = Array.from(new Set(transactions.map(t => t.date.split('-')[0])));
    if (uniqueYears.length === 0) return [new Date().getFullYear().toString()];
    return (uniqueYears as string[]).sort((a, b) => b.localeCompare(a));
  }, [transactions]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] p-4">
        <Card className="w-full max-w-md border-none shadow-2xl bg-white/80 backdrop-blur-md">
          <CardHeader className="text-center space-y-4">
            <div className="mx-auto bg-blue-600 p-4 rounded-2xl shadow-xl w-fit">
              <TrendingUpIcon className="h-12 w-12 text-white" />
            </div>
            <CardTitle className="text-3xl font-black tracking-tight">ExpenseFlow</CardTitle>
            <p className="text-slate-500 font-medium">Gestiona tus finanzas compartidas con elegancia.</p>
          </CardHeader>
          <CardContent>
            <Button onClick={signInWithGoogle} className="w-full h-12 text-lg font-semibold gap-3 rounded-xl shadow-lg hover:shadow-xl transition-all">
              <LogInIcon className="h-5 w-5" /> Iniciar sesión con Google
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans selection:bg-blue-100">
      {/* Background Decor */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-blue-100/50 rounded-full blur-[120px]" />
        <div className="absolute top-[60%] -right-[10%] w-[30%] h-[30%] bg-purple-100/50 rounded-full blur-[100px]" />
      </div>

      <div className="relative max-w-6xl mx-auto px-4 py-6 md:py-12">
        <header className="flex flex-col gap-6 mb-8 md:mb-12 w-full">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 w-full">
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-1">
              <h1 className="text-3xl md:text-4xl font-black tracking-tight text-slate-900 flex items-center gap-3">
                <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-200 shrink-0">
                  <TrendingUpIcon className="h-6 w-6 md:h-8 md:w-8 text-white" />
                </div>
                <span>ExpenseFlow</span>
              </h1>
              <div className="flex items-center gap-2 px-1">
                <p className="text-slate-500 text-sm md:text-base font-medium">{user.displayName?.split(' ')[0]}</p>
                <span className="text-slate-300">|</span>
                <button onClick={logout} className="text-slate-400 hover:text-red-500 transition-colors flex items-center gap-1 text-xs md:text-sm font-medium">
                  <LogOutIcon className="h-3 w-3" /> Salir
                </button>
              </div>
            </motion.div>
            
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <PeriodSelector 
                years={years}
                selectedYear={selectedYear}
                onYearChange={setSelectedYear}
                selectedMonth={selectedMonth}
                onMonthChange={setSelectedMonth}
              />
              <CategoryManager categories={categories} onUpdate={handleUpdateCategories} />
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <AddTransaction categories={categories} onAdd={handleAddTransaction} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <AddBudget categories={categories} onAdd={handleAddBudget} />
              <ImportCSV categories={categories} onImport={handleImportCSV} setError={setError} />
            </div>
          </div>
        </header>

        <AnimatePresence>
          {error && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mb-6">
              <div className="bg-red-50 border border-red-100 text-red-700 px-4 py-3 rounded-xl flex items-center gap-3">
                <AlertCircleIcon className="h-5 w-5" />
                <p className="text-sm font-medium">{error}</p>
                <button onClick={() => setError(null)} className="ml-auto text-red-400 hover:text-red-600">×</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <main className="space-y-6 md:space-y-8 w-full">
          <SummaryCards transactions={filteredTransactions} />

          <BudgetOverview 
            budgets={budgets} 
            transactions={transactions} 
            selectedPeriod={selectedMonth ? `${selectedYear}-${selectedMonth}` : selectedYear}
            onDeleteBudget={handleDeleteBudget}
          />

          <Tabs defaultValue="dashboard" className="w-full flex flex-col gap-6">
            <div className="flex items-center justify-center md:justify-start overflow-x-auto pb-1">
              <TabsList className="bg-white/50 backdrop-blur-sm border p-1 rounded-xl shrink-0">
                <TabsTrigger value="dashboard" className="rounded-lg gap-2 data-[state=active]:bg-white data-[state=active]:shadow-sm px-4 md:px-6 py-2">
                  <LayoutDashboardIcon className="h-4 w-4" /> Panel
                </TabsTrigger>
                <TabsTrigger value="transactions" className="rounded-lg gap-2 data-[state=active]:bg-white data-[state=active]:shadow-sm px-4 md:px-6 py-2">
                  <ListIcon className="h-4 w-4" /> Lista
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="dashboard" className="mt-0 space-y-6 md:space-y-8 w-full">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="w-full">
                <DashboardCharts transactions={filteredTransactions} />
              </motion.div>
              
              <div className="space-y-4 w-full">
                <h2 className="text-xl font-bold px-1 text-slate-800">Actividad en el Periodo</h2>
                <TransactionList transactions={filteredTransactions.slice(0, 10)} />
              </div>
            </TabsContent>

            <TabsContent value="transactions" className="mt-0 w-full">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full">
                <div className="space-y-4 w-full">
                  <h2 className="text-xl font-bold px-1 text-slate-800">Transacciones del Periodo</h2>
                  <TransactionList transactions={filteredTransactions} />
                </div>
              </motion.div>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}
