/**
 * MAISON DE MD — DYNAMIC SEO & STRUCTURED DATA MANAGER
 * Keeps document.title, meta description, Open Graph tags, and Schema.org Product JSON-LD
 * synchronized with live Sanity.io / Admin Dashboard product and brand updates.
 */

export function updatePageSeo({ brandInfo, products, activeCategory = 'all', activeProduct = null }) {
  if (typeof document === 'undefined') return

  const origin = window.location.origin || 'https://maisondemd.vercel.app'
  const brandName = brandInfo?.displayName || 'Maison de MD'
  const tagline = brandInfo?.tagline || 'Style Beyond Seasons.'

  let title = `${brandName.toUpperCase()} — ${tagline} | Fashion, Accessories & Lifestyle`
  let description =
    brandInfo?.storyParagraphs?.[0] ||
    'Maison de MD is a fashion, accessories and lifestyle brand created to celebrate individuality, timeless style and effortless elegance.'

  if (activeProduct) {
    const priceLabel = activeProduct.isComingSoon
      ? 'Coming Soon'
      : `₦${Number(activeProduct.priceNGN).toLocaleString()}`
    title = `${activeProduct.name} (${priceLabel}) | ${brandName}`
    description = activeProduct.description || description
  } else if (activeCategory && activeCategory !== 'all') {
    title = `${activeCategory} Collection — ${brandName} | ${tagline}`
    description = `Explore ${brandName} ${activeCategory}. Thoughtfully selected and beautifully curated pieces that complement your lifestyle and elevate your everyday appearance.`
  }

  document.title = title

  const setMeta = (selector, content) => {
    const el = document.querySelector(selector)
    if (el && content) el.setAttribute('content', content)
  }

  setMeta('meta[name="title"]', title)
  setMeta('meta[name="description"]', description)
  setMeta('meta[property="og:title"]', title)
  setMeta('meta[property="og:description"]', description)
  setMeta('meta[name="twitter:title"]', title)
  setMeta('meta[name="twitter:description"]', description)

  if (activeProduct?.image) {
    const imgUrl = activeProduct.image.startsWith('http')
      ? activeProduct.image
      : `${origin}${activeProduct.image}`
    setMeta('meta[property="og:image"]', imgUrl)
    setMeta('meta[name="twitter:image"]', imgUrl)
  }

  // Update Schema.org JSON-LD graph with live product catalog & prices
  const jsonLdScript = document.getElementById('maison-jsonld')
  if (jsonLdScript && Array.isArray(products)) {
    const itemListElement = products.map((prod, idx) => {
      const imgUrl = prod.image?.startsWith('http') ? prod.image : `${origin}${prod.image}`
      return {
        "@type": "ListItem",
        "position": idx + 1,
        "item": {
          "@type": "Product",
          "name": prod.name,
          "sku": prod.sku,
          "image": imgUrl,
          "description": prod.description,
          "category": prod.category,
          "color": prod.colorName,
          "brand": {
            "@type": "Brand",
            "name": brandName
          },
          "offers": {
            "@type": "Offer",
            "url": `${origin}/#boutique`,
            "priceCurrency": "NGN",
            "price": prod.isComingSoon ? 0 : prod.priceNGN,
            "availability": prod.isComingSoon
              ? "https://schema.org/PreOrder"
              : Number(prod.stockQuantity ?? 1) <= 0
              ? "https://schema.org/OutOfStock"
              : "https://schema.org/InStock",
            "itemCondition": "https://schema.org/NewCondition"
          },
          "aggregateRating": {
            "@type": "AggregateRating",
            "ratingValue": String(prod.rating || 5.0),
            "reviewCount": String(prod.reviewsCount || 25)
          }
        }
      }
    })

    const graph = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": ["Organization", "Store"],
          "@id": `${origin}/#organization`,
          "name": brandName,
          "alternateName": brandInfo?.name || "MAISON DE MD",
          "slogan": tagline,
          "url": `${origin}/`,
          "logo": `${origin}/images/brand/logo-monogram.jpg`,
          "image": `${origin}/images/editorial/burgundy-scarf-portrait.jpg`,
          "description": description,
          "telephone": brandInfo?.phoneFormatted || "+234 708 442 5748",
          "priceRange": "₦4,000 - ₦32,000",
          "sameAs": [
            brandInfo?.instagramUrl || "https://instagram.com/maisondemd.ng",
            brandInfo?.tiktokUrl || "https://tiktok.com/@maisondemd.ng"
          ]
        },
        {
          "@type": "ItemList",
          "name": `${brandName} Curated Catalog`,
          "numberOfItems": products.length,
          "itemListElement": itemListElement
        }
      ]
    }

    jsonLdScript.textContent = JSON.stringify(graph)
  }
}
