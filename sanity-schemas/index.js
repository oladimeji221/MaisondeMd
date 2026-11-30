/**
 * MAISON DE MD — SANITY STUDIO SCHEMA DEFINITIONS
 * Compatible with Sanity Studio v3.
 * Note: Images are stored as Cloudinary Optimized HTTPS URLs so that
 * both the Vue Admin Dashboard and Sanity Studio read/write the exact same Cloudinary CDN assets.
 */

export const maisonProductSchema = {
  name: 'maisonProduct',
  title: 'Maison de MD Product',
  type: 'document',
  fields: [
    { name: 'id', title: 'Product ID', type: 'string' },
    { name: 'sku', title: 'SKU Code', type: 'string' },
    { name: 'name', title: 'Full Product Title', type: 'string' },
    { name: 'shortName', title: 'Short Display Name', type: 'string' },
    { name: 'category', title: 'Category Slug', type: 'string' },
    { name: 'priceNGN', title: 'Price (NGN ₦)', type: 'number' },
    { name: 'compareAtNGN', title: 'Compare-At Price (NGN ₦)', type: 'number' },
    { name: 'isComingSoon', title: 'Coming Soon (Waitlist Mode)', type: 'boolean' },
    { name: 'badge', title: 'Badge (e.g. SIGNATURE, BESTSELLER, COMING SOON)', type: 'string' },
    { name: 'colorName', title: 'Primary Colourway Name', type: 'string' },
    { name: 'colorHex', title: 'Swatch Hex Colour', type: 'string' },
    { name: 'image', title: 'Primary Cloudinary Image URL', type: 'url' },
    { name: 'hoverImage', title: 'Secondary Editorial Hover Image URL', type: 'url' },
    { name: 'dimensions', title: 'Dimensions / Fit Specification', type: 'string' },
    { name: 'material', title: 'Material & Craftsmanship', type: 'string' },
    { name: 'description', title: 'Product Description', type: 'text' },
    { name: 'stylingNotes', title: 'Stylist Note', type: 'text' },
    { name: 'orderRank', title: 'Display Order', type: 'number' }
  ]
}

export const maisonCategorySchema = {
  name: 'maisonCategory',
  title: 'Maison de MD Category',
  type: 'document',
  fields: [
    { name: 'id', title: 'Category ID', type: 'string' },
    { name: 'slug', title: 'Category Identifier / Slug (e.g. Scarves, Hair Bands, Beanies)', type: 'string' },
    { name: 'title', title: 'Display Title', type: 'string' },
    { name: 'subtitle', title: 'Subtitle (e.g. 5 Signature Colourways)', type: 'string' },
    { name: 'tag', title: 'Top Badge Tag (e.g. SIGNATURE ICON, BESTSELLER)', type: 'string' },
    { name: 'description', title: 'Category Description', type: 'text' },
    { name: 'image', title: 'Primary Cloudinary Image URL', type: 'url' },
    { name: 'hoverImage', title: 'Hover Cloudinary Image URL', type: 'url' },
    { name: 'orderRank', title: 'Display Order', type: 'number' }
  ]
}

export const maisonBrandSettingsSchema = {
  name: 'maisonBrandSettings',
  title: 'Maison de MD Brand & Contact Settings',
  type: 'document',
  fields: [
    { name: 'name', title: 'Brand Uppercase Name', type: 'string' },
    { name: 'displayName', title: 'Brand Display Name', type: 'string' },
    { name: 'tagline', title: 'Brand Tagline', type: 'string' },
    { name: 'industry', title: 'Industry', type: 'string' },
    { name: 'personality', title: 'Brand Personality', type: 'string' },
    { name: 'colorsLabel', title: 'Brand Colours Summary', type: 'string' },
    { name: 'instagram', title: 'Instagram Handle', type: 'string' },
    { name: 'instagramUrl', title: 'Instagram URL', type: 'url' },
    { name: 'tiktokUrl', title: 'TikTok URL', type: 'url' },
    { name: 'phone', title: 'Local Phone Number', type: 'string' },
    { name: 'whatsappNumber', title: 'WhatsApp International Number', type: 'string' },
    { name: 'phoneFormatted', title: 'Formatted Phone Display', type: 'string' },
    { name: 'mission', title: 'Brand Mission', type: 'text' },
    { name: 'vision', title: 'Brand Vision', type: 'text' },
    { name: 'closingSignoff', title: 'Story Closing Signoff', type: 'string' },
    {
      name: 'storyParagraphs',
      title: 'Brand Story Paragraphs',
      type: 'array',
      of: [{ type: 'text' }]
    }
  ]
}

export const schemaTypes = [
  maisonProductSchema,
  maisonCategorySchema,
  maisonBrandSettingsSchema
]
