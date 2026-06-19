import { EcommerceProduct, EcommerceReview } from './ecommerce-api';

export type MockScenarioId = 'tech_premium' | 'fashion_mixed' | 'crisis_furniture' | 'random';

export interface MockScenario {
  id: MockScenarioId;
  name: string;
  sellerName: string;
  products: EcommerceProduct[];
  generateReviews: (product: EcommerceProduct, count: number) => EcommerceReview[];
}

// Generador de fechas recientes
function getRandomRecentDate(): string {
  const daysAgo = Math.floor(Math.random() * 60);
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString();
}

// 1. Escenario: Tecnología Premium
const techProducts: EcommerceProduct[] = [
  {
    id: 101,
    title: 'Laptop Pro X15 1TB SSD 16GB RAM',
    description: 'La mejor laptop para profesionales y creadores.',
    category: 'Laptops',
    price: 1499.99,
    rating: 4.8,
    thumbnail: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
    _url: 'https://demo.tienda/tech/laptop-pro'
  },
  {
    id: 102,
    title: 'Auriculares Inalámbricos Noise Cancelling Ultra',
    description: 'Cancelación de ruido líder en la industria.',
    category: 'Audio',
    price: 299.99,
    rating: 4.6,
    thumbnail: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
    _url: 'https://demo.tienda/tech/headphones'
  },
  {
    id: 103,
    title: 'Smartphone Galaxy S24 Ultra 512GB',
    description: 'Fotografía profesional y máximo rendimiento.',
    category: 'Smartphones',
    price: 1199.99,
    rating: 4.7,
    thumbnail: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
    _url: 'https://demo.tienda/tech/phone'
  }
];

const techReviewsPos = [
  "Excelente calidad, la batería dura muchísimo y rinde perfecto.",
  "La mejor compra que he hecho. Es super rápido y el diseño es premium.",
  "Cumple con creces. El envío fue rapidísimo y llegó en perfectas condiciones.",
  "Materiales de alta calidad. Estoy muy satisfecho con la compra.",
  "Totalmente recomendado, vale cada centavo. La pantalla es increíble."
];
const techReviewsNeu = [
  "Es bueno, aunque me parece un poco caro para lo que ofrece.",
  "El equipo funciona bien, pero el cargador se calienta un poco.",
  "Llegó bien. Aún lo estoy probando, pero por ahora rinde como esperaba."
];
const techReviewsNeg = [
  "El precio es excesivo para las especificaciones que tiene.",
  "El software vino con algunos bugs, tuve que actualizarlo apenas lo saqué de la caja."
];

// 2. Escenario: Moda y Ropa
const fashionProducts: EcommerceProduct[] = [
  {
    id: 201,
    title: 'Chaqueta de Cuero Sintético Vintage',
    description: 'Estilo clásico y protección para cualquier temporada.',
    category: 'Chaquetas',
    price: 89.99,
    rating: 3.5,
    thumbnail: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
    _url: 'https://demo.tienda/fashion/jacket'
  },
  {
    id: 202,
    title: 'Zapatillas Urbanas Comfort Plus',
    description: 'Comodidad para el día a día con diseño moderno.',
    category: 'Calzado',
    price: 59.99,
    rating: 3.8,
    thumbnail: 'https://images.unsplash.com/photo-1560769629-975ec94e6a86?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
    _url: 'https://demo.tienda/fashion/shoes'
  }
];

const fashionReviewsPos = [
  "El diseño es hermoso, me encanta cómo se ve en persona.",
  "Buena relación calidad-precio. Las costuras se ven resistentes."
];
const fashionReviewsNeu = [
  "El diseño está bien, pero las tallas son un poco más pequeñas de lo habitual.",
  "La calidad de la tela es regular. Sirve para el uso diario, pero no abriga tanto.",
  "El color es ligeramente distinto al de la foto, más opaco."
];
const fashionReviewsNeg = [
  "Pésima logística, tardó 3 semanas en llegar.",
  "Pedí talla M y parece una S. Tienen que arreglar la tabla de medidas.",
  "La suela se empezó a despegar a los dos días de uso. Muy mala calidad.",
  "Me llegó un producto con un hilo suelto. El vendedor tardó en responder."
];

