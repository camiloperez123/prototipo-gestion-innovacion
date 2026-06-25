import { NextResponse } from 'next/server';

function normalizeShopifyProduct(item: any, domain: string) {
  const priceStr = item.variants && item.variants[0] ? item.variants[0].price : '0';
  return {
    id: item.id,
    mlId: `shopify_${item.id}`,
    title: item.title,
    description: item.body_html ? item.body_html.replace(/<[^>]+>/g, '').substring(0, 200) : item.title,
    category: item.product_type || 'Shopify Product',
    price: parseFloat(priceStr) || 0,
    currencyId: 'USD', // Defaults
    rating: 0,
    reviewCount: 0,
    thumbnail: item.images && item.images.length > 0 ? item.images[0].src : '',
    url: `https://${domain}/products/${item.handle}`,
    source: 'shopify',
    catalogProductId: item.handle, // We use handle as catalog ID for Shopify
    sellerId: domain,
  };
}

export async function POST(request: Request) {
  try {
    const { input } = await request.json();
    if (!input?.trim()) {
      return NextResponse.json({ error: 'Ingresa la URL de la tienda Shopify.' }, { status: 400 });
    }

    let urlString = input.trim();
    if (!urlString.startsWith('http')) {
      urlString = 'https://' + urlString;
    }

    let urlObj;
    try {
      urlObj = new URL(urlString);
    } catch (e) {
      return NextResponse.json({ error: 'URL inválida.' }, { status: 400 });
    }

    const domain = urlObj.hostname;
    
    // Extract handle if it's a direct product URL
    let targetHandle = null;
    const productMatch = urlObj.pathname.match(/\/products\/([^/?#]+)/);
    if (productMatch) {
      targetHandle = productMatch[1];
    }

    // Fetch from products.json
    const productsUrl = `https://${domain}/products.json?limit=250`;
    const res = await fetch(productsUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        'Accept': 'application/json'
      },
      cache: 'no-store'
    });

    if (!res.ok) {
      return NextResponse.json({ error: `La tienda no expone products.json o está bloqueado (${res.status})` }, { status: res.status });
    }

    const data = await res.json();
    if (!data.products || data.products.length === 0) {
      return NextResponse.json({ error: 'No se encontraron productos en esta tienda.' }, { status: 404 });
    }

    let products = data.products.map((p: any) => normalizeShopifyProduct(p, domain));

    // If the user provided a specific product URL, move it to the front
    if (targetHandle) {
      const targetIndex = products.findIndex((p: any) => p.catalogProductId === targetHandle);
      if (targetIndex > -1) {
        const targetProduct = products.splice(targetIndex, 1)[0];
        products.unshift(targetProduct);
      }
    }

    // Extract sellerName from domain
    let sellerName = domain.split('.')[0];
    sellerName = sellerName.charAt(0).toUpperCase() + sellerName.slice(1);

    return NextResponse.json({
      products,
      siteId: 'Shopify',
      sellerName,
      sellerId: domain,
      source: targetHandle ? 'product_url' : 'store_url'
    });

  } catch (e: any) {
    console.error('[Shopify Search]', e.message);
    return NextResponse.json({ error: e.message || 'Error conectando con Shopify' }, { status: 500 });
  }
}
