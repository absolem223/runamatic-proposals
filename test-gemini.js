const { GoogleGenerativeAI } = require('@google/generative-ai');

/**
 * Script de prueba para validar la configuración de Gemini 2.0 Flash.
 * Para ejecutar: node test-gemini.js TU_API_KEY
 */

async function testGemini() {
    const apiKey = process.argv[2];
    if (!apiKey) {
        console.error('Error: Por favor proporciona tu API Key como primer argumento.');
        console.log('Uso: node test-gemini.js <API_KEY>');
        process.exit(1);
    }

    try {
        console.log('--- Iniciando prueba de Gemini 2.0 Flash ---');
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ 
            model: "gemini-2.0-flash",
            generationConfig: {
                temperature: 0.7,
                topP: 0.95,
                topK: 64,
            }
        });

        const prompt = "Hola, confirma que eres Gemini 2.0 Flash y que mi configuración de API es correcta. Responde brevemente.";
        console.log(`Prompt: "${prompt}"`);
        
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        console.log('\n--- Respuesta Recibida ---');
        console.log(text);
        console.log('---------------------------');
        console.log('\n✅ ¡Prueba exitosa! El modelo respondió correctamente.');

    } catch (error) {
        console.error('\n❌ Error durante la prueba:');
        console.error(error.message);
        if (error.message.includes('400')) {
            console.error('Sugerencia: El error 400 suele indicar que el modelo "gemini-2.0-flash" no está disponible para tu API key o región, o que hay un parámetro inválido.');
        }
    }
}

testGemini();
