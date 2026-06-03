// === ReviewLens — Type Definitions ===

export interface AnalysisResult {
  resumen_ejecutivo: string;
  total_reseñas: number;
  sentiment_global: 'Positivo' | 'Negativo' | 'Mixto' | 'Neutral';
  nps_estimado: number;
  scores: {
    satisfaccion: number;
    calidad_producto: number;
    logistica: number;
    atencion_cliente: number;
  };
  temas_principales: Array<{
    tema: string;
    menciones: number;
    sentimiento: string;
    descripcion: string;
  }>;
  puntos_fuertes: string[];
  puntos_criticos: string[];
  acciones_recomendadas: Array<{
    prioridad: 'Alta' | 'Media' | 'Baja';
    accion: string;
    impacto: string;
  }>;
  distribucion_sentimiento: {
    positivas: number;
    negativas: number;
    neutras: number;
  };
  palabras_clave: Array<{
    palabra: string;
    frecuencia: number;
    tipo: 'positiva' | 'negativa' | 'neutral';
  }>;
  tendencia_tiempo: Array<{
    fecha: string;
    positivas: number;
    negativas: number;
  }>;
}

export interface Product {
  id: string;
  name: string;
  user_id: string;
  total_reviews: number;
  total_analyses: number;
  last_analysis_date: string;
  avg_nps: number;
  avg_sentiment: 'Positivo' | 'Negativo' | 'Mixto' | 'Neutral';
  thumbnail_emoji: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  plan: 'free' | 'starter' | 'pro';
  analyses_count: number;
  analyses_limit: number;
  stripe_customer_id?: string;
  stripe_subscription_id?: string;
  created_at: string;
}

export interface AnalysisRecord {
  id: string;
  user_id: string;
  product_id: string;
  product_name: string;
  created_at: string;
  title: string;
  review_count: number;
  sentiment: string;
  nps: number;
  result: AnalysisResult;
}
