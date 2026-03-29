const { GoogleGenerativeAI } = require('@google/generative-ai');

class GeminiService {
    constructor(apiKey) {
        if (!apiKey) throw new Error('Gemini API Key is required');
        this.genAI = new GoogleGenerativeAI(apiKey);
        this.model = this.genAI.getGenerativeModel({ 
            model: "gemini-2.0-flash", 
            generationConfig: {
                temperature: 0.7,
                topP: 0.95,
                topK: 64,
            }
        });
    }

    async improveText(text, context = '') {
        const prompt = `Actúa como un Consultor Senior de Automatización y Ventas de Runamatic.
Tu tarea es mejorar el siguiente texto para que sea más profesional, persuasivo y claro.
Mantén los términos técnicos en inglés si corresponde (Webhooks, CRM, etc.), pero responde en español.

Texto original: "${text}"
Contexto adicional: ${context}

Devuelve SOLO el texto mejorado, sin introducciones ni comentarios.`;

        const result = await this.model.generateContent(prompt);
        return result.response.text().trim();
    }

    async generateAnalysis(data) {
        const prompt = `Actúa como un Consultor Senior de Runamatic.
Tengo el siguiente borrador de propuesta para un cliente:
Cliente: ${data.clientName}
Tipo de Plan: ${data.planType}
Descripción: ${data.mainDesc}
Valor: ${data.value}

Genera un breve informe consultivo con 3 secciones breves:
1. RESUMEN: Qué estamos resolviendo para este cliente específico.
2. CONSEJO: Un consejo técnico o estratégico para que el cliente maximize su inversión.
3. OPINIÓN: Tu perspectiva experta sobre la solidez de este plan propuesto.

IMPORTANTE: Responde en formato JSON puro con las llaves: resumen, consejo, opinion. 
Sin etiquetas de markdown ni bloques de código.`;

        const result = await this.model.generateContent(prompt);
        const text = result.response.text().trim();
        
        // Match JSON content within code blocks or handle pure JSON string
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
            throw new Error('Lo siento, no pude generar el informe en el formato esperado. Por favor, reintenta.');
        }
        
        return JSON.parse(jsonMatch[0]);
    }

    async suggestItems(goal, planName) {
        const prompt = `Actúa como arquitecto de soluciones en Runamatic.
El cliente quiere contratar el "${planName}".
Su objetivo es: "${goal}"

Sugiere 5 items técnicos cortos (una línea cada uno) que deberían incluirse en la "Configuración Personalizada" o "Funcionalidades".
Empieza cada item con el símbolo "✓".
No incluyas explicaciones, solo la lista de 5 items.`;

        const result = await this.model.generateContent(prompt);
        return result.response.text().trim();
    }
}

module.exports = GeminiService;
