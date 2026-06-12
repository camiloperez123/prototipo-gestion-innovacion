export interface EcommerceProduct {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  rating: number;
  thumbnail: string;
}

export interface EcommerceReview {
  id: string;
  productId: number;
  productName: string;
  rating: number;
  comment: string;
  date: string;
  reviewerName: string;
}

// Semillas para generar reseñas sintéticas y así probar el muestreo con gran volumen
const POSITIVE_TEMPLATES = [
  "Excelente producto, lo recomiendo muchísimo.",
  "Cumple con todo lo prometido. Muy buena calidad.",
  "Increíble, superó mis expectativas.",
  "Muy buen precio para la calidad que ofrece.",
  "Llegó a tiempo y funciona perfectamente."
];

const NEUTRAL_TEMPLATES = [
  "Está bien, pero podría mejorar.",
  "Cumple su función, sin más.",
  "Calidad aceptable por el precio.",
  "El producto está bien, pero el envío tardó bastante.",
  "Regular, esperaba un poco más."
];

const NEGATIVE_TEMPLATES = [
  "Muy mala calidad, se rompió al primer uso.",
  "No lo recomiendo para nada, dinero tirado.",
  "Llegó roto y el soporte no me ayuda.",
  "Pésimo producto, no cumple lo que promete.",
  "La descripción es engañosa."
];

function generateMockReviewsForProduct(product: EcommerceProduct, count: number): EcommerceReview[] {
  const reviews: EcommerceReview[] = [];
  
  // Basar el ratio positivo/negativo en el rating original del producto (1 a 5)
  const positiveChance = product.rating / 5;
  const neutralChance = 0.2; // 20% flat chance
  
  for (let i = 0; i < count; i++) {
    const rand = Math.random();
    let templateArray = NEGATIVE_TEMPLATES;
    let rating = Math.floor(Math.random() * 2) + 1; // 1-2 stars

    if (rand < positiveChance) {
      templateArray = POSITIVE_TEMPLATES;
      rating = Math.floor(Math.random() * 2) + 4; // 4-5 stars
    } else if (rand < positiveChance + neutralChance) {
      templateArray = NEUTRAL_TEMPLATES;
      rating = 3; // 3 stars
    }

    const comment = templateArray[Math.floor(Math.random() * templateArray.length)];
    
    reviews.push({
      id: `rev_${product.id}_${i}`,
      productId: product.id,
      productName: product.title,
      rating,
      comment: `${comment} (Reseña #${i + 1} de ${product.title})`,
      date: new Date(Date.now() - Math.floor(Math.random() * 10000000000)).toISOString(),
      reviewerName: `Cliente ${Math.floor(Math.random() * 1000)}`
    });
  }

  return reviews;
}

/**
 * Simula la extracción de productos de una tienda usando DummyJSON
 * y genera un volumen asimétrico de reseñas para probar el muestreo estratificado.
 */
export async function fetchStoreProductsAndReviews(domain: string = '', platform: string = ''): Promise<{ products: EcommerceProduct[], reviews: EcommerceReview[] }> {
  try {
    const isMeli = platform === 'mercadolibre' || domain.toLowerCase().includes('mercadolibre');
    const isWholesale = domain.toLowerCase().includes('mayorista') || domain.toLowerCase().includes('wholesale');

    // Si es MercadoLibre, usamos nuestro extractor real (backend) para no sufrir de CORS
    if (isMeli && domain.trim() !== '') {
      const extractRes = await fetch('/api/extract/mercadolibre', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: domain })
      });

      if (!extractRes.ok) {
        throw new Error('Fallo en la extracción real de MercadoLibre');
      }

      const extractedData = await extractRes.json();
      return { products: extractedData.products, reviews: extractedData.reviews };
    }

    // Fallback: DummyJSON para otras plataformas
    const res = await fetch('https://dummyjson.com/products?limit=15'); // Limitado a 15 productos para la demostración
    if (!res.ok) throw new Error('Fallo al obtener productos genéricos');
    
    const data = await res.json();
    let products: EcommerceProduct[] = data.products;

    if (isWholesale) {
      products = products.map((p, idx) => ({
        ...p,
        title: `Lote Mayorista x${Math.floor(Math.random() * 50) + 10} - ${p.title}`,
        price: p.price * 10
      }));
    }
    
    let allReviews: EcommerceReview[] = [];

    // Generar reseñas de forma asimétrica (algunos productos tienen 200, otros 10)
    // Esto es vital para probar que el muestreo estratificado mantiene las proporciones
    products.forEach((p, index) => {
      // El producto índice 0 tendrá muchas reseñas (ej. 300)
      // El índice 1 tendrá ~150
      // Los demás tendrán entre 5 y 50.
      let count = Math.floor(Math.random() * 45) + 5;
      if (index === 0) count = 300;
      if (index === 1) count = 150;
      
      const productReviews = generateMockReviewsForProduct(p, count);
      allReviews = allReviews.concat(productReviews);
    });

    return { products, reviews: allReviews };

  } catch (error) {
    console.error("Error fetching ecommerce data:", error);
    throw error;
  }
}

/**
 * Aplica el muestreo estratificado.
 * Si maxLimit es null (Modo Desarrollo), devuelve todas.
 * Si maxLimit está definido (Modo Pruebas), extrae reseñas manteniendo el peso proporcional de cada producto.
 */
export function getStratifiedSample(reviews: EcommerceReview[], maxLimit: number | null): EcommerceReview[] {
  if (!maxLimit || reviews.length <= maxLimit) {
    return reviews; // Sin límites o ya está por debajo del límite
  }

  // 1. Agrupar por producto
  const grouped: Record<number, EcommerceReview[]> = {};
  reviews.forEach(r => {
    if (!grouped[r.productId]) grouped[r.productId] = [];
    grouped[r.productId].push(r);
  });

  const totalReviews = reviews.length;
  const sampledReviews: EcommerceReview[] = [];
  
  // Para compensar redondeos hacia abajo
  let remainingLimit = maxLimit;

  // 2. Calcular porcentajes representativos y extraer
  const productIds = Object.keys(grouped).map(Number);
  
  for (let i = 0; i < productIds.length; i++) {
    const pid = productIds[i];
    const prodReviews = grouped[pid];
    const proportion = prodReviews.length / totalReviews;
    
    // Si es el último producto, le asignamos el resto del límite para asegurar sumar exactamente maxLimit
    let sampleSize = i === productIds.length - 1 
        ? remainingLimit 
        : Math.round(proportion * maxLimit);
        
    // Asegurar no extraer más reseñas de las que tiene el producto
    sampleSize = Math.min(sampleSize, prodReviews.length);
    
    // Extraer muestra aleatoria
    const shuffled = [...prodReviews].sort(() => 0.5 - Math.random());
    sampledReviews.push(...shuffled.slice(0, sampleSize));
    
    remainingLimit -= sampleSize;
  }

  // Mezclar el resultado final para que no queden ordenadas por producto
  return sampledReviews.sort(() => 0.5 - Math.random());
}
