import { useState, FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { TargetIcon } from "lucide-react";
import { Budget } from "@/src/types";

interface AddBudgetProps {
  categories: string[];
  onAdd: (budget: Omit<Budget, "id">) => void;
}

export function AddBudget({ categories, onAdd }: AddBudgetProps) {
  const [open, setOpen] = useState(false);
  const [limit, setLimit] = useState("");
  const [category, setCategory] = useState<string>("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!limit) return;

    onAdd({
      limit: parseFloat(limit),
      category: category || categories[0] || "Otros",
    });

    setLimit("");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant="outline" className="rounded-full gap-2 w-full sm:w-auto" />
        }
      >
        <TargetIcon className="h-4 w-4" /> Definir Presupuesto
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Establecer Presupuesto General</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Límite Mensual (€)</label>
            <Input
              type="number"
              step="0.01"
              placeholder="0.00"
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Categoría</label>
            <Select value={category || categories[0]} onValueChange={(v) => setCategory(v)}>
              <SelectTrigger>
                <SelectValue placeholder="Selecciona categoría" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" className="w-full mt-4">
            Guardar Presupuesto
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
