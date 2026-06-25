export const realisticMockReviews = [
  // ─── Positivas (4-5 estrellas) ─────────────────────────────────────────────
  { rating: 5, comment: "El producto llegó perfectamente embalado y en el tiempo estimado. La calidad de los materiales se nota desde el primer momento. Superó mis expectativas por completo.", author: "María Teresa G." },
  { rating: 5, comment: "Llevo usándolo dos semanas sin parar y no ha dado ni un solo problema. Se nota que es original y la batería dura más de lo que indica el fabricante. 10/10.", author: "Carlos Rivera" },
  { rating: 4, comment: "Muy buen producto. Le quito una estrella porque el color es ligeramente distinto al de la foto (más oscuro), pero funcionalmente está perfecto.", author: "Andrea_92" },
  { rating: 5, comment: "¡Me encantó! Lo compré para un regalo y quedé como reina. Viene con todos los accesorios indicados en la descripción.", author: "Fernanda López" },
  { rating: 5, comment: "Excelente relación calidad-precio. Estuve comparando con otras marcas más caras y la verdad es que este no tiene nada que envidiarles. Muy recomendado.", author: "Juan P." },
  { rating: 4, comment: "El envío fue rapidísimo. El producto cumple con su función. Las instrucciones podrían ser un poco más claras, pero buscando un tutorial en YouTube lo armé fácil.", author: "Daniel Soto" },
  { rating: 5, comment: "Perfecto. Es exactamente lo que estaba buscando para mi setup. El tacto es premium y no hace ruido al usarlo.", author: "GamerProCL" },
  { rating: 5, comment: "Lo compré en oferta y ha sido la mejor inversión. La atención de la tienda fue rápida cuando les consulté por las tallas.", author: "Camila V." },
  { rating: 5, comment: "Great product! Works exactly as advertised. Fast shipping even though it came from another region.", author: "Michael B." },
  { rating: 4, comment: "Cumple muy bien, los plásticos se sienten algo ligeros pero por el precio no se puede exigir más. Lo volvería a comprar.", author: "Sebastián M." },
  { rating: 5, comment: "Increíble. Funciona impecable con la aplicación, se sincronizó a la primera y no pierde conexión. Totalmente recomendado.", author: "Roberto_Tech" },
  { rating: 5, comment: "Llegó el mismo día. La caja venía sellada y con la garantía oficial. Excelente servicio y muy buen artículo.", author: "Lorena Silva" },

  // ─── Neutras (3 estrellas) ───────────────────────────────────────────────
  { rating: 3, comment: "El producto está bien, cumple su función básica. Sin embargo, los materiales se sienten un poco frágiles. Hay que tratarlo con cuidado.", author: "Javier Méndez" },
  { rating: 3, comment: "Ni bueno ni malo. Funciona, pero el cable es demasiado corto y tuve que comprar una extensión aparte. Detalles que deberían mejorar.", author: "Patricia C." },
  { rating: 3, comment: "Es un producto decente. La talla viene más pequeña de lo normal, así que tuve que pedir cambio. El proceso de cambio fue lento.", author: "Esteban_1985" },
  { rating: 3, comment: "Lo compré por las buenas reseñas, pero la verdad es que no me impresionó. Es promedio. Si lo encuentras en descuento, vale la pena.", author: "Valeria N." },
  { rating: 3, comment: "El equipo hace un leve ruido cuando está conectado. Funciona bien, pero ese detalle es molesto si trabajas en silencio.", author: "Lucas G." },
  { rating: 3, comment: "Llegó tarde. La caja venía un poco abollada pero el interior estaba intacto. El producto en sí está okay.", author: "Matías Contreras" },

  // ─── Negativas (1-2 estrellas) ───────────────────────────────────────────
  { rating: 1, comment: "Pésima experiencia. Me llegó usado y con rayones. Solicité la devolución inmediata. No compren aquí.", author: "Claudio Tapia" },
  { rating: 2, comment: "No duró ni una semana. Se apagó de la nada y no volvió a prender. Estoy esperando que el servicio técnico me responda.", author: "Ana María Rojas" },
  { rating: 1, comment: "Publicidad engañosa. En la foto se ve de un tamaño mucho mayor al que realmente es. Prácticamente es un juguete.", author: "Rodrigo_B" },
  { rating: 2, comment: "Muy mala calidad de ensamblaje. Las piezas no encajan bien y se siente que se va a romper en cualquier momento.", author: "Felipe Herrera" },
  { rating: 1, comment: "El peor producto que he comprado este año. El software está lleno de bugs, se desconecta a cada rato. Exijo reembolso.", author: "Tomás_Tech" },
  { rating: 1, comment: "Nunca me llegó el paquete. Dice entregado pero yo no recibí nada, y la empresa de envíos se lava las manos.", author: "Carla Pineda" },
  { rating: 2, comment: "Se ve bonito pero funcionalmente es un desastre. La batería dura la mitad de lo que promete la caja.", author: "Nicolás Fuentes" }
];

export function getRandomReviews(count: number, productId: number | string, productName: string, forcePositive = false) {
  const selected = [];
  
  let pool = realisticMockReviews;
  if (forcePositive) {
    pool = realisticMockReviews.filter(r => r.rating >= 4);
  }

  for (let i = 0; i < count; i++) {
    const randomReview = pool[Math.floor(Math.random() * pool.length)];
    
    const daysAgo = Math.floor(Math.random() * 90);
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);

    selected.push({
      id: `mock_ds_${productId}_${i}`,
      productId: Number(productId),
      productName: productName,
      rating: randomReview.rating,
      comment: randomReview.comment,
      date: date.toISOString(),
      reviewerName: randomReview.author,
      verified: Math.random() > 0.15
    });
  }

  return selected;
}
