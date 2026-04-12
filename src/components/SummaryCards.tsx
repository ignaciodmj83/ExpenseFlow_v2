import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Transaction } from "@/src/types";
import { ArrowDownIcon, ArrowUpIcon, WalletIcon } from "lucide-react";
import { motion } from "motion/react";

interface SummaryCardsProps {
  transactions: Transaction[];
}

export function SummaryCards({ transactions }: SummaryCardsProps) {
  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((acc, t) => acc + t.amount, 0);

  const totalExpenses = transactions
    .filter((t) => t.type === "expense")
    .reduce((acc, t) => acc + t.amount, 0);

  const balance = totalIncome - totalExpenses;

  const cards = [
    {
      title: "Saldo Total",
      amount: balance,
      icon: WalletIcon,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Ingresos Totales",
      amount: totalIncome,
      icon: ArrowUpIcon,
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      title: "Gastos Totales",
      amount: totalExpenses,
      icon: ArrowDownIcon,
      color: "text-red-600",
      bg: "bg-red-50",
    },
  ];

  return (
    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 w-full">
      {cards.map((card, index) => (
        <motion.div
          key={card.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="min-w-0"
        >
          <Card className="overflow-hidden border-none shadow-sm bg-white/50 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground truncate pr-2">
                {card.title}
              </CardTitle>
              <div className={`${card.bg} p-2 rounded-full shrink-0`}>
                <card.icon className={`h-4 w-4 ${card.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-xl md:text-2xl font-bold truncate">
                {card.amount.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
