import { useState, ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FileUpIcon, Loader2Icon } from "lucide-react";
import { Transaction, Category } from "@/src/types";
import { auth } from "../lib/firebase";
import { parseTransactionsWithAI } from "../lib/ai";

interface ImportCSVProps {
  categories: string[];
  onImport: (transactions: Omit<Transaction, "id">[]) => void;
  setError: (error: string | null) => void;
}

export function ImportCSV({ categories, onImport, setError }: ImportCSVProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [aiStatus, setAiStatus] = useState<{ hasKey: boolean, keyLength: number } | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));

  const checkAiStatus = () => {
    const key = (process.env as any).MY_PRO_KEY || process.env.GEMINI_API_KEY;
    setAiStatus({
      hasKey: !!key && key !== 'MY_GEMINI_API_KEY' && key.length > 5,
      keyLength: key?.length || 0
    });
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64String = (reader.result as string).split(',')[1];
        resolve(base64String);
      };
      reader.onerror = error => reject(error);
    });
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !auth.currentUser) return;

    setLoading(true);
    setError(null);
    try {
      if (file.type === "application/pdf") {
        // For large PDFs, we should ideally chunk them. 
        // Since we are sending the whole base64, let's keep it simple but add a warning for very large files
        if (file.size > 5 * 1024 * 1024) { // > 5MB
          console.warn("Archivo PDF grande detectado. El procesamiento puede tardar.");
        }

        const base64 = await fileToBase64(file);
        const transactions = await parseTransactionsWithAI({ data: base64, mimeType: file.type }, categories);
        
        if (!Array.isArray(transactions)) {
          throw new Error("La IA no devolvió una lista de transacciones válida.");
        }

        const formatted = transactions.map((t: any) => ({
          ...t,
          userId: auth.currentUser!.uid,
        }));
        
        onImport(formatted);
      } else if (file.type === 'text/csv' || file.name.endsWith('.csv')) {
        const reader = new FileReader();
        reader.onload = async (event) => {
          try {
            const text = event.target?.result as string;
            const lines = text.split("\n").slice(1); // Skip header
            
            const imported: Omit<Transaction, "id">[] = lines
              .map((line) => {
                const parts = line.split(",");
                if (parts.length < 3) return null;
                
                const [day, description, amount, category, type] = parts;
                if (!day || !amount) return null;
                
                const dayNum = day.trim().padStart(2, '0');
                const date = `${selectedMonth}-${dayNum.slice(-2)}`;
                
                return {
                  date,
                  description: description.trim(),
                  amount: parseFloat(amount),
                  category: (category?.trim() as Category) || "Otros",
                  type: (type?.trim() as "income" | "expense") || "expense",
                  userId: auth.currentUser!.uid,
                };
              })
              .filter((t): t is Omit<Transaction, "id"> => t !== null);

            if (imported.length === 0) {
              throw new Error("No se encontraron transacciones válidas en el CSV.");
            }

            onImport(imported);
          } catch (err: any) {
            setError(`Error en CSV: ${err.message}`);
          }
        };
        reader.readAsText(file);
      }
      setOpen(false);
    } catch (error: any) {
      console.error("Error importing file:", error);
      let message = error.message || "Error desconocido";
      try {
        const parsed = JSON.parse(message);
        if (parsed.error?.message) message = parsed.error.message;
      } catch (e) {
        // Not JSON, keep original message
      }
      setError(`Error al importar: ${message}`);
    } finally {
      setLoading(false);
      // Reset input
      e.target.value = '';
    }
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      setOpen(isOpen);
      if (isOpen) checkAiStatus();
    }}>
      <DialogTrigger
        render={
          <Button variant="ghost" className="rounded-full gap-2" disabled={loading} />
        }
      >
        {loading ? <Loader2Icon className="h-4 w-4 animate-spin" /> : <FileUpIcon className="h-4 w-4" />} 
        {loading ? "Procesando..." : "Importar"}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Importar Transacciones</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-4">
          {aiStatus && !aiStatus.hasKey && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800 flex flex-col gap-2">
              <div className="flex items-start gap-2">
                <span>⚠️</span>
                <span>
                  <strong>Atención:</strong> El servidor no detecta una clave de API válida. 
                  Asegúrate de configurarla en <strong>Secrets</strong> como <code>MY_PRO_KEY</code> o <code>GEMINI_API_KEY</code>.
                </span>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                className="h-7 text-[10px] w-fit"
                onClick={(e) => {
                  e.preventDefault();
                  checkAiStatus();
                }}
              >
                Reintentar detección
              </Button>
            </div>
          )}
          <div className="space-y-2">
            <label className="text-sm font-medium">Mes de importación (solo para CSV)</label>
            <Input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              disabled={loading}
            />
          </div>
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              Soporta archivos **CSV** y **PDF** bancarios.
            </p>
            <p className="text-xs text-muted-foreground">
              Formato CSV: <code>día, descripción, cantidad, categoría, tipo</code>
            </p>
          </div>
          <div className="grid w-full max-w-sm items-center gap-1.5">
            <label className="text-sm font-medium">Seleccionar archivo</label>
            <input
              type="file"
              accept=".csv,.pdf"
              onChange={handleFileUpload}
              disabled={loading}
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>
          {loading && (
            <div className="flex items-center justify-center gap-2 text-sm text-blue-600 font-medium py-2">
              <Loader2Icon className="h-4 w-4 animate-spin" />
              Analizando documento con IA...
            </div>
          )}
          <p className="text-[10px] text-slate-400 text-center mt-2">
            Nota: Esta función requiere una clave de API de Gemini configurada en los ajustes del proyecto.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
