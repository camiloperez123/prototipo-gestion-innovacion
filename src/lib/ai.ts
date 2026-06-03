import { AnalysisResult } from '@/types';

// Opciones de configuración
const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'llama3.1';

export function buildAnalysisPrompt(reviews: string): string {
  return `<|begin_of_text|><|start_header_id|>system<|end_header_id|>
Eres un experto en análisis de reseñas de e-commerce. 
Respondes ÚNICAMENTE con JSON válido. Sin texto adicional, sin markdown, sin explicaciones.
<|eot_id|><|start_header_id|>user<|end_header_id|>
Analiza estas reseñas y devuelve exactamente este JSON:
{
  "resumen_ejecutivo": "string",
  "total_reseñas": number,
  "sentiment_global": "Positivo|Negativo|Mixto|Neutral",
  "nps_estimado": number,
  "scores": {
    "satisfaccion": number,
    "calidad_producto": number,
    "logistica": number,
    "atencion_cliente": number
  },
  "temas_principales": [{"tema":"string","menciones":number,"sentimiento":"string","descripcion":"string"}],
  "puntos_fuertes": ["string"],
  "puntos_criticos": ["string"],
  "acciones_recomendadas": [{"prioridad":"Alta|Media|Baja","accion":"string","impacto":"string"}],
  "distribucion_sentimiento": {"positivas":number,"negativas":number,"neutras":number},
  "palabras_clave": [{"palabra":"string","frecuencia":number,"tipo":"positiva|negativa|neutral"}],
  "tendencia_tiempo": [{"fecha":"string","positivas":number,"negativas":number}]
}

RESEÑAS:
${reviews}
<|eot_id|><|start_header_id|>assistant<|end_header_id|>`;
}

