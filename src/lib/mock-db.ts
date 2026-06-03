// === ReviewLens — Base de Datos Mock (localStorage) ===

import type { AnalysisResult, AnalysisRecord, UserProfile } from '@/types'

const ANALYSES_KEY = 'reviewlens_analyses'
const USERS_KEY = 'reviewlens_users'

// ─── Helpers ───

function getStoredAnalyses(): AnalysisRecord[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(ANALYSES_KEY)
    if (!raw) return []
    return JSON.parse(raw)
  } catch {
    return []
  }
}

function setStoredAnalyses(analyses: AnalysisRecord[]) {
  if (typeof window === 'undefined') return
  localStorage.setItem(ANALYSES_KEY, JSON.stringify(analyses))
}

// ─── Datos de ejemplo pre-sembrados ───

const SAMPLE_ANALYSES: AnalysisRecord[] = [
  {
    id: 'analysis-seed-1',
    user_id: 'user-demo-1',
    created_at: '2026-05-20T14:30:00Z',
    title: 'Análisis Tienda de Electrónica',
    review_count: 45,
    sentiment: 'Positivo',
    nps: 62,
    result: {
      resumen_ejecutivo:
        'La tienda de electrónica presenta un rendimiento sólido con alta satisfacción del cliente. Los productos más valorados son los auriculares inalámbricos y los cargadores rápidos. Se detectan quejas puntuales sobre tiempos de envío en zonas rurales y embalaje insuficiente para productos frágiles. En general, la relación calidad-precio es percibida como excelente.',
      total_reseñas: 45,
      sentiment_global: 'Positivo',
      nps_estimado: 62,
      scores: {
        satisfaccion: 8.1,
        calidad_producto: 8.4,
        logistica: 6.9,
        atencion_cliente: 7.5,
      },
      temas_principales: [
        {
          tema: 'Calidad de producto',
          menciones: 28,
          sentimiento: 'Positivo',
          descripcion: 'Los clientes destacan la durabilidad y el acabado premium de los productos electrónicos.',
        },
        {
          tema: 'Relación calidad-precio',
          menciones: 22,
          sentimiento: 'Positivo',
          descripcion: 'Se perciben los precios como competitivos frente a otras tiendas online del sector.',
        },
        {
          tema: 'Tiempos de envío',
          menciones: 15,
          sentimiento: 'Negativo',
          descripcion: 'Entregas lentas en zonas rurales y periféricas, con retrasos de 3-5 días sobre lo estimado.',
        },
        {
          tema: 'Embalaje',
          menciones: 9,
          sentimiento: 'Negativo',
          descripcion: 'Varios productos frágiles llegaron con embalaje insuficiente, generando daños en tránsito.',
        },
        {
          tema: 'Atención postventa',
          menciones: 11,
          sentimiento: 'Positivo',
          descripcion: 'Resolución rápida de incidencias y buen trato por parte del equipo de soporte.',
        },
      ],
      puntos_fuertes: [
        'Excelente relación calidad-precio en accesorios tecnológicos',
        'Atención al cliente rápida y efectiva',
        'Amplio catálogo con productos actualizados',
        'Garantía extendida bien valorada por los compradores',
      ],
      puntos_criticos: [
        'Tiempos de envío superiores a lo prometido en zonas rurales',
        'Embalaje deficiente para productos frágiles como pantallas y auriculares',
        'Falta de seguimiento proactivo en pedidos retrasados',
      ],
      acciones_recomendadas: [
        {
          prioridad: 'Alta',
          accion: 'Mejorar el embalaje con protección adicional para productos frágiles',
          impacto: 'Reducción estimada del 60% en reclamaciones por daños en tránsito',
        },
        {
          prioridad: 'Alta',
          accion: 'Negociar con operadores logísticos para zonas rurales',
          impacto: 'Mejora del NPS en 8-12 puntos al reducir tiempos de entrega',
        },
        {
          prioridad: 'Media',
          accion: 'Implementar notificaciones proactivas de estado de pedido',
          impacto: 'Reducción del 30% en consultas al servicio de atención al cliente',
        },
        {
          prioridad: 'Baja',
          accion: 'Crear programa de fidelización para compradores recurrentes',
          impacto: 'Aumento estimado del 15% en tasa de recompra',
        },
      ],
      distribucion_sentimiento: {
        positivas: 29,
        negativas: 8,
        neutras: 8,
      },
      palabras_clave: [
        { palabra: 'calidad', frecuencia: 18, tipo: 'positiva' },
        { palabra: 'rápido', frecuencia: 12, tipo: 'positiva' },
        { palabra: 'precio', frecuencia: 15, tipo: 'positiva' },
        { palabra: 'envío lento', frecuencia: 9, tipo: 'negativa' },
        { palabra: 'embalaje', frecuencia: 7, tipo: 'negativa' },
        { palabra: 'garantía', frecuencia: 8, tipo: 'positiva' },
        { palabra: 'recomiendo', frecuencia: 11, tipo: 'positiva' },
        { palabra: 'dañado', frecuencia: 4, tipo: 'negativa' },
      ],
    },
  },
  {
    id: 'analysis-seed-2',
    user_id: 'user-demo-1',
    created_at: '2026-05-15T09:45:00Z',
    title: 'Reseñas Ropa Deportiva Q4',
    review_count: 128,
    sentiment: 'Mixto',
    nps: 34,
    result: {
      resumen_ejecutivo:
        'Las reseñas de la colección de ropa deportiva del Q4 muestran resultados mixtos. Los diseños y materiales reciben elogios, pero las tallas presentan inconsistencias significativas que frustran a los compradores. La línea de running es la mejor valorada, mientras que la ropa de gimnasio tiene problemas de costuras y durabilidad tras lavados repetidos.',
      total_reseñas: 128,
      sentiment_global: 'Mixto',
      nps_estimado: 34,
      scores: {
        satisfaccion: 6.8,
        calidad_producto: 6.5,
        logistica: 7.2,
        atencion_cliente: 6.1,
      },
      temas_principales: [
        {
          tema: 'Tallaje inconsistente',
          menciones: 52,
          sentimiento: 'Negativo',
          descripcion: 'Las tallas no coinciden con la guía publicada. Muchos clientes necesitan cambiar por una talla diferente.',
        },
        {
          tema: 'Diseño y estética',
          menciones: 45,
          sentimiento: 'Positivo',
          descripcion: 'Los colores, patrones y el diseño general de las prendas reciben elogios consistentes.',
        },
        {
          tema: 'Materiales transpirables',
          menciones: 38,
          sentimiento: 'Positivo',
          descripcion: 'La tecnología de tejido transpirable funciona bien y es valorada por runners y ciclistas.',
        },
        {
          tema: 'Durabilidad',
          menciones: 31,
          sentimiento: 'Negativo',
          descripcion: 'Las costuras se abren tras 10-15 lavados en la línea de gimnasio. Las prendas de running resisten mejor.',
        },
        {
          tema: 'Proceso de devolución',
          menciones: 24,
          sentimiento: 'Negativo',
          descripcion: 'Las devoluciones por talla tardan demasiado y el proceso resulta confuso para muchos usuarios.',
        },
        {
          tema: 'Precio competitivo',
          menciones: 19,
          sentimiento: 'Positivo',
          descripcion: 'Los precios se perciben como justos comparados con marcas premium del sector.',
        },
      ],
      puntos_fuertes: [
        'Diseños modernos y atractivos que destacan frente a la competencia',
        'Materiales transpirables de buena calidad en la línea de running',
        'Precios competitivos para el nivel de calidad ofrecido',
        'Envíos dentro de los plazos prometidos',
      ],
      puntos_criticos: [
        'Inconsistencia grave en el tallaje: 40% de los compradores reportan problemas',
        'Durabilidad deficiente en la línea de gimnasio (costuras se abren)',
        'Proceso de devoluciones lento y poco claro',
        'Atención al cliente con tiempos de respuesta superiores a 48 horas',
      ],
      acciones_recomendadas: [
        {
          prioridad: 'Alta',
          accion: 'Revisar y estandarizar la guía de tallas con medidas reales',
          impacto: 'Reducción del 35-40% en devoluciones y mejora de NPS en 15+ puntos',
        },
        {
          prioridad: 'Alta',
          accion: 'Reforzar costuras en la línea de gimnasio con doble pespunte',
          impacto: 'Eliminación de la queja principal de durabilidad y mejora de reseñas en 1.5 estrellas',
        },
        {
          prioridad: 'Media',
          accion: 'Simplificar el proceso de devoluciones con etiquetas prepagadas',
          impacto: 'Mejora de la experiencia de compra y aumento de la confianza del cliente',
        },
        {
          prioridad: 'Media',
          accion: 'Reducir tiempo de respuesta de atención al cliente a menos de 12 horas',
          impacto: 'Aumento de la satisfacción y reducción de reseñas negativas por soporte',
        },
        {
          prioridad: 'Baja',
          accion: 'Añadir reseñas con fotos de clientes reales para referencia de tallas',
          impacto: 'Ayuda en la decisión de compra y reducción de expectativas incorrectas',
        },
      ],
      distribucion_sentimiento: {
        positivas: 52,
        negativas: 43,
        neutras: 33,
      },
      palabras_clave: [
        { palabra: 'talla', frecuencia: 45, tipo: 'negativa' },
        { palabra: 'diseño', frecuencia: 32, tipo: 'positiva' },
        { palabra: 'transpirable', frecuencia: 24, tipo: 'positiva' },
        { palabra: 'costura', frecuencia: 19, tipo: 'negativa' },
        { palabra: 'bonito', frecuencia: 21, tipo: 'positiva' },
        { palabra: 'devolución', frecuencia: 18, tipo: 'negativa' },
        { palabra: 'cómodo', frecuencia: 16, tipo: 'positiva' },
        { palabra: 'pequeño', frecuencia: 14, tipo: 'negativa' },
        { palabra: 'running', frecuencia: 12, tipo: 'neutral' },
        { palabra: 'lavado', frecuencia: 11, tipo: 'negativa' },
      ],
    },
  },
  {
    id: 'analysis-seed-3',
    user_id: 'user-demo-1',
    created_at: '2026-05-10T16:20:00Z',
    title: 'Marketplace Cosmética Natural',
    review_count: 67,
    sentiment: 'Positivo',
    nps: 71,
    result: {
      resumen_ejecutivo:
        'El marketplace de cosmética natural obtiene valoraciones excelentes. Los clientes valoran especialmente la transparencia en ingredientes, la eficacia de los productos y el compromiso ecológico de las marcas. Los puntos débiles se concentran en los precios percibidos como altos y la poca variedad en tonos de maquillaje para pieles oscuras.',
      total_reseñas: 67,
      sentiment_global: 'Positivo',
      nps_estimado: 71,
      scores: {
        satisfaccion: 8.6,
        calidad_producto: 9.0,
        logistica: 7.8,
        atencion_cliente: 8.2,
      },
      temas_principales: [
        {
          tema: 'Ingredientes naturales',
          menciones: 41,
          sentimiento: 'Positivo',
          descripcion: 'Los clientes valoran la lista clara de ingredientes y la ausencia de químicos agresivos.',
        },
        {
          tema: 'Eficacia del producto',
          menciones: 35,
          sentimiento: 'Positivo',
          descripcion: 'Resultados visibles en cuidado de la piel, especialmente en cremas hidratantes y sérum.',
        },
        {
          tema: 'Packaging ecológico',
          menciones: 22,
          sentimiento: 'Positivo',
          descripcion: 'El embalaje reciclable y minimalista es muy apreciado por los compradores conscientes.',
        },
        {
          tema: 'Precio elevado',
          menciones: 18,
          sentimiento: 'Negativo',
          descripcion: 'Algunos productos se perciben como caros comparados con alternativas convencionales.',
        },
        {
          tema: 'Variedad de tonos',
          menciones: 12,
          sentimiento: 'Negativo',
          descripcion: 'La gama de tonos de maquillaje es limitada, especialmente para tonos de piel oscuros.',
        },
      ],
      puntos_fuertes: [
        'Ingredientes 100% naturales con trazabilidad verificable',
        'Alta eficacia demostrada en reseñas con fotos de antes/después',
        'Compromiso ecológico genuino valorado por la comunidad',
        'Atención personalizada y recomendaciones de productos acertadas',
        'Packaging sostenible y estéticamente cuidado',
      ],
      puntos_criticos: [
        'Precios percibidos como elevados para el público masivo',
        'Gama de tonos de maquillaje insuficiente para pieles oscuras',
        'Algunos productos con fechas de caducidad cortas',
      ],
      acciones_recomendadas: [
        {
          prioridad: 'Alta',
          accion: 'Ampliar la gama de tonos de maquillaje con 8-10 tonos adicionales para pieles oscuras',
          impacto: 'Acceso a un segmento de mercado desatendido y mejora de inclusividad',
        },
        {
          prioridad: 'Media',
          accion: 'Introducir línea económica manteniendo ingredientes naturales base',
          impacto: 'Captación de clientes sensibles al precio sin diluir la marca premium',
        },
        {
          prioridad: 'Baja',
          accion: 'Añadir programa de suscripción con descuento para productos de uso recurrente',
          impacto: 'Aumento de la recurrencia y reducción de la sensibilidad al precio',
        },
      ],
      distribucion_sentimiento: {
        positivas: 48,
        negativas: 8,
        neutras: 11,
      },
      palabras_clave: [
        { palabra: 'natural', frecuencia: 34, tipo: 'positiva' },
        { palabra: 'piel', frecuencia: 28, tipo: 'neutral' },
        { palabra: 'ingredientes', frecuencia: 22, tipo: 'positiva' },
        { palabra: 'hidratante', frecuencia: 15, tipo: 'positiva' },
        { palabra: 'caro', frecuencia: 12, tipo: 'negativa' },
        { palabra: 'ecológico', frecuencia: 14, tipo: 'positiva' },
        { palabra: 'sérum', frecuencia: 11, tipo: 'neutral' },
        { palabra: 'eficaz', frecuencia: 13, tipo: 'positiva' },
        { palabra: 'tonos', frecuencia: 9, tipo: 'negativa' },
      ],
    },
  },
  {
    id: 'analysis-seed-4',
    user_id: 'user-demo-1',
    created_at: '2026-05-05T11:00:00Z',
    title: 'Gadgets y Accesorios Tech',
    review_count: 89,
    sentiment: 'Negativo',
    nps: -12,
    result: {
      resumen_ejecutivo:
        'Los gadgets y accesorios tecnológicos presentan un panorama preocupante. La mayoría de las quejas se centran en productos que dejan de funcionar a las pocas semanas, instrucciones exclusivamente en chino, y una política de devoluciones que los clientes describen como "una pesadilla". Los pocos productos bien valorados son cables y adaptadores básicos. Se requieren acciones urgentes en control de calidad.',
      total_reseñas: 89,
      sentiment_global: 'Negativo',
      nps_estimado: -12,
      scores: {
        satisfaccion: 4.2,
        calidad_producto: 3.8,
        logistica: 5.5,
        atencion_cliente: 3.1,
      },
      temas_principales: [
        {
          tema: 'Productos defectuosos',
          menciones: 41,
          sentimiento: 'Negativo',
          descripcion: 'Alto porcentaje de productos que fallan en las primeras semanas de uso.',
        },
        {
          tema: 'Instrucciones ilegibles',
          menciones: 33,
          sentimiento: 'Negativo',
          descripcion: 'Manuales exclusivamente en chino o con traducciones incomprensibles al español.',
        },
        {
          tema: 'Política de devoluciones',
          menciones: 28,
          sentimiento: 'Negativo',
          descripcion: 'Proceso de devolución complejo, lento y con costes ocultos para el cliente.',
        },
        {
          tema: 'Precio bajo',
          menciones: 25,
          sentimiento: 'Positivo',
          descripcion: 'Los precios son significativamente más bajos que los de la competencia, lo que atrae compradores.',
        },
        {
          tema: 'Cables y adaptadores',
          menciones: 15,
          sentimiento: 'Positivo',
          descripcion: 'Los productos más simples (cables, adaptadores) funcionan correctamente y tienen buena relación calidad-precio.',
        },
        {
          tema: 'Fotos engañosas',
          menciones: 19,
          sentimiento: 'Negativo',
          descripcion: 'Las imágenes de producto no representan fielmente el artículo recibido.',
        },
      ],
      puntos_fuertes: [
        'Precios muy competitivos que atraen a compradores',
        'Cables y adaptadores básicos con buena relación calidad-precio',
        'Envíos generalmente dentro del plazo estimado',
      ],
      puntos_criticos: [
        'Tasa de defectos inaceptable: ~46% de reseñas reportan fallos',
        'Manuales sin traducción al español ni instrucciones claras',
        'Proceso de devolución que genera más frustración que el propio defecto',
        'Fotos de producto que no representan la realidad',
        'Atención al cliente con respuestas genéricas y sin resolución real',
        'Materiales de construcción de baja calidad que no superan pruebas básicas',
      ],
      acciones_recomendadas: [
        {
          prioridad: 'Alta',
          accion: 'Implementar control de calidad con inspección previa al envío',
          impacto: 'Reducción del 70% en devoluciones por defectos y mejora crítica del NPS',
        },
        {
          prioridad: 'Alta',
          accion: 'Exigir manuales en español a todos los proveedores o crear manuales propios',
          impacto: 'Eliminación de una de las quejas más frecuentes y mejora de la experiencia',
        },
        {
          prioridad: 'Alta',
          accion: 'Simplificar radicalmente el proceso de devoluciones con reembolso express',
          impacto: 'Recuperación de confianza del cliente y reducción de reseñas negativas',
        },
        {
          prioridad: 'Media',
          accion: 'Reemplazar fotos de stock por fotografías reales de los productos',
          impacto: 'Alineación de expectativas y reducción de decepciones post-compra',
        },
        {
          prioridad: 'Media',
          accion: 'Capacitar al equipo de atención al cliente en resolución de conflictos',
          impacto: 'Mejora del score de atención al cliente de 3.1 a 6.0+',
        },
      ],
      distribucion_sentimiento: {
        positivas: 18,
        negativas: 52,
        neutras: 19,
      },
      palabras_clave: [
        { palabra: 'defectuoso', frecuencia: 28, tipo: 'negativa' },
        { palabra: 'no funciona', frecuencia: 24, tipo: 'negativa' },
        { palabra: 'barato', frecuencia: 19, tipo: 'neutral' },
        { palabra: 'instrucciones', frecuencia: 22, tipo: 'negativa' },
        { palabra: 'devolución', frecuencia: 18, tipo: 'negativa' },
        { palabra: 'engaño', frecuencia: 11, tipo: 'negativa' },
        { palabra: 'cable', frecuencia: 12, tipo: 'positiva' },
        { palabra: 'precio', frecuencia: 16, tipo: 'positiva' },
        { palabra: 'basura', frecuencia: 8, tipo: 'negativa' },
        { palabra: 'chino', frecuencia: 14, tipo: 'negativa' },
      ],
    },
  },
]

