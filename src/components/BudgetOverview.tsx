import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Budget, Transaction } from "@/src/types";
import { motion } from "motion/react";
import { TargetIcon, AlertTriangleIcon, CheckCircle2Icon, Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BudgetOverviewProps {
  budgets: Budget[];
  transactions: Transaction[];
  selectedPeriod: string; // YYYY-MM or YYYY
  onDeleteBudget: (id: string) => void;
}

export function BudgetOverview({ budgets, transactions, selectedPeriod, onDeleteBudget }: BudgetOverviewProps) {
  const budgetStats = useMemo(() => {
    if (budgets.length === 0) return null;

    const periodTransactions = transactions.filter(t => 
      t.type === 'expense' && t.date.startsWith(selectedPeriod)
    );

    const breakdown = budgets.map(budget => {
      const spent = periodTransactions
        .filter(t => t.category === budget.category)
        .reduce((acc, t) => acc + t.amount, 0);
      const percent = (spent / budget.limit) * 100;
      return {
        ...budget,
        spent,
        percent: Math.min(percent, 100),
        isOver: spent > budget.limit
      };
    });

    const totalLimit = budgets.reduce((acc, b) => acc + b.limit, 0);
    const totalSpent = breakdown.reduce((acc, b) => acc + b.spent, 0);
    const totalPercent = Math.min((totalSpent / totalLimit) * 100, 100);

    return {
      totalLimit,
      totalSpent,
      totalPercent,
      breakdown
    };
  }, [budgets, transactions, selectedPeriod]);

  if (!budgetStats) return null;

  return (
    <Card className="border-none shadow-sm bg-white/50 backdrop-blur-sm overflow-hidden w-full">
      <CardHeader className="pb-2 p-4 md:p-6">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <TargetIcon className="h-5 w-5 text-blue-600" /> 
            Estado del Presupuesto
          </CardTitle>
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400">Total Mensual</p>
            <p className={`text-sm font-bold ${budgetStats.totalSpent > budgetStats.totalLimit ? 'text-red-600' : 'text-green-600'}`}>
              {budgetStats.totalSpent.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })}
            </p>
          </div>
        </div>
        
        <div className="mt-4 space-y-2">
          <div className="flex justify-between text-xs font-medium">
            <span>Progreso Total</span>
            <span>{budgetStats.totalPercent.toFixed(0)}%</span>
          </div>
          <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${budgetStats.totalPercent}%` }}
              className={`h-full transition-all duration-500 ${
                budgetStats.totalPercent > 90 ? 'bg-red-500' : 'bg-blue-600'
              }`}
            />
          </div>
          <p className="text-[10px] text-slate-500 text-right">
            Límite total: {budgetStats.totalLimit.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })}
          </p>
        </div>
      </CardHeader>
      
      <CardContent className="p-4 md:p-6 pt-0">
        <div className="grid gap-3 mt-4">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-tight">Desglose por Categoría</p>
          {budgetStats.breakdown.map((item) => (
            <div key={item.id} className="group space-y-1.5 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  {item.isOver ? (
                    <AlertTriangleIcon className="h-3 w-3 text-red-500 shrink-0" />
                  ) : (
                    <CheckCircle2Icon className="h-3 w-3 text-green-500 shrink-0" />
                  )}
                  <span className="text-xs font-semibold truncate">{item.category}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={`text-[10px] font-bold ${item.isOver ? 'text-red-600' : 'text-slate-600'}`}>
                    {item.spent.toLocaleString('es-ES')}€ / {item.limit.toLocaleString('es-ES')}€
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => item.id && onDeleteBudget(item.id)}
                  >
                    <Trash2Icon className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${item.percent}%` }}
                  className={`h-full ${item.isOver ? 'bg-red-500' : 'bg-blue-400'}`}
                />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
