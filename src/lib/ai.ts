import { GoogleGenAI, Type } from "@google/genai";

// Initialize the AI client
// The skill says: Always call Gemini API from the frontend code.
// Use process.env.GEMINI_API_KEY which is exposed via vite.config.ts
const apiKey = (process.env as any).MY_PRO_KEY || process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: apiKey || "" });

export async function parseTransactionsWithAI(content: string | { data: string, mimeType: string }, categories: string[]) {
  try {
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      throw new Error("La clave de API de Gemini no está configurada. Por favor, asegúrate de haberla configurado en el panel de 'Secrets' de AI Studio como GEMINI_API_KEY o MY_PRO_KEY.");
    }

    const prompt = `
      Extract ALL financial transactions from the provided document (ING bank statement).
      
      Available categories: ${categories.join(", ")}
      
      Instructions:
      - Extract every single movement.
      - Map the extracted data to the available categories.
      - Negative amounts are Expenses. Positive amounts are Income or Refunds.
      - Date format must be YYYY-MM-DD.
      - Description should be concise.
      
      Return a JSON array of objects with the following structure:
      {
        "date": "YYYY-MM-DD",
        "description": "Short description",
        "amount": number (absolute value, always positive),
        "category": "One of the available categories",
        "type": "income" or "expense"
      }
      
      IMPORTANT: If there are many transactions, ensure you include ALL of them.
    `;

    const parts: any[] = [{ text: prompt }];
    
    if (typeof content === 'string') {
      parts.push({ text: `Text to parse:\n${content}` });
    } else {
      parts.push({
        inlineData: {
          data: content.data,
          mimeType: content.mimeType
        }
      });
    }

    // Correct usage according to Gemini API skill:
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              date: { type: Type.STRING },
              description: { type: Type.STRING },
              amount: { type: Type.NUMBER },
              category: { type: Type.STRING },
              type: { type: Type.STRING, enum: ["income", "expense"] }
            },
            required: ["date", "description", "amount", "category", "type"]
          }
        }
      }
    });

    if (!response.text) {
      throw new Error("La IA no devolvió ningún resultado.");
    }

    return JSON.parse(response.text);
  } catch (error: any) {
    console.error("Error parsing transactions with Gemini:", error);
    
    // Handle specific API key errors
    if (error.message?.includes("API key not valid") || error.message?.includes("400") || error.message?.includes("403")) {
      throw new Error("Error de Clave API: La clave configurada no es válida. Por favor, asegúrate de haber creado una API Key en Google AI Studio (aistudio.google.com) y haberla pegado en el menú 'Settings' > 'Secrets' de esta aplicación con el nombre GEMINI_API_KEY o MY_PRO_KEY.");
    }
    
    throw new Error(error.message || "Error al procesar el documento con IA");
  }
}
