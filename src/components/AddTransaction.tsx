import { useState, useEffect, FormEvent } from "react";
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
import { PlusIcon } from "lucide-react";
import { Transaction } from "@/src/types";
import { auth } from "../lib/firebase";

interface AddTransactionProps {
  categories: string[];
  onAdd: (transaction: Omit<Transaction, "id">) => void;
}

export function AddTransaction({ categories, onAdd }: AddTransactionProps) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<string>("");
  const [type, setType] = useState<"income" | "expense">("expense");

  // Set default category when categories load
  useEffect(() => {
    if (categories.length > 0 && !category) setCategory(categories[0]);
  }, [categories]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!amount || !description || !auth.currentUser) return;

    onAdd({
      amount: parseFloat(amount),
      description,
      category: category || categories[0] || "Otros",
      type,
      date: new Date().toISOString().split("T")[0],
      userId: auth.currentUser.uid,
    });

    setAmount("");
    setDescription("");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button className="rounded-full shadow-lg hover:shadow-xl transition-all gap-2 w-full sm:w-auto" />
        }
      >
        <PlusIcon className="h-4 w-4" /> Añadir Transacción
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Nueva Transacción</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="flex gap-2 p-1 bg-muted rounded-lg">
            <Button
              type="button"
              variant={type === "expense" ? "default" : "ghost"}
              className="flex-1 rounded-md"
              onClick={() => setType("expense")}
            >
              Gasto
            </Button>
            <Button
              type="button"
              variant={type === "income" ? "default" : "ghost"}
              className="flex-1 rounded-md"
              onClick={() => setType("income")}
            >
              Ingreso
            </Button>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Cantidad (€)</label>
            <Input
              type="number"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Descripción</label>
            <Input
              placeholder="¿En qué se gastó?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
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
            Guardar Transacción
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
