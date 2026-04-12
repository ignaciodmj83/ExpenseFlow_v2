import { useState, useMemo } from "react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  PieChart,
  Pie,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Transaction } from "@/src/types";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

interface DashboardChartsProps {
  transactions: Transaction[];
}

const COLORS = [
  "#3b82f6", // blue
  "#f97316", // orange
  "#a855f7", // purple
  "#ec4899", // pink
  "#eab308", // yellow
  "#22c55e", // green
  "#64748b", // slate
];

const MONTHS = [
  "Ene", "Feb", "Mar", "Abr", "May", "Jun",
  "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"
];

export function DashboardCharts({ transactions }: DashboardChartsProps) {
  const yearlyData = useMemo(() => {
    return MONTHS.map((month, index) => {
      const monthStr = (index + 1).toString().padStart(2, '0');
      const amount = transactions
        .filter(t => t.type === 'expense' && t.date.includes(`-${monthStr}-`))
        .reduce((acc, t) => acc + t.amount, 0);
      return { month, amount, index };
    });
  }, [transactions]);

  const categoryData = useMemo(() => {
    const grouped = transactions
      .filter(t => t.type === 'expense')
      .reduce((acc, t) => {
        const existing = acc.find((item) => item.name === t.category);
        if (existing) {
          existing.value += t.amount;
        } else {
          acc.push({ name: t.category, value: t.amount });
        }
        return acc;
      }, [] as { name: string; value: number }[]);

    return grouped.sort((a, b) => b.value - a.value);
  }, [transactions]);

  return (
    <div className="grid gap-4 grid-cols-1 lg:grid-cols-2 w-full min-w-0">
      <div className="min-w-0 w-full">
        <Card className="border-none shadow-sm bg-white/50 backdrop-blur-sm h-full">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-bold text-slate-500 uppercase tracking-wider">Gastos por Mes</CardTitle>
          </CardHeader>
          <CardContent className="h-[250px] md:h-[300px] pt-4 px-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={yearlyData}>
                <XAxis
                  dataKey="month"
                  stroke="#94a3b8"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `${value}€`}
                />
                <Tooltip
                  cursor={{ fill: "rgba(0,0,0,0.05)" }}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "none",
                    boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)",
                    fontSize: '12px'
                  }}
                  formatter={(value: number) => [`${value.toLocaleString('es-ES')}€`, 'Gasto']}
                />
                <Bar
                  dataKey="amount"
                  fill="#3b82f6"
                  radius={[4, 4, 0, 0]}
                  barSize={20}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="min-w-0 w-full">
        <Card className="border-none shadow-sm bg-white/50 backdrop-blur-sm h-full">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-bold text-slate-500 uppercase tracking-wider">Desglose por Categoría</CardTitle>
          </CardHeader>
          <CardContent className="h-[250px] md:h-[300px] pt-4 px-2">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {categoryData.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "none",
                      boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)",
                      fontSize: '12px'
                    }}
                    formatter={(value: number) => [`${value.toLocaleString('es-ES')}€`, 'Gasto']}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-xs italic">
                Sin datos para este periodo
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
