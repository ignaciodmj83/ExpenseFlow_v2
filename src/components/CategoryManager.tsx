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
import { PlusIcon, SettingsIcon, XIcon } from "lucide-react";
import { auth } from "../lib/firebase";

interface CategoryManagerProps {
  categories: string[];
  onUpdate: (categories: string[]) => void;
}

export function CategoryManager({ categories, onUpdate }: CategoryManagerProps) {
  const [open, setOpen] = useState(false);
  const [newCategory, setNewCategory] = useState("");

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!newCategory || categories.includes(newCategory)) return;
    onUpdate([...categories, newCategory]);
    setNewCategory("");
  };

  const handleRemove = (cat: string) => {
    onUpdate(categories.filter(c => c !== cat));
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button variant="ghost" size="icon" className="rounded-full" />
        }
      >
        <SettingsIcon className="h-4 w-4" />
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Gestionar Categorías</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-4">
          <form onSubmit={handleAdd} className="flex gap-2">
            <Input
              placeholder="Nueva categoría..."
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
            />
            <Button type="submit" size="sm">Añadir</Button>
          </form>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <div key={cat} className="flex items-center gap-1 bg-muted px-2 py-1 rounded-md text-sm">
                {cat}
                <button onClick={() => handleRemove(cat)} className="text-muted-foreground hover:text-destructive">
                  <XIcon className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