// ─── Seed al cargar ───
function seedAnalysesIfNeeded() {
  const existing = getStoredAnalyses()
  if (existing.length > 0) return
  setStoredAnalyses(SAMPLE_ANALYSES)
}

// Ejecutar seed al importar el módulo (en cliente)
if (typeof window !== 'undefined') {
  seedAnalysesIfNeeded()
}

// ─── Funciones públicas ───

export function getAnalyses(userId: string): AnalysisRecord[] {
  seedAnalysesIfNeeded()
  const all = getStoredAnalyses()
  return all
    .filter((a) => a.user_id === userId)
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
}

export function getAnalysisById(analysisId: string): AnalysisRecord | null {
  seedAnalysesIfNeeded()
  const all = getStoredAnalyses()
  return all.find((a) => a.id === analysisId) || null
}

export function saveAnalysis(
  userId: string,
  title: string,
  result: AnalysisResult,
  reviewCount: number
): AnalysisRecord {
  seedAnalysesIfNeeded()
  const all = getStoredAnalyses()

  const record: AnalysisRecord = {
    id: `analysis-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    user_id: userId,
    created_at: new Date().toISOString(),
    title,
    review_count: reviewCount,
    sentiment: result.sentiment_global,
    nps: result.nps_estimado,
    result,
  }

  all.push(record)
  setStoredAnalyses(all)

  // Actualizar contador del usuario
  if (typeof window !== 'undefined') {
    try {
      const usersRaw = localStorage.getItem(USERS_KEY)
      if (usersRaw) {
        const users = JSON.parse(usersRaw)
        const idx = users.findIndex((u: UserProfile) => u.id === userId)
        if (idx !== -1) {
          users[idx].analyses_count = (users[idx].analyses_count || 0) + 1
          localStorage.setItem(USERS_KEY, JSON.stringify(users))
        }
      }
    } catch {
      // silently fail
    }
  }

  return record
}

export function getUserProfile(userId: string): UserProfile | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(USERS_KEY)
    if (!raw) return null
    const users = JSON.parse(raw)
    const found = users.find((u: UserProfile & { password?: string }) => u.id === userId)
    if (!found) return null
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _, ...profile } = found
    return profile as UserProfile
  } catch {
    return null
  }
}

export function updateUserProfile(
  userId: string,
  updates: Partial<UserProfile>
): UserProfile | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(USERS_KEY)
    if (!raw) return null
    const users = JSON.parse(raw)
    const idx = users.findIndex((u: UserProfile) => u.id === userId)
    if (idx === -1) return null

    users[idx] = { ...users[idx], ...updates }
    localStorage.setItem(USERS_KEY, JSON.stringify(users))

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: _, ...profile } = users[idx]
    return profile as UserProfile
  } catch {
    return null
  }
}

export function deleteAnalysis(analysisId: string): boolean {
  const all = getStoredAnalyses()
  const filtered = all.filter((a) => a.id !== analysisId)
  if (filtered.length === all.length) return false
  setStoredAnalyses(filtered)
  return true
}

export function getAnalysisStats(userId: string) {
  const analyses = getAnalyses(userId)
  if (analyses.length === 0) {
    return {
      total_analyses: 0,
      total_reviews: 0,
      avg_nps: 0,
      sentiment_distribution: { Positivo: 0, Negativo: 0, Mixto: 0, Neutral: 0 },
    }
  }

  const total_reviews = analyses.reduce((sum, a) => sum + a.review_count, 0)
  const avg_nps = Math.round(analyses.reduce((sum, a) => sum + a.nps, 0) / analyses.length)
  const sentiment_distribution = analyses.reduce(
    (acc, a) => {
      const key = a.sentiment as keyof typeof acc
      if (key in acc) acc[key]++
      return acc
    },
    { Positivo: 0, Negativo: 0, Mixto: 0, Neutral: 0 }
  )

  return {
    total_analyses: analyses.length,
    total_reviews,
    avg_nps,
    sentiment_distribution,
  }
}
