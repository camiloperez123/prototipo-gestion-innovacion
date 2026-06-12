import { GoogleMapsResult, GoogleReview } from '@/types';

// En caso de que falle SerpApi o no haya API key, proveemos mocks realistas
const MOCK_BUSINESSES: Record<string, GoogleMapsResult[]> = {
  cafe: [
    {
      place_id: "place_cafe_1",
      data_id: "data_cafe_1",
      name: "El Diván del Café",
      address: "Calle Mayor, 12, 28013 Madrid",
      rating: 4.7,
      reviews_count: 125,
      type: "Cafetería",
      thumbnail: "☕"
    },
    {
      place_id: "place_cafe_2",
      data_id: "data_cafe_2",
      name: "Star Cafe Sol",
      address: "Puerta del Sol, 4, 28013 Madrid",
      rating: 3.9,
      reviews_count: 850,
      type: "Cafetería",
      thumbnail: "🥤"
    },
    {
      place_id: "place_cafe_3",
      data_id: "data_cafe_3",
      name: "Café Especialidad Origen",
      address: "Calle de Fuencarral, 35, 28004 Madrid",
      rating: 4.9,
      reviews_count: 94,
      type: "Cafetería de Especialidad",
      thumbnail: "🍵"
    }
  ],
  restaurant: [
    {
      place_id: "place_rest_1",
      data_id: "data_rest_1",
      name: "Taberna La Clásica",
      address: "Calle de Cuchilleros, 17, 28005 Madrid",
      rating: 4.5,
      reviews_count: 1420,
      type: "Restaurante Español",
      thumbnail: "🥘"
    },
    {
      place_id: "place_rest_2",
      data_id: "data_rest_2",
      name: "Burger & Co. Malasaña",
      address: "Calle del Pez, 8, 28004 Madrid",
      rating: 4.2,
      reviews_count: 310,
      type: "Hamburguesería",
      thumbnail: "🍔"
    },
    {
      place_id: "place_rest_3",
      data_id: "data_rest_3",
      name: "Pizzería Bella Napoli",
      address: "Calle de Atocha, 52, 28012 Madrid",
      rating: 4.8,
      reviews_count: 620,
      type: "Restaurante Italiano",
      thumbnail: "🍕"
    }
  ]
};