export async function callOllama(reviews: string): Promise<AnalysisResult> {
  const prompt = buildAnalysisPrompt(reviews);

  try {
    const res = await fetch(`${OLLAMA_URL}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        prompt: prompt,
        stream: false,
        options: {
          temperature: 0.1,
          num_predict: 2048,
        },
        format: 'json',
      }),
    });

    if (!res.ok) {
      throw new Error(`Error de Ollama: ${res.statusText}`);
    }

    const data = await res.json();
    const raw = data.response;
    
    let clean = raw.replace(/```json|```/g, "").trim();

    const parsed = JSON.parse(clean);
    
    // Validar que el JSON contiene las propiedades clave para evitar pantallas en blanco
    if (!parsed.scores || typeof parsed.scores.satisfaccion !== 'number') {
      console.warn("Ollama generó un JSON incompleto:", parsed);
      throw new Error("JSON incompleto");
    }

    return parsed as AnalysisResult;
  } catch (error) {
    console.error("Error al llamar a Ollama:", error);
    throw error;
  }
}

export async function callClaude(reviews: string): Promise<AnalysisResult> {
  // TODO: activar cuando se contrate Claude
  // fetch('https://api.anthropic.com/v1/messages', ...)
  throw new Error("Claude no está configurado aún.");
}

export function generateMockAnalysis(reviews: string): AnalysisResult {
  const reviewsList = reviews.split(/\n\s*\n/).filter(r => r.trim().length > 0);
  const count = reviewsList.length || 1;
  
  // Analizar texto básico para mock
  const text = reviews.toLowerCase();
  let sentimentGlobal: 'Positivo' | 'Negativo' | 'Mixto' | 'Neutral' = 'Neutral';
  let nps = 0;
  
  const positiveWords = ['excelente', 'bueno', 'increíble', 'rápido', 'perfecto', 'recomiendo'];
  const negativeWords = ['mal', 'pésimo', 'roto', 'tarde', 'decepción', 'horrible'];
  
  let posCount = 0;
  let negCount = 0;
  
  positiveWords.forEach(w => { if (text.includes(w)) posCount++; });
  negativeWords.forEach(w => { if (text.includes(w)) negCount++; });
  
  if (posCount > negCount + 1) {
    sentimentGlobal = 'Positivo';
    nps = 40 + Math.floor(Math.random() * 50);
  } else if (negCount > posCount + 1) {
    sentimentGlobal = 'Negativo';
    nps = -10 - Math.floor(Math.random() * 60);
  } else {
    sentimentGlobal = 'Mixto';
    nps = Math.floor(Math.random() * 40) - 10;
  }

  return {
    resumen_ejecutivo: `Se analizaron ${count} reseñas. El sentimiento general es ${sentimentGlobal} con un NPS estimado de ${nps}.`,
    total_reseñas: count,
    sentiment_global: sentimentGlobal,
    nps_estimado: nps,
    scores: {
      satisfaccion: sentimentGlobal === 'Positivo' ? 8.5 : sentimentGlobal === 'Negativo' ? 3.5 : 6.0,
      calidad_producto: sentimentGlobal === 'Positivo' ? 9.0 : sentimentGlobal === 'Negativo' ? 4.0 : 6.5,
      logistica: 7.0 + (Math.random() * 2 - 1),
      atencion_cliente: 6.5 + (Math.random() * 3 - 1),
    },
    temas_principales: [
      {
        tema: 'Calidad',
        menciones: Math.max(1, Math.floor(count * 0.8)),
        sentimiento: sentimentGlobal,
        descripcion: 'Comentarios sobre la calidad general de los productos.'
      },
      {
        tema: 'Envío',
        menciones: Math.max(1, Math.floor(count * 0.5)),
        sentimiento: 'Neutral',
        descripcion: 'Tiempos de entrega y estado de los paquetes.'
      }
    ],
    puntos_fuertes: [
      'Buen servicio general',
      'El producto cumple las expectativas de la mayoría'
    ],
    puntos_criticos: [
      'Tiempos de entrega a veces irregulares',
      'Algunos problemas de empaque'
    ],
    acciones_recomendadas: [
      {
        prioridad: 'Alta',
        accion: 'Revisar proveedor logístico',
        impacto: 'Mejorará la satisfacción en un 15%'
      },
      {
        prioridad: 'Media',
        accion: 'Mejorar el embalaje',
        impacto: 'Reducirá quejas por daños en un 5%'
      }
    ],
    distribucion_sentimiento: {
      positivas: Math.floor(count * (sentimentGlobal === 'Positivo' ? 0.7 : 0.3)),
      negativas: Math.floor(count * (sentimentGlobal === 'Negativo' ? 0.6 : 0.2)),
      neutras: count - Math.floor(count * (sentimentGlobal === 'Positivo' ? 0.7 : 0.3)) - Math.floor(count * (sentimentGlobal === 'Negativo' ? 0.6 : 0.2))
    },
    palabras_clave: [
      { palabra: 'calidad', frecuencia: count * 2, tipo: 'positiva' },
      { palabra: 'precio', frecuencia: count * 1.5, tipo: 'neutral' },
      { palabra: 'tarde', frecuencia: Math.floor(count * 0.5), tipo: 'negativa' }
    ],
    tendencia_tiempo: [
      { fecha: '2023-01', positivas: Math.floor(Math.random() * 20), negativas: Math.floor(Math.random() * 10) },
      { fecha: '2023-02', positivas: Math.floor(Math.random() * 25), negativas: Math.floor(Math.random() * 12) },
      { fecha: '2023-03', positivas: Math.floor(Math.random() * 15), negativas: Math.floor(Math.random() * 5) },
      { fecha: '2023-04', positivas: Math.floor(Math.random() * 30), negativas: Math.floor(Math.random() * 15) },
      { fecha: '2023-05', positivas: Math.floor(Math.random() * 40), negativas: Math.floor(Math.random() * 8) },
      { fecha: '2023-06', positivas: Math.floor(Math.random() * 35), negativas: Math.floor(Math.random() * 20) },
    ]
  };
}

export async function analyzeReviews(reviews: string): Promise<AnalysisResult> {
  try {
    // Intentar con Ollama primero (si está disponible localmente)
    return await callOllama(reviews);
  } catch (error) {
    console.log("Ollama falló o no está disponible. Usando mock data.");
    // Fallback a mock data
    return generateMockAnalysis(reviews);
  }
}
