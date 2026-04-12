import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarIcon } from "lucide-react";

interface PeriodSelectorProps {
  years: string[];
  selectedYear: string;
  onYearChange: (year: string) => void;
  selectedMonth: string | null; // null means "All Year"
  onMonthChange: (month: string | null) => void;
}

const MONTHS = [
  { value: "01", label: "Enero" },
  { value: "02", label: "Febrero" },
  { value: "03", label: "Marzo" },
  { value: "04", label: "Abril" },
  { value: "05", label: "Mayo" },
  { value: "06", label: "Junio" },
  { value: "07", label: "Julio" },
  { value: "08", label: "Agosto" },
  { value: "09", label: "Septiembre" },
  { value: "10", label: "Octubre" },
  { value: "11", label: "Noviembre" },
  { value: "12", label: "Diciembre" },
];

export function PeriodSelector({ 
  years, 
  selectedYear, 
  onYearChange, 
  selectedMonth, 
  onMonthChange 
}: PeriodSelectorProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 bg-white/50 backdrop-blur-sm p-2 rounded-xl border border-slate-200 w-full md:w-auto">
      <div className="flex items-center gap-2 px-2 text-slate-500">
        <CalendarIcon className="h-4 w-4" />
        <span className="text-xs font-bold uppercase tracking-wider">Filtro</span>
      </div>
      
      <div className="flex gap-2 flex-1 md:flex-none">
        <Select value={selectedYear} onValueChange={onYearChange}>
          <SelectTrigger className="h-9 text-xs font-medium bg-white border-none shadow-sm min-w-[90px] flex-1 md:flex-none">
            <SelectValue placeholder="Año" />
          </SelectTrigger>
          <SelectContent>
            {years.map(year => (
              <SelectItem key={year} value={year}>{year}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select 
          value={selectedMonth || "all"} 
          onValueChange={(val) => onMonthChange(val === "all" ? null : val)}
        >
          <SelectTrigger className="h-9 text-xs font-medium bg-white border-none shadow-sm min-w-[120px] flex-1 md:flex-none">
            <SelectValue placeholder="Mes" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todo el año</SelectItem>
            {MONTHS.map(month => (
              <SelectItem key={month.value} value={month.value}>{month.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