const MOCK_REVIEWS: Record<string, GoogleReview[]> = {
  data_cafe_1: [
    { author: "Carlos Ruiz", rating: 5, date: "Hace 1 semana", text: "El mejor café de Madrid, sin duda. El grano de origen está tostado a la perfección. La atención de los baristas es impecable y la tarta de zanahoria estaba increíble.", source: "google_maps" },
    { author: "Marta Gómez", rating: 4, date: "Hace 2 semanas", text: "Lugar muy acogedor y tranquilo para trabajar. El capuccino es excelente, aunque tardaron un poco en servirlo porque había mucha gente. Precios razonables.", source: "google_maps" },
    { author: "Juan Jiménez", rating: 5, date: "Hace 1 mes", text: "Excelente atención y ambiente. Los dulces son caseros y se nota la calidad. Muy recomendable el cold brew en verano.", source: "google_maps" },
    { author: "Sofía Vega", rating: 3, date: "Hace 1 mes", text: "El café es muy bueno pero el local es diminuto. Es casi imposible conseguir mesa por la tarde. El servicio es amable pero desorganizado.", source: "google_maps" },
    { author: "Luis Fernández", rating: 5, date: "Hace 2 meses", text: "Espectacular. Un sitio pequeño con alma. El espresso tiene notas de avellana increíbles. Volveré seguro.", source: "google_maps" }
  ],
  data_cafe_2: [
    { author: "Ana Belén", rating: 3, date: "Hace 2 días", text: "Café súper rápido y con la calidad estándar, pero el sitio está llenísimo y muy sucio. Los precios son bastante caros para lo que es.", source: "google_maps" },
    { author: "Pedro Soto", rating: 4, date: "Hace 1 semana", text: "Ideal para llevar mientras caminas por el centro. El muffin de chocolate estaba rico y el café con leche de avena correcto. Fila muy larga.", source: "google_maps" },
    { author: "Elena Ortiz", rating: 2, date: "Hace 3 semanas", text: "Servicio bastante antipático y ruidoso. El café sabía a quemado. Hay opciones mucho mejores a pocos metros si buscas calidad real.", source: "google_maps" },
    { author: "Diego Torres", rating: 4, date: "Hace 1 mes", text: "Práctico por la localización. Tiene wifi rápido. El personal trabaja a mil por hora, lo cual se agradece si tienes prisa.", source: "google_maps" },
    { author: "Clara Luna", rating: 3, date: "Hace 2 meses", text: "Muy masificado. El personal hace lo que puede pero es molesto el nivel de ruido. El café regular tirando a mediocre.", source: "google_maps" }
  ],
  data_cafe_3: [
    { author: "Gema Pardo", rating: 5, date: "Hace 3 días", text: "Una joya oculta. Te explican el origen del café y las notas de cata con pasión. El flat white estaba perfecto. Un oasis en Madrid.", source: "google_maps" },
    { author: "Mario Santos", rating: 5, date: "Hace 1 semana", text: "Excelente café de filtro V60. Hacía tiempo que no probaba algo tan limpio y frutal. El cheesecake vasco también está de 10.", source: "google_maps" },
    { author: "Laura Gil", rating: 5, date: "Hace 2 semanas", text: "Tranquilo, minimalista, café insuperable y personal muy educado. Ideal para disfrutar de una buena taza sin prisas.", source: "google_maps" }
  ],
  data_rest_1: [
    { author: "Antonio Marin", rating: 5, date: "Hace 3 días", text: "Espectacular. Los asados y las croquetas de jamón son de otro planeta. El ambiente rústico es encantador y el servicio muy profesional.", source: "google_maps" },
    { author: "Lucía Sáez", rating: 4, date: "Hace 1 semana", text: "Comida tradicional muy bien ejecutada. Pedimos cochinillo y estaba crujiente y delicioso. El postre tardó bastante, pero mereció la pena.", source: "google_maps" },
    { author: "Roberto Díaz", rating: 4, date: "Hace 3 semanas", text: "Muy buena calidad. Es un clásico que nunca falla. Un poco ruidoso en el comedor principal pero la comida lo compensa.", source: "google_maps" },
    { author: "Nuria Soler", rating: 3, date: "Hace 1 mes", text: "Comida buena pero extremadamente caro para el tamaño de las raciones. El servicio fue un poco prepotente.", source: "google_maps" }
  ],
  data_rest_2: [
    { author: "Eric L.", rating: 4, date: "Hace 2 días", text: "Hamburguesas muy sabrosas con patatas caseras buenísimas. La salsa de la casa es espectacular. Servicio rápido y amable.", source: "google_maps" },
    { author: "Estela N.", rating: 2, date: "Hace 1 semana", text: "Pedimos la carne al punto y llegó completamente quemada. El camarero tardó 15 minutos en cambiárnosla. Bastante decepcionante.", source: "google_maps" },
    { author: "Hugo M.", rating: 5, date: "Hace 2 semanas", text: "Brutal. La hamburguesa de cabra tiene un equilibrio perfecto de sabores. El pan brioche resiste genial y el sitio es chulo.", source: "google_maps" },
    { author: "Sara K.", rating: 4, date: "Hace 1 mes", text: "Buenas hamburguesas, buen ambiente de música y decoración. Cervezas artesanas variadas. Volveremos.", source: "google_maps" }
  ],
  data_rest_3: [
    { author: "Fabio R.", rating: 5, date: "Hace 1 día", text: "La auténtica pizza napolitana en Madrid. Masa ligera, esponjosa y con ingredientes de primera. La margarita con mozzarella de búfala está increíble.", source: "google_maps" },
    { author: "Marisa V.", rating: 5, date: "Hace 5 días", text: "Excelente pizzería. El horno de leña está a la vista y el olor al entrar ya te abre el apetito. Tiramisú casero obligatorio.", source: "google_maps" },
    { author: "Gonzalo B.", rating: 4, date: "Hace 2 semanas", text: "Muy ricas las pizzas. La masa es espectacular. El local es un poco caluroso y las mesas están demasiado juntas.", source: "google_maps" }
  ]
};

