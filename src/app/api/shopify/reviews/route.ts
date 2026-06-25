import { NextResponse } from 'next/server';
import * as cheerio from 'cheerio';

export async function POST(request: Request) {
  try {
    const { url, productId, productName } = await request.json();

    if (!url) {
      return NextResponse.json({ error: 'Falta la URL del producto' }, { status: 400 });
    }

    let html = '';
    const browserlessToken = process.env.BROWSERLESS_TOKEN;

    if (browserlessToken) {
      try {
        console.log('[Shopify Scraper] Usando Browserless.io para renderizar JS...');
        const bRes = await fetch(`https://chrome.browserless.io/content?token=${browserlessToken}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            url: url,
            // Esperar a que aparezca al menos uno de los contenedores de reseñas conocidos
            waitFor: '.jdgm-rev, .yotpo-review, #looxReviews, .spr-review, .jdgm-widget, [data-oke-reviews-widget], .okeReviews, #stamped-main-widget, .alireviews-widget-review, .wc_review_main_content',
            gotoOptions: { waitUntil: 'networkidle2', timeout: 15000 }
          }),
          cache: 'no-store'
        });
        
        if (bRes.ok) {
          html = await bRes.text();
        } else {
          console.warn(`[Shopify Scraper] Browserless falló (${bRes.status}), usando fallback estático.`);
        }
      } catch (e) {
        console.warn(`[Shopify Scraper] Error con Browserless, usando fallback estático:`, e);
      }
    }

    // Fallback estático si Browserless falla, hace timeout, o no hay token configurado
    if (!html) {
      console.log('[Shopify Scraper] Usando fetch estático tradicional...');
      const res = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'text/html'
        },
        cache: 'no-store'
      });

      if (!res.ok) {
        throw new Error(`Error HTTP: ${res.status}`);
      }
      html = await res.text();
    }

    const $ = cheerio.load(html);
    let reviews: any[] = [];
    let normalizedReviews: any[] = [];

    const urlObj = new URL(url);
    const customDomain = urlObj.hostname;
    // Attempt to extract the true myshopify.com domain from scripts if present, otherwise use custom
    const shopifyDomainMatch = html.match(/Shopify\.shop\s*=\s*["']([^"']+)["']/);
    const shopDomain = shopifyDomainMatch ? shopifyDomainMatch[1] : customDomain;
    const productHandle = urlObj.pathname.split('/products/')[1]?.split('/')[0];

    // --- DETECTION ENGINE ---
    
    // 1. Judge.me API Directa
    const hasJudgeMe = $('.jdgm-widget').length > 0 || html.includes('judge.me');
    if (hasJudgeMe && productHandle) {
      try {
        console.log(`[Shopify Scraper] Judge.me detectado. Llamando Widget API para ${productHandle}`);
        // Endpoint público usado por el widget de Judge.me (no requiere token)
        const jdgmUrl = `https://judge.me/api/v1/widgets/product_review?shop_domain=${shopDomain}&product_handle=${productHandle}`;
        const jdgmRes = await fetch(jdgmUrl, {
          headers: { 'User-Agent': 'Mozilla/5.0' },
          cache: 'no-store'
        });
        
        if (jdgmRes.ok) {
          const jdgmData = await jdgmRes.json();
          if (jdgmData.html) {
            const $j = cheerio.load(jdgmData.html);
            $j('.jdgm-rev').each((i, el) => {
              const author = $j(el).find('.jdgm-rev__author').text().trim() || 'Cliente Verificado';
              const rating = $j(el).find('.jdgm-rev__rating').data('score') || 5;
              const title = $j(el).find('.jdgm-rev__title').text().trim();
              const body = $j(el).find('.jdgm-rev__body').text().trim();
              const dateStr = $j(el).find('.jdgm-rev__timestamp').data('content') || $j(el).find('.jdgm-rev__timestamp').text();
              
              normalizedReviews.push({
                id: `shop_jdgm_api_${productId}_${i}`,
                productId: productId,
                productName: productName,
                rating: parseInt(rating as string, 10),
                comment: title ? `${title} — ${body}` : body,
                date: dateStr ? new Date(dateStr).toISOString() : new Date().toISOString(),
                reviewerName: author,
                verified: true
              });
            });
          }
        }
      } catch (e) {
        console.warn('Fallo extrayendo Judge.me API', e);
      }
    }

    // 2. Loox API Directa
    const hasLoox = $('#looxReviews').length > 0 || html.includes('loox.io');
    const looxProductId = $('#looxReviews').attr('data-product-id');
    if (hasLoox && looxProductId && normalizedReviews.length === 0) {
      try {
        console.log(`[Shopify Scraper] Loox detectado. Llamando API para ${looxProductId}`);
        const looxUrl = `https://loox.io/api/reviews?product_id=${looxProductId}&shop=${shopDomain}`;
        const looxRes = await fetch(looxUrl, { headers: { 'User-Agent': 'Mozilla/5.0' } });
        if (looxRes.ok) {
          const looxData = await looxRes.json();
          if (looxData.items) {
            looxData.items.forEach((r: any, idx: number) => {
              normalizedReviews.push({
                id: `shop_loox_${productId}_${r.id || idx}`,
                productId: productId,
                productName: productName,
                rating: r.rating || 5,
                comment: r.body || '(Sin texto)',
                date: r.created_at || new Date().toISOString(),
                reviewerName: r.author || 'Cliente Verificado',
                verified: true
              });
            });
          }
        }
      } catch (e) {
        console.warn('Fallo extrayendo Loox API', e);
      }
    }

    // 3. Fallback: JSON-LD (Universal SEO)
    if (normalizedReviews.length === 0) {
      $('script[type="application/ld+json"]').each((i, el) => {
        try {
          const jsonText = $(el).html() || '{}';
          const json = JSON.parse(jsonText);
          const items = Array.isArray(json) ? json : [json];
          
          for (const item of items) {
            if (item['@type'] === 'Product' && item.review) {
              const revs = Array.isArray(item.review) ? item.review : [item.review];
              reviews = reviews.concat(revs);
            } else if (item['@type'] === 'Review') {
              reviews.push(item);
            }
          }
        } catch (e) {}
      });

      if (reviews.length > 0) {
        normalizedReviews = reviews.map((r, idx) => {
          let rating = 5;
          if (r.reviewRating && r.reviewRating.ratingValue) {
            rating = parseFloat(r.reviewRating.ratingValue);
          }
          return {
            id: `shop_ld_${productId}_${idx}`,
            productId: productId,
            productName: productName,
            rating: rating,
            comment: r.reviewBody || r.description || '(Sin texto)',
            date: r.datePublished || new Date().toISOString(),
            reviewerName: r.author?.name || 'Cliente Verificado',
            verified: true
          };
        });
      }
    }

    // 4. Fallback final: Scrapeo visual del DOM
    if (normalizedReviews.length === 0) {
      // Judge.me HTML fallback
      $('.jdgm-rev').each((i, el) => {
        const author = $(el).find('.jdgm-rev__author').text().trim() || 'Cliente Verificado';
        const rating = $(el).find('.jdgm-rev__rating').data('score') || 5;
        const title = $(el).find('.jdgm-rev__title').text().trim();
        const body = $(el).find('.jdgm-rev__body').text().trim();
        const dateStr = $(el).find('.jdgm-rev__timestamp').data('content');
        
        normalizedReviews.push({
          id: `shop_jdgm_dom_${productId}_${i}`,
          productId: productId,
          productName: productName,
          rating: parseInt(rating as string, 10),
          comment: title ? `${title} — ${body}` : body,
          date: dateStr ? new Date(dateStr).toISOString() : new Date().toISOString(),
          reviewerName: author,
          verified: true
        });
      });

      // Yotpo HTML fallback
      if (normalizedReviews.length === 0) {
        $('.yotpo-review').each((i, el) => {
          const author = $(el).find('.yotpo-user-name').text().trim() || 'Cliente Verificado';
          const rating = $(el).find('.yotpo-review-stars .yotpo-icon-star').length || 5;
          const title = $(el).find('.content-title').text().trim();
          const body = $(el).find('.content-review').text().trim();
          
          normalizedReviews.push({
            id: `shop_yotpo_${productId}_${i}`,
            productId: productId,
            productName: productName,
            rating: rating,
            comment: title ? `${title} — ${body}` : body,
            date: new Date().toISOString(),
            reviewerName: author,
            verified: true
          });
        });
      }

      // Shopify Product Reviews App (spr) fallback
      if (normalizedReviews.length === 0) {
        $('.spr-review').each((i, el) => {
          const author = $(el).find('.spr-review-header-byline strong').text().trim() || 'Cliente Verificado';
          const title = $(el).find('.spr-review-header-title').text().trim();
          const body = $(el).find('.spr-review-content-body').text().trim();
          let rating = 5;
          const starsMatch = $(el).find('.spr-starratings').attr('aria-label')?.match(/(\d+)/);
          if (starsMatch) rating = parseInt(starsMatch[1], 10);

          normalizedReviews.push({
            id: `shop_spr_${productId}_${i}`,
            productId: productId,
            productName: productName,
            rating: rating,
            comment: title ? `${title} — ${body}` : body,
            date: new Date().toISOString(),
            reviewerName: author,
            verified: true
          });
        });
      }

      // Okendo HTML fallback
      if (normalizedReviews.length === 0) {
        $('.okeReviews-review').each((i, el) => {
          const author = $(el).find('.okeReviews-review-reviewer-name').text().trim() || 'Cliente Verificado';
          const title = $(el).find('.okeReviews-review-title').text().trim();
          const body = $(el).find('.okeReviews-review-main-content').text().trim() || $(el).find('.okeReviews-review-content').text().trim();
          let rating = 5;
          const starsText = $(el).find('.okeReviews-starRating-indicator-text').text();
          const starsMatch = starsText?.match(/(\d+)/);
          if (starsMatch) rating = parseInt(starsMatch[1], 10);
          const dateStr = $(el).find('.okeReviews-review-date').text().trim();

          normalizedReviews.push({
            id: `shop_okendo_${productId}_${i}`,
            productId: productId,
            productName: productName,
            rating: rating,
            comment: title ? `${title} — ${body}` : body,
            date: dateStr && dateStr.length > 4 ? new Date(dateStr).toISOString() : new Date().toISOString(),
            reviewerName: author,
            verified: true
          });
        });
      }

      // Stamped.io HTML fallback
      if (normalizedReviews.length === 0) {
        $('.stamped-review').each((i, el) => {
          const author = $(el).find('.author').text().trim() || 'Cliente Verificado';
          const title = $(el).find('.stamped-review-header-title').text().trim();
          const body = $(el).find('.stamped-review-content-body').text().trim();
          let rating = 5;
          const stars = $(el).find('.stamped-fa-star').length;
          if (stars > 0) rating = stars;

          normalizedReviews.push({
            id: `shop_stamped_${productId}_${i}`,
            productId: productId,
            productName: productName,
            rating: rating,
            comment: title ? `${title} — ${body}` : body,
            date: new Date().toISOString(),
            reviewerName: author,
            verified: true
          });
        });
      }

      // Ali Reviews HTML fallback
      if (normalizedReviews.length === 0) {
        $('.alireviews-review-item, .alr-review-item').each((i, el) => {
          const author = $(el).find('.alr-author-name').text().trim() || 'Cliente Verificado';
          const body = $(el).find('.alr-review-content').text().trim();
          let rating = 5;
          
          normalizedReviews.push({
            id: `shop_alireviews_${productId}_${i}`,
            productId: productId,
            productName: productName,
            rating: rating,
            comment: body,
            date: new Date().toISOString(),
            reviewerName: author,
            verified: true
          });
        });
      }

      // Rivyo HTML fallback
      if (normalizedReviews.length === 0) {
        $('.wc_review_main_content').each((i, el) => {
          const author = $(el).find('.wc_reviewer_name').text().trim() || 'Cliente Verificado';
          const title = $(el).find('.wc_review_title').text().trim();
          const body = $(el).find('.wc_review_content').text().trim();
          let rating = $(el).find('.wc_review_star .fa-star').length || 5;

          normalizedReviews.push({
            id: `shop_rivyo_${productId}_${i}`,
            productId: productId,
            productName: productName,
            rating: rating,
            comment: title ? `${title} — ${body}` : body,
            date: new Date().toISOString(),
            reviewerName: author,
            verified: true
          });
        });
      }
    }

    return NextResponse.json({
      reviews: normalizedReviews,
      total: normalizedReviews.length,
      fetched: normalizedReviews.length,
    });

  } catch (e: any) {
    console.error('[Shopify Reviews]', e.message);
    return NextResponse.json({ error: e.message || 'Error scrapeando reviews' }, { status: 500 });
  }
}
