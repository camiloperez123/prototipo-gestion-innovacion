// === ReviewLens — Type Definitions (Business Intelligence Edition) ===

// --- Aspect-Based Sentiment Analysis (ABSA) ---
export interface AspectoABSA {
  aspecto: string;           // Ej: "Calidad del material", "Envío", "Precio"
  sentimiento: 'Positivo' | 'Negativo' | 'Neutro';
  porcentaje_positivo: number;
  porcentaje_negativo: number;
  porcentaje_neutro: number;
  menciones: number;
  modificadores: string[];   // Adjetivos/adverbios: ["rápido", "frágil", "cómodo"]
}

// --- Cluster Temático ---
export interface ClusterTematico {
  nombre: string;            // Ej: "Fricciones en pasarela de pago"
  descripcion: string;
  reseñas_asociadas: number;
  sentimiento_promedio: number; // -100 a +100
  aspectos_relacionados: string[];
}

// --- Frecuencia vs Severidad (Bubble Chart) ---
export interface FrecuenciaSeveridad {
  problema: string;          // Ej: "retraso en el paquete"
  frecuencia: number;        // veces mencionado
  severidad: number;         // -100 a 0 (negativo puro)
  impacto_coste: number;     // estimado relativo 1-100
}

// --- Heatmap Data (Categoría × Aspecto) ---
export interface HeatmapCell {
  categoria: string;         // Ej: "Camisetas", "Pantalones"
  aspecto: string;           // Ej: "Tallaje", "Calidad del tejido"
  sentimiento_medio: number; // -100 a +100
  menciones: number;
}

// --- Resumen Ejecutivo Expandido ---
export interface ResumenEjecutivo {
  resumen_general: string;
  hallazgos_clave: string[];
  oportunidades: string[];
  riesgos: string[];
  recomendacion_estrategica: string;
}

// === MAIN ANALYSIS RESULT ===
export interface AnalysisResult {
  // --- Resumen ---
  resumen_ejecutivo: string;
  resumen_expandido?: ResumenEjecutivo;

  // --- Métricas Core ---
  total_reseñas: number;
  sentiment_global: 'Positivo' | 'Negativo' | 'Mixto' | 'Neutral';
  puntuacion_sentimiento: number; // -100 a +100 (índice continuo)
  nps_estimado: number;
  calificacion_promedio: number;  // 1.0 - 5.0 estrellas

  // --- Distribución de Estrellas (Histograma) ---
  distribucion_estrellas: {
    '1': number;
    '2': number;
    '3': number;
    '4': number;
    '5': number;
  };

  // --- Scores por dimensión ---
  scores: {
    satisfaccion: number;
    calidad_producto: number;
    logistica: number;
    atencion_cliente: number;
  };

  // --- Proporción de Compras Verificadas ---
  compras_verificadas?: {
    verificadas: number;
    no_verificadas: number;
  };

  // --- Temas principales (legacy compatible) ---
  temas_principales: Array<{
    tema: string;
    menciones: number;
    sentimiento: string;
    descripcion: string;
  }>;

  // --- ABSA: Sentimiento por Aspecto ---
  aspectos_absa: AspectoABSA[];

  // --- Clusters Temáticos ---
  clusters_tematicos?: ClusterTematico[];

  // --- Frecuencia vs Severidad (Bubble Chart) ---
  frecuencia_severidad?: FrecuenciaSeveridad[];

  // --- Heatmap: Categoría × Aspecto ---
  heatmap_data?: HeatmapCell[];

  // --- Datos existentes ---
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
  tendencia_tiempo?: Array<{
    fecha: string;
    positivas: number;
    negativas: number;
  }>;

  // --- Reseñas en crudo analizadas (para UI fallback) ---
  rawReviews?: Array<{
    product: string;
    rating: number;
    text: string;
  }>;
}

// === Other Types (unchanged) ===

export interface Product {
  id: string;
  name: string;
  user_id: string;
  total_reviews: number;
  total_analyses: number;
  last_analysis_date: string;
  avg_nps: number;
  avg_sentiment: 'Positivo' | 'Negativo' | 'Mixto' | 'Neutral';
  thumbnail: string;
  thumbnail_emoji?: string;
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

// === SerpApi / Google Maps Types ===
export interface GoogleMapsResult {
  place_id: string;
  data_id: string;
  name: string;
  address: string;
  rating: number;
  reviews_count: number;
  type: string;
  thumbnail?: string;
}

export interface GoogleReview {
  author: string;
  rating: number;
  date: string;
  text: string;
  source: string;
}

export interface ApiConfig {
  serpapi_key: string;
}