export async function searchBusinesses(query: string, apiKey?: string): Promise<GoogleMapsResult[]> {
  if (!apiKey || apiKey.trim() === '') {
    // Si no hay key, devolvemos mock según la consulta
    const normalized = query.toLowerCase();
    if (normalized.includes('caf') || normalized.includes('coffe')) {
      return MOCK_BUSINESSES.cafe;
    }
    if (normalized.includes('rest') || normalized.includes('bar') || normalized.includes('burg') || normalized.includes('pizz')) {
      return MOCK_BUSINESSES.restaurant;
    }
    // Si no coincide, devolvemos una mezcla con nombres dinámicos
    return [
      {
        place_id: `place_gen_1`,
        data_id: `data_gen_1`,
        name: `${query} Premium`,
        address: "Av. de la Constitución, 45, Madrid",
        rating: 4.6,
        reviews_count: 78,
        type: "Negocio Local",
        thumbnail: "🏢"
      },
      {
        place_id: `place_gen_2`,
        data_id: `data_gen_2`,
        name: `${query} Express`,
        address: "Paseo de la Castellana, 120, Madrid",
        rating: 3.8,
        reviews_count: 220,
        type: "Servicio Rápido",
        thumbnail: "⚡"
      }
    ];
  }

  try {
    const url = `https://serpapi.com/search.json?engine=google_maps&q=${encodeURIComponent(query)}&api_key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`SerpApi search request failed: ${response.statusText}`);
    }
    const data = await response.json();
    
    if (data.error) {
      throw new Error(data.error);
    }

    const results = data.local_results || [];
    return results.map((item: any) => ({
      place_id: item.place_id || `place_${Math.random().toString(36).slice(2, 7)}`,
      data_id: item.data_id || `data_${Math.random().toString(36).slice(2, 7)}`,
      name: item.title || 'Negocio Desconocido',
      address: item.address || item.address_extended || 'Sin dirección registrada',
      rating: typeof item.rating === 'number' ? item.rating : 0,
      reviews_count: typeof item.reviews === 'number' ? item.reviews : 0,
      type: item.type || 'Negocio',
      thumbnail: item.thumbnail || ''
    }));
  } catch (error) {
    console.error("Error fetching from SerpApi (falling back to mock):", error);
    // Fallback
    return searchBusinesses(query); // Llama recursivamente sin key para retornar mock
  }
}

export async function fetchReviews(dataId: string, apiKey?: string, maxPages: number = 1): Promise<GoogleReview[]> {
  if (!apiKey || apiKey.trim() === '') {
    // Si no hay key, devolvemos mock
    if (MOCK_REVIEWS[dataId]) {
      return MOCK_REVIEWS[dataId];
    }
    // Generar dinámicamente si no existe
    return [
      { author: "Cliente Anónimo", rating: 5, date: "Hace 3 días", text: "Muy buen servicio y atención. Cumplió con todo lo que buscábamos.", source: "google_maps" },
      { author: "Usuario Satisfecho", rating: 4, date: "Hace 1 semana", text: "Buen precio y calidad aceptable. El tiempo de atención fue rápido.", source: "google_maps" },
      { author: "Consumidor Crítico", rating: 2, date: "Hace 2 semanas", text: "El servicio de soporte tardó mucho en resolver mi consulta. Deben mejorar.", source: "google_maps" }
    ];
  }

  try {
    let allReviews: GoogleReview[] = [];
    let nextToken: string | undefined = undefined;
    
    // Obtener páginas de reseñas de SerpApi
    for (let page = 0; page < maxPages; page++) {
      let url = `https://serpapi.com/search.json?engine=google_maps_reviews&data_id=${encodeURIComponent(dataId)}&api_key=${encodeURIComponent(apiKey)}`;
      if (nextToken) {
        url += `&next_page_token=${encodeURIComponent(nextToken)}`;
      }
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`SerpApi reviews request failed: ${response.statusText}`);
      }
      
      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }
      
      const reviews = data.reviews || [];
      const mapped = reviews.map((item: any) => ({
        author: item.user?.name || 'Usuario de Google',
        rating: typeof item.rating === 'number' ? item.rating : 0,
        date: item.date || 'Hace un tiempo',
        text: item.snippet || item.text || '',
        source: 'google_maps'
      }));
      
      allReviews = [...allReviews, ...mapped];
      
      nextToken = data.serpapi_pagination?.next_page_token;
      if (!nextToken) break;
    }
    
    return allReviews;
  } catch (error) {
    console.error("Error fetching reviews from SerpApi (falling back to mock):", error);
    return fetchReviews(dataId); // Llama recursivamente sin key para retornar mock
  }
}