// 3. Escenario: Crisis de Reputación
const crisisProducts: EcommerceProduct[] = [
  {
    id: 301,
    title: 'Mesa de Centro de Vidrio Templado "EcoWood"',
    description: 'Diseño minimalista para tu sala.',
    category: 'Muebles',
    price: 120.00,
    rating: 1.5,
    thumbnail: 'https://images.unsplash.com/photo-1532372320572-cda25653a26d?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
    _url: 'https://demo.tienda/furniture/table'
  },
  {
    id: 302,
    title: 'Silla Gamer Ergonómica Pro-Gaming',
    description: 'Horas de juego sin dolor de espalda.',
    category: 'Sillas',
    price: 150.00,
    rating: 2.1,
    thumbnail: 'https://images.unsplash.com/photo-1598550476439-6847785fcea6?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80',
    _url: 'https://demo.tienda/furniture/chair'
  }
];

const crisisReviewsPos = [
  "El manual de instrucciones es claro, al menos."
];
const crisisReviewsNeu = [
  "Se ve bien de lejos, pero los materiales se sienten de baja calidad al tacto."
];
const crisisReviewsNeg = [
  "ME LLEGÓ ROTO. El vidrio venía completamente trizado y el soporte no responde.",
  "Faltan los tornillos principales. Imposible de armar. Una estafa.",
  "La atención al cliente es una burla, llevo semanas esperando una devolución.",
  "Pésima logística. La caja llegó abierta y el transportista la dejó tirada en la calle.",
  "No compren aquí. El peor servicio postventa. El producto no duró ni un mes sin romperse."
];


function generateReviewsFromArrays(
  product: EcommerceProduct,
  count: number,
  pos: string[],
  neu: string[],
  neg: string[],
  distribution: { p: number, n: number, neg: number }
): EcommerceReview[] {
  const reviews: EcommerceReview[] = [];
  
  for (let i = 0; i < count; i++) {
    const rand = Math.random();
    let textArray: string[];
    let rating: number;

    if (rand < distribution.p) {
      textArray = pos;
      rating = Math.floor(Math.random() * 2) + 4; // 4 o 5
    } else if (rand < distribution.p + distribution.n) {
      textArray = neu;
      rating = 3;
    } else {
      textArray = neg;
      rating = Math.floor(Math.random() * 2) + 1; // 1 o 2
    }

    if (textArray.length === 0) textArray = neu.length > 0 ? neu : ["Sin comentarios"];

    const text = textArray[Math.floor(Math.random() * textArray.length)];
    
    reviews.push({
      id: `rev_${product.id}_${i}`,
      productId: product.id,
      productName: product.title,
      rating,
      comment: text,
      date: getRandomRecentDate(),
      reviewerName: `UsuarioDemo_${Math.floor(Math.random() * 1000)}`,
      verified: Math.random() > 0.2
    });
  }

  return reviews;
}

export const mockScenarios: Record<Exclude<MockScenarioId, 'random'>, MockScenario> = {
  tech_premium: {
    id: 'tech_premium',
    name: '💻 Tech Premium (Alto NPS)',
    sellerName: 'ElectroTech Premium',
    products: techProducts,
    generateReviews: (p, c) => generateReviewsFromArrays(p, c, techReviewsPos, techReviewsNeu, techReviewsNeg, { p: 0.8, n: 0.15, neg: 0.05 })
  },
  fashion_mixed: {
    id: 'fashion_mixed',
    name: '👕 Moda y Vestuario (NPS Mixto)',
    sellerName: 'Urban Style Boutique',
    products: fashionProducts,
    generateReviews: (p, c) => generateReviewsFromArrays(p, c, fashionReviewsPos, fashionReviewsNeu, fashionReviewsNeg, { p: 0.4, n: 0.3, neg: 0.3 })
  },
  crisis_furniture: {
    id: 'crisis_furniture',
    name: '🚨 Crisis de Reputación (Bajo NPS)',
    sellerName: 'Muebles Desastre SPA',
    products: crisisProducts,
    generateReviews: (p, c) => generateReviewsFromArrays(p, c, crisisReviewsPos, crisisReviewsNeu, crisisReviewsNeg, { p: 0.05, n: 0.15, neg: 0.8 })
  }
};
