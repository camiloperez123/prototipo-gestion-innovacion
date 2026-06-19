// === ReviewLens — Base de Datos Mock (localStorage) ===

import type { AnalysisResult, AnalysisRecord, UserProfile, Product, ApiConfig } from '@/types'

const ANALYSES_KEY = 'reviewlens_analyses_v2'
const USERS_KEY = 'reviewlens_users_v2'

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
    product_id: 'prod-elect',
    product_name: 'Auriculares Sony WH-1000XM5',
    created_at: '2026-05-20T14:30:00Z',
    title: 'Análisis Auriculares Sony WH-1000XM5',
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
      puntuacion_sentimiento: 55,
      calificacion_promedio: 4.1,
      distribucion_estrellas: { '1': 2, '2': 4, '3': 6, '4': 14, '5': 19 },
      compras_verificadas: { verificadas: 38, no_verificadas: 7 },
      aspectos_absa: [
        { aspecto: 'Calidad de construcción', sentimiento: 'Positivo', porcentaje_positivo: 82, porcentaje_negativo: 8, porcentaje_neutro: 10, menciones: 28, modificadores: ['premium', 'sólido', 'resistente'] },
        { aspecto: 'Relación calidad-precio', sentimiento: 'Positivo', porcentaje_positivo: 78, porcentaje_negativo: 12, porcentaje_neutro: 10, menciones: 22, modificadores: ['competitivo', 'justo', 'económico'] },
        { aspecto: 'Tiempos de envío', sentimiento: 'Negativo', porcentaje_positivo: 25, porcentaje_negativo: 60, porcentaje_neutro: 15, menciones: 15, modificadores: ['lento', 'retrasado', 'tardó demasiado'] },
        { aspecto: 'Embalaje', sentimiento: 'Negativo', porcentaje_positivo: 20, porcentaje_negativo: 65, porcentaje_neutro: 15, menciones: 9, modificadores: ['insuficiente', 'pobre', 'sin protección'] },
        { aspecto: 'Atención postventa', sentimiento: 'Positivo', porcentaje_positivo: 70, porcentaje_negativo: 15, porcentaje_neutro: 15, menciones: 11, modificadores: ['rápida', 'amable', 'resolutivo'] },
      ],
      clusters_tematicos: [
        { nombre: 'Experiencia de producto', descripcion: 'Valoraciones sobre la calidad, durabilidad y rendimiento de los productos electrónicos', reseñas_asociadas: 28, sentimiento_promedio: 72, aspectos_relacionados: ['Calidad de construcción', 'Relación calidad-precio'] },
        { nombre: 'Logística y entrega', descripcion: 'Opiniones sobre tiempos de envío, embalaje y estado del paquete al llegar', reseñas_asociadas: 18, sentimiento_promedio: -15, aspectos_relacionados: ['Tiempos de envío', 'Embalaje'] },
        { nombre: 'Soporte y garantía', descripcion: 'Experiencias con el servicio postventa, devoluciones y cobertura de garantía', reseñas_asociadas: 11, sentimiento_promedio: 48, aspectos_relacionados: ['Atención postventa'] },
      ],
      frecuencia_severidad: [
        { problema: 'Envío lento en zonas rurales', frecuencia: 15, severidad: -45, impacto_coste: 35 },
        { problema: 'Embalaje insuficiente para productos frágiles', frecuencia: 9, severidad: -60, impacto_coste: 55 },
        { problema: 'Falta de seguimiento proactivo', frecuencia: 6, severidad: -30, impacto_coste: 20 },
        { problema: 'Producto dañado en tránsito', frecuencia: 4, severidad: -80, impacto_coste: 75 },
      ],
      heatmap_data: [
        { categoria: 'Producto', aspecto: 'Calidad de construcción', sentimiento_medio: 72, menciones: 28 },
        { categoria: 'Producto', aspecto: 'Relación calidad-precio', sentimiento_medio: 65, menciones: 22 },
        { categoria: 'Producto', aspecto: 'Garantía', sentimiento_medio: 55, menciones: 8 },
        { categoria: 'Logística', aspecto: 'Tiempos de envío', sentimiento_medio: -35, menciones: 15 },
        { categoria: 'Logística', aspecto: 'Embalaje', sentimiento_medio: -50, menciones: 9 },
        { categoria: 'Servicio', aspecto: 'Atención postventa', sentimiento_medio: 48, menciones: 11 },
        { categoria: 'Servicio', aspecto: 'Resolución de incidencias', sentimiento_medio: 40, menciones: 7 },
      ],
      resumen_expandido: {
        resumen_general: 'La tienda de electrónica demuestra un rendimiento comercial sólido con alta satisfacción general. El catálogo de productos es bien recibido por calidad y precio, pero la cadena logística presenta deficiencias que afectan la percepción final del servicio, especialmente en zonas rurales.',
        hallazgos_clave: [
          'El 64% de las reseñas son positivas, con calificación media de 4.1 estrellas',
          'Los auriculares inalámbricos y cargadores rápidos concentran el 60% de las valoraciones positivas',
          'Las zonas rurales generan el 75% de las quejas logísticas',
          'La garantía extendida es un factor diferenciador frente a la competencia',
        ],
        oportunidades: [
          'Expandir la oferta de accesorios premium con margen superior',
          'Crear bundles de productos complementarios para aumentar ticket medio',
          'Implementar un programa de afiliados aprovechando el alto NPS',
        ],
        riesgos: [
          'Deterioro de reputación si no se abordan los problemas de embalaje',
          'Pérdida de clientes rurales ante competidores con mejor logística',
        ],
        recomendacion_estrategica: 'Priorizar la inversión en infraestructura logística y embalaje protector para mantener la ventaja competitiva en calidad de producto. El alto NPS actual ofrece una ventana de oportunidad para fidelización antes de que los problemas de envío erosionen la satisfacción.',
      },
    },
  },
  {
    id: 'analysis-seed-2',
    user_id: 'user-demo-1',
    product_id: 'prod-pizza',
    product_name: 'Mochila North Face Borealis',
    created_at: '2026-05-18T20:15:00Z',
    title: 'Evaluación Mochila North Face Borealis',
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
      puntuacion_sentimiento: 12,
      calificacion_promedio: 3.4,
      distribucion_estrellas: { '1': 15, '2': 22, '3': 30, '4': 38, '5': 23 },
      compras_verificadas: { verificadas: 108, no_verificadas: 20 },
      aspectos_absa: [
        { aspecto: 'Tallaje', sentimiento: 'Negativo', porcentaje_positivo: 15, porcentaje_negativo: 72, porcentaje_neutro: 13, menciones: 52, modificadores: ['inconsistente', 'pequeño', 'no coincide', 'engañoso'] },
        { aspecto: 'Diseño y estética', sentimiento: 'Positivo', porcentaje_positivo: 85, porcentaje_negativo: 5, porcentaje_neutro: 10, menciones: 45, modificadores: ['moderno', 'bonito', 'atractivo', 'colores vivos'] },
        { aspecto: 'Material transpirable', sentimiento: 'Positivo', porcentaje_positivo: 80, porcentaje_negativo: 10, porcentaje_neutro: 10, menciones: 38, modificadores: ['fresco', 'ligero', 'cómodo', 'respira bien'] },
        { aspecto: 'Durabilidad', sentimiento: 'Negativo', porcentaje_positivo: 25, porcentaje_negativo: 62, porcentaje_neutro: 13, menciones: 31, modificadores: ['se rompe', 'costuras abiertas', 'desgaste rápido'] },
        { aspecto: 'Proceso de devolución', sentimiento: 'Negativo', porcentaje_positivo: 10, porcentaje_negativo: 75, porcentaje_neutro: 15, menciones: 24, modificadores: ['lento', 'confuso', 'complicado', 'sin respuesta'] },
        { aspecto: 'Precio', sentimiento: 'Positivo', porcentaje_positivo: 70, porcentaje_negativo: 18, porcentaje_neutro: 12, menciones: 19, modificadores: ['justo', 'asequible', 'buena relación'] },
      ],
      clusters_tematicos: [
        { nombre: 'Problemas de ajuste y tallas', descripcion: 'Reseñas centradas en la inconsistencia del tallaje, necesidad de cambios y frustración con la guía de tallas', reseñas_asociadas: 52, sentimiento_promedio: -45, aspectos_relacionados: ['Tallaje', 'Proceso de devolución'] },
        { nombre: 'Diseño y materiales', descripcion: 'Opiniones sobre la apariencia visual, calidad de tejidos y tecnología transpirable', reseñas_asociadas: 48, sentimiento_promedio: 62, aspectos_relacionados: ['Diseño y estética', 'Material transpirable'] },
        { nombre: 'Durabilidad y mantenimiento', descripcion: 'Experiencias con el desgaste tras lavados repetidos y resistencia de las costuras', reseñas_asociadas: 31, sentimiento_promedio: -38, aspectos_relacionados: ['Durabilidad'] },
        { nombre: 'Valor por dinero', descripcion: 'Percepciones sobre si el precio justifica la calidad ofrecida', reseñas_asociadas: 19, sentimiento_promedio: 35, aspectos_relacionados: ['Precio'] },
      ],
      frecuencia_severidad: [
        { problema: 'Tallaje inconsistente con la guía publicada', frecuencia: 52, severidad: -65, impacto_coste: 70 },
        { problema: 'Costuras abiertas tras 10-15 lavados', frecuencia: 31, severidad: -55, impacto_coste: 60 },
        { problema: 'Devoluciones lentas y confusas', frecuencia: 24, severidad: -50, impacto_coste: 45 },
        { problema: 'Decoloración prematura', frecuencia: 12, severidad: -35, impacto_coste: 30 },
        { problema: 'Tiempo de respuesta de soporte > 48h', frecuencia: 16, severidad: -40, impacto_coste: 25 },
      ],
      heatmap_data: [
        { categoria: 'Producto', aspecto: 'Diseño', sentimiento_medio: 68, menciones: 45 },
        { categoria: 'Producto', aspecto: 'Material transpirable', sentimiento_medio: 60, menciones: 38 },
        { categoria: 'Producto', aspecto: 'Tallaje', sentimiento_medio: -52, menciones: 52 },
        { categoria: 'Producto', aspecto: 'Durabilidad', sentimiento_medio: -40, menciones: 31 },
        { categoria: 'Producto', aspecto: 'Precio', sentimiento_medio: 35, menciones: 19 },
        { categoria: 'Servicio', aspecto: 'Proceso de devolución', sentimiento_medio: -55, menciones: 24 },
        { categoria: 'Servicio', aspecto: 'Atención al cliente', sentimiento_medio: -30, menciones: 18 },
        { categoria: 'Logística', aspecto: 'Envío', sentimiento_medio: 40, menciones: 15 },
      ],
      resumen_expandido: {
        resumen_general: 'La colección de ropa deportiva Q4 presenta un rendimiento mixto con fortalezas claras en diseño y materiales transpirables, pero debilidades críticas en tallaje y durabilidad que generan un volumen elevado de devoluciones y frustración en los compradores. La línea de running supera significativamente a la línea de gimnasio en satisfacción.',
        hallazgos_clave: [
          'El 40% de los compradores reportan problemas con las tallas, generando un alto volumen de devoluciones',
          'La línea de running tiene un NPS de 58, mientras que la de gimnasio cae a 11',
          'Los diseños reciben un 85% de valoraciones positivas, siendo el punto más fuerte',
          'Las costuras de la línea de gimnasio fallan tras 10-15 ciclos de lavado',
        ],
        oportunidades: [
          'Reposicionar la línea de running como producto premium con mayor margen',
          'Implementar realidad aumentada para probador virtual y reducir devoluciones por talla',
          'Colaborar con influencers de fitness para generar contenido de usuario real',
          'Lanzar línea de tallas inclusivas aprovechando la demanda no atendida',
        ],
        riesgos: [
          'El problema de tallaje puede convertirse en narrativa dominante en redes sociales',
          'La baja durabilidad de la línea de gimnasio erosiona la confianza en toda la marca',
          'Los tiempos de respuesta de soporte pueden escalar quejas a reseñas públicas negativas',
        ],
        recomendacion_estrategica: 'Abordar de forma urgente la estandarización del tallaje mediante auditoría completa de la cadena de producción. Paralelamente, reforzar las costuras de la línea de gimnasio con doble pespunte. Estas dos acciones combinadas podrían elevar el NPS de 34 a 55+ en el próximo trimestre.',
      },
    },
  },
  {
    id: 'analysis-seed-3',
    user_id: 'user-demo-1',
    product_id: 'prod-cosmetica',
    product_name: 'Sérum Facial Vitamina C',
    created_at: '2026-05-22T11:00:00Z',
    title: 'Análisis Sérum Facial Vitamina C',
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
      puntuacion_sentimiento: 68,
      calificacion_promedio: 4.5,
      distribucion_estrellas: { '1': 1, '2': 3, '3': 7, '4': 18, '5': 38 },
      compras_verificadas: { verificadas: 59, no_verificadas: 8 },
      aspectos_absa: [
        { aspecto: 'Ingredientes naturales', sentimiento: 'Positivo', porcentaje_positivo: 92, porcentaje_negativo: 3, porcentaje_neutro: 5, menciones: 41, modificadores: ['puro', 'orgánico', 'sin químicos', 'transparente'] },
        { aspecto: 'Eficacia', sentimiento: 'Positivo', porcentaje_positivo: 88, porcentaje_negativo: 5, porcentaje_neutro: 7, menciones: 35, modificadores: ['funciona', 'resultados visibles', 'hidrata bien', 'suaviza'] },
        { aspecto: 'Packaging', sentimiento: 'Positivo', porcentaje_positivo: 85, porcentaje_negativo: 5, porcentaje_neutro: 10, menciones: 22, modificadores: ['reciclable', 'bonito', 'minimalista', 'eco'] },
        { aspecto: 'Precio', sentimiento: 'Negativo', porcentaje_positivo: 20, porcentaje_negativo: 65, porcentaje_neutro: 15, menciones: 18, modificadores: ['caro', 'elevado', 'no asequible', 'premium'] },
        { aspecto: 'Gama de tonos', sentimiento: 'Negativo', porcentaje_positivo: 10, porcentaje_negativo: 75, porcentaje_neutro: 15, menciones: 12, modificadores: ['limitada', 'poca variedad', 'no inclusivo'] },
      ],
      clusters_tematicos: [
        { nombre: 'Calidad e ingredientes', descripcion: 'Valoraciones sobre la composición natural, pureza y trazabilidad de los ingredientes', reseñas_asociadas: 41, sentimiento_promedio: 82, aspectos_relacionados: ['Ingredientes naturales', 'Eficacia'] },
        { nombre: 'Experiencia sensorial', descripcion: 'Opiniones sobre textura, aroma, absorción y resultados visibles de los productos', reseñas_asociadas: 35, sentimiento_promedio: 75, aspectos_relacionados: ['Eficacia'] },
        { nombre: 'Sostenibilidad', descripcion: 'Percepciones sobre el compromiso ecológico, packaging reciclable y huella ambiental', reseñas_asociadas: 22, sentimiento_promedio: 78, aspectos_relacionados: ['Packaging'] },
        { nombre: 'Accesibilidad', descripcion: 'Preocupaciones sobre precios elevados e inclusividad en la gama de tonos de maquillaje', reseñas_asociadas: 20, sentimiento_promedio: -30, aspectos_relacionados: ['Precio', 'Gama de tonos'] },
      ],
      frecuencia_severidad: [
        { problema: 'Precio percibido como elevado', frecuencia: 18, severidad: -35, impacto_coste: 40 },
        { problema: 'Gama de tonos limitada para pieles oscuras', frecuencia: 12, severidad: -50, impacto_coste: 55 },
        { problema: 'Caducidad corta en algunos productos', frecuencia: 6, severidad: -40, impacto_coste: 30 },
        { problema: 'Disponibilidad limitada de ciertos productos', frecuencia: 5, severidad: -25, impacto_coste: 20 },
      ],
      heatmap_data: [
        { categoria: 'Producto', aspecto: 'Ingredientes naturales', sentimiento_medio: 85, menciones: 41 },
        { categoria: 'Producto', aspecto: 'Eficacia', sentimiento_medio: 78, menciones: 35 },
        { categoria: 'Producto', aspecto: 'Gama de tonos', sentimiento_medio: -55, menciones: 12 },
        { categoria: 'Producto', aspecto: 'Caducidad', sentimiento_medio: -30, menciones: 6 },
        { categoria: 'Precio', aspecto: 'Relación calidad-precio', sentimiento_medio: -25, menciones: 18 },
        { categoria: 'Experiencia', aspecto: 'Packaging ecológico', sentimiento_medio: 75, menciones: 22 },
        { categoria: 'Experiencia', aspecto: 'Atención personalizada', sentimiento_medio: 70, menciones: 14 },
        { categoria: 'Servicio', aspecto: 'Recomendaciones de productos', sentimiento_medio: 65, menciones: 10 },
      ],
      resumen_expandido: {
        resumen_general: 'El marketplace de cosmética natural alcanza niveles de satisfacción excepcionales gracias a la calidad genuina de los ingredientes y la eficacia demostrada de los productos. La comunidad de compradores es leal y comprometida con los valores ecológicos de la marca. Las áreas de mejora se limitan a la accesibilidad económica y la diversidad de la gama.',
        hallazgos_clave: [
          'El 92% de las menciones sobre ingredientes son positivas, el ratio más alto de todas las categorías',
          'Las cremas hidratantes y los sérum concentran el 55% de las reseñas positivas',
          'El NPS de 71 está en el cuartil superior del sector cosmético',
          'Las compras verificadas representan el 88% del total, indicando alta confianza',
        ],
        oportunidades: [
          'Lanzar gama inclusiva de tonos de maquillaje para pieles oscuras (mercado desatendido)',
          'Crear línea económica "Esenciales" con productos base a precio accesible',
          'Desarrollar programa de suscripción mensual con descuento del 15-20%',
          'Potenciar la comunidad con programa de embajadoras de marca',
        ],
        riesgos: [
          'La falta de inclusividad en tonos puede generar percepción negativa en redes sociales',
          'Los precios elevados limitan el crecimiento en segmentos de mercado masivo',
          'La caducidad corta puede generar desperdicio y frustración en clientes ocasionales',
        ],
        recomendacion_estrategica: 'Capitalizar el excepcional NPS ampliando la gama de tonos y creando una línea de entrada accesible. La comunidad leal actual es el mejor activo de la marca; invertir en programas de fidelización y embajadoras permitirá crecer orgánicamente sin necesidad de grandes inversiones en adquisición.',
      },
    },
  },
  {
    id: 'analysis-seed-4',
    user_id: 'user-demo-1',
    product_id: 'prod-gadgets',
    product_name: 'Gadgets y Accesorios Tech',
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
      puntuacion_sentimiento: -42,
      calificacion_promedio: 2.1,
      distribucion_estrellas: { '1': 35, '2': 22, '3': 14, '4': 10, '5': 8 },
      compras_verificadas: { verificadas: 72, no_verificadas: 17 },
      aspectos_absa: [
        { aspecto: 'Calidad de fabricación', sentimiento: 'Negativo', porcentaje_positivo: 10, porcentaje_negativo: 82, porcentaje_neutro: 8, menciones: 41, modificadores: ['defectuoso', 'frágil', 'mala calidad', 'se rompe'] },
        { aspecto: 'Instrucciones', sentimiento: 'Negativo', porcentaje_positivo: 5, porcentaje_negativo: 88, porcentaje_neutro: 7, menciones: 33, modificadores: ['en chino', 'ilegible', 'incomprensible', 'sin traducir'] },
        { aspecto: 'Política de devoluciones', sentimiento: 'Negativo', porcentaje_positivo: 8, porcentaje_negativo: 80, porcentaje_neutro: 12, menciones: 28, modificadores: ['pesadilla', 'imposible', 'lento', 'costes ocultos'] },
        { aspecto: 'Precio', sentimiento: 'Positivo', porcentaje_positivo: 72, porcentaje_negativo: 15, porcentaje_neutro: 13, menciones: 25, modificadores: ['barato', 'económico', 'accesible'] },
        { aspecto: 'Cables y adaptadores', sentimiento: 'Positivo', porcentaje_positivo: 75, porcentaje_negativo: 12, porcentaje_neutro: 13, menciones: 15, modificadores: ['funciona', 'cumple', 'buen precio'] },
        { aspecto: 'Representación del producto', sentimiento: 'Negativo', porcentaje_positivo: 5, porcentaje_negativo: 85, porcentaje_neutro: 10, menciones: 19, modificadores: ['engañoso', 'no coincide', 'falso', 'foto trucada'] },
      ],
      clusters_tematicos: [
        { nombre: 'Defectos y fiabilidad', descripcion: 'Productos que dejan de funcionar en semanas, fallos de fabricación y materiales de baja calidad', reseñas_asociadas: 41, sentimiento_promedio: -72, aspectos_relacionados: ['Calidad de fabricación'] },
        { nombre: 'Comunicación y documentación', descripcion: 'Problemas con instrucciones en idiomas no comprensibles y descripciones de producto engañosas', reseñas_asociadas: 38, sentimiento_promedio: -65, aspectos_relacionados: ['Instrucciones', 'Representación del producto'] },
        { nombre: 'Experiencia postventa', descripcion: 'Frustración con el proceso de devoluciones, atención al cliente ineficaz y costes ocultos', reseñas_asociadas: 28, sentimiento_promedio: -68, aspectos_relacionados: ['Política de devoluciones'] },
        { nombre: 'Valor económico', descripcion: 'Precios bajos que atraen compradores y productos simples que cumplen su función', reseñas_asociadas: 25, sentimiento_promedio: 40, aspectos_relacionados: ['Precio', 'Cables y adaptadores'] },
      ],
      frecuencia_severidad: [
        { problema: 'Producto defectuoso en primeras semanas', frecuencia: 41, severidad: -85, impacto_coste: 90 },
        { problema: 'Instrucciones solo en chino', frecuencia: 33, severidad: -55, impacto_coste: 40 },
        { problema: 'Devolución imposible o con costes ocultos', frecuencia: 28, severidad: -75, impacto_coste: 70 },
        { problema: 'Fotos de producto no representativas', frecuencia: 19, severidad: -60, impacto_coste: 50 },
        { problema: 'Atención al cliente sin resolución real', frecuencia: 22, severidad: -70, impacto_coste: 55 },
        { problema: 'Materiales tóxicos o de olor fuerte', frecuencia: 8, severidad: -90, impacto_coste: 85 },
      ],
      heatmap_data: [
        { categoria: 'Producto', aspecto: 'Calidad de fabricación', sentimiento_medio: -72, menciones: 41 },
        { categoria: 'Producto', aspecto: 'Cables y adaptadores', sentimiento_medio: 50, menciones: 15 },
        { categoria: 'Producto', aspecto: 'Materiales', sentimiento_medio: -65, menciones: 20 },
        { categoria: 'Comunicación', aspecto: 'Instrucciones', sentimiento_medio: -78, menciones: 33 },
        { categoria: 'Comunicación', aspecto: 'Fotos de producto', sentimiento_medio: -70, menciones: 19 },
        { categoria: 'Precio', aspecto: 'Coste del producto', sentimiento_medio: 45, menciones: 25 },
        { categoria: 'Servicio', aspecto: 'Devoluciones', sentimiento_medio: -75, menciones: 28 },
        { categoria: 'Servicio', aspecto: 'Atención al cliente', sentimiento_medio: -68, menciones: 22 },
      ],
      resumen_expandido: {
        resumen_general: 'Los gadgets y accesorios tech presentan un panorama crítico que requiere intervención inmediata. La tasa de defectos cercana al 46% es inaceptable y, combinada con un servicio postventa deficiente y comunicación engañosa, genera una espiral de insatisfacción. Solo los productos más simples (cables, adaptadores) mantienen valoraciones positivas.',
        hallazgos_clave: [
          'El 46% de las reseñas reportan productos defectuosos, la tasa más alta de toda la cartera',
          'El 58% de las reseñas son negativas con una calificación media de solo 2.1 estrellas',
          'Los cables y adaptadores son los únicos productos con más positivas que negativas',
          'El 37% de los compradores mencionan problemas con instrucciones en chino como queja principal',
          'El proceso de devolución genera más frustración que el propio defecto del producto',
        ],
        oportunidades: [
          'Eliminar proveedores con tasa de defectos superior al 15% para mejorar calidad media',
          'Crear contenido de instrucciones propio en español (vídeos y guías digitales)',
          'Especializar el catálogo en cables y adaptadores donde hay ventaja competitiva real',
          'Implementar programa de reembolso express para recuperar confianza',
        ],
        riesgos: [
          'Riesgo reputacional severo: las reseñas negativas pueden afectar al SEO y posicionamiento',
          'Posibles sanciones regulatorias por productos con materiales potencialmente tóxicos',
          'Coste acumulado de devoluciones y reemplazos puede superar el margen de beneficio',
          'Pérdida acelerada de clientes si no se actúa en los próximos 30-60 días',
        ],
        recomendacion_estrategica: 'Acción inmediata requerida: implementar control de calidad con inspección al 100% antes de envío, y simplificar radicalmente las devoluciones con reembolso en 24h. A medio plazo, auditar toda la cadena de proveedores y eliminar los que no cumplan estándares mínimos. Considerar pivotar el catálogo hacia accesorios simples donde la marca ya tiene tracción positiva.',
      },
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
  reviewCount: number,
  productId?: string,
  productName?: string
): AnalysisRecord {
  seedAnalysesIfNeeded()
  const all = getStoredAnalyses()

  const finalProductName = productName || 'General'
  const finalProductId = productId || finalProductName.toLowerCase().replace(/[^a-z0-9]+/g, '-')

  const record: AnalysisRecord = {
    id: `analysis-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    user_id: userId,
    product_id: finalProductId,
    product_name: finalProductName,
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

export function getApiConfig(userId: string): ApiConfig {
  if (typeof window === 'undefined') return { serpapi_key: '' }
  try {
    const raw = localStorage.getItem(`reviewlens_config_${userId}`)
    if (!raw) return { serpapi_key: '' }
    return JSON.parse(raw)
  } catch {
    return { serpapi_key: '' }
  }
}

export function saveApiConfig(userId: string, config: ApiConfig): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(`reviewlens_config_${userId}`, JSON.stringify(config))
}

export function getAnalysesByProduct(userId: string, productId: string): AnalysisRecord[] {
  return getAnalyses(userId).filter(a => a.product_id === productId)
}

export function getProducts(userId: string): Product[] {
  const analyses = getAnalyses(userId)
  const productMap: Record<string, {
    name: string;
    total_reviews: number;
    total_analyses: number;
    last_analysis_date: string;
    nps_sum: number;
    sentiments: string[];
  }> = {}

  analyses.forEach(a => {
    const pId = a.product_id || 'default-product'
    const pName = a.product_name || 'General'
    if (!productMap[pId]) {
      productMap[pId] = {
        name: pName,
        total_reviews: 0,
        total_analyses: 0,
        last_analysis_date: a.created_at,
        nps_sum: 0,
        sentiments: []
      }
    }
    const pm = productMap[pId]
    pm.total_reviews += a.review_count
    pm.total_analyses += 1
    pm.nps_sum += (Number(a.nps) || 0)
    pm.sentiments.push(a.sentiment)
    if (new Date(a.created_at).getTime() > new Date(pm.last_analysis_date).getTime()) {
      pm.last_analysis_date = a.created_at
    }
  })

  return Object.entries(productMap).map(([id, pm]) => {
    const counts: Record<string, number> = { Positivo: 0, Negativo: 0, Mixto: 0, Neutral: 0 }
    pm.sentiments.forEach(s => { counts[s] = (counts[s] || 0) + 1 })
    const avg_sentiment = Object.keys(counts).reduce((a, b) => counts[a] > counts[b] ? a : b) as any

    let thumbnail = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80' // default
    let emoji = '📦'
    const nameLower = pm.name.toLowerCase()
    if (nameLower.includes('sony') || nameLower.includes('electrónica')) {
      thumbnail = 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=500&q=80'
      emoji = '🔌'
    } else if (nameLower.includes('nike') || nameLower.includes('ropa')) {
      thumbnail = 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80'
      emoji = '👕'
    } else if (nameLower.includes('mochila') || nameLower.includes('pizza')) {
      thumbnail = 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&q=80'
      emoji = '🎒'
    } else if (nameLower.includes('sérum') || nameLower.includes('cosmética')) {
      thumbnail = 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500&q=80'
      emoji = '🌿'
    }

    return {
      id,
      name: pm.name,
      user_id: userId,
      total_reviews: pm.total_reviews,
      total_analyses: pm.total_analyses,
      last_analysis_date: pm.last_analysis_date,
      avg_nps: pm.total_analyses > 0 ? Math.round(pm.nps_sum / pm.total_analyses) : 0,
      avg_sentiment,
      thumbnail: thumbnail,
      thumbnail_emoji: emoji
    }
  })
}
