import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Transaction } from "@/src/types";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { motion, AnimatePresence } from "motion/react";
import { CATEGORY_COLORS } from "../constants";

interface TransactionListProps {
  transactions: Transaction[];
}

export function TransactionList({ transactions }: TransactionListProps) {
  return (
    <div className="rounded-xl border bg-white/50 backdrop-blur-sm overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead>Fecha</TableHead>
            <TableHead>Descripción</TableHead>
            <TableHead>Categoría</TableHead>
            <TableHead className="text-right">Cantidad</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <AnimatePresence mode="popLayout">
            {transactions.map((transaction) => (
              <motion.tr
                key={transaction.id}
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="group hover:bg-muted/30 transition-colors"
              >
                <TableCell className="font-medium text-muted-foreground">
                  {format(new Date(transaction.date), "dd MMM, yyyy", { locale: es })}
                </TableCell>
                <TableCell className="font-medium">
                  {transaction.description}
                </TableCell>
                <TableCell>
                  <Badge
                    variant="secondary"
                    className={`${CATEGORY_COLORS[transaction.category] || 'bg-gray-100 text-gray-700'} border-none font-medium`}
                  >
                    {transaction.category}
                  </Badge>
                </TableCell>
                <TableCell className={`text-right font-bold ${
                  transaction.type === "income" ? "text-green-600" : "text-slate-900"
                }`}>
                  {transaction.type === "income" ? "+" : "-"}
                  {transaction.amount.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' })}
                </TableCell>
              </motion.tr>
            ))}
          </AnimatePresence>
        </TableBody>
      </Table>
    </div>
  );
}
