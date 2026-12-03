/**
 * MAISON DE MD — SANITY STUDIO SCHEMA DEFINITIONS
 * Compatible with Sanity Studio v3.
 * Includes Products (with live stockQuantity), Categories, Brand & Paystack Settings, and Paid Orders.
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
    { name: 'stockQuantity', title: 'Total Units in Stock', type: 'number' },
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
    { name: 'paystackPublicKey', title: 'Paystack Public Key (pk_live_... or pk_test_...)', type: 'string' },
    { name: 'deliveryFeeNGN', title: 'Flat Delivery Fee (NGN ₦, 0 for free)', type: 'number' },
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

export const maisonOrderSchema = {
  name: 'maisonOrder',
  title: 'Maison de MD Paid Order',
  type: 'document',
  fields: [
    { name: 'reference', title: 'Paystack Payment Reference', type: 'string' },
    { name: 'transactionId', title: 'Paystack Transaction ID', type: 'string' },
    { name: 'customerName', title: 'Customer Name', type: 'string' },
    { name: 'customerEmail', title: 'Customer Email', type: 'string' },
    { name: 'customerPhone', title: 'Customer Phone', type: 'string' },
    { name: 'deliveryAddress', title: 'Delivery Address', type: 'text' },
    { name: 'subtotalNGN', title: 'Subtotal (NGN ₦)', type: 'number' },
    { name: 'discountNGN', title: 'Discount (NGN ₦)', type: 'number' },
    { name: 'deliveryFeeNGN', title: 'Delivery Fee (NGN ₦)', type: 'number' },
    { name: 'totalNGN', title: 'Total Paid (NGN ₦)', type: 'number' },
    { name: 'paymentStatus', title: 'Payment Status', type: 'string' },
    { name: 'fulfillmentStatus', title: 'Fulfillment Status (Preparing / Dispatched / Delivered)', type: 'string' },
    { name: 'createdAt', title: 'Order Date', type: 'datetime' },
    {
      name: 'items',
      title: 'Ordered Items',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'id', title: 'Product ID', type: 'string' },
            { name: 'name', title: 'Item Name', type: 'string' },
            { name: 'color', title: 'Colourway', type: 'string' },
            { name: 'size', title: 'Size', type: 'string' },
            { name: 'quantity', title: 'Quantity', type: 'number' },
            { name: 'priceNGN', title: 'Unit Price (NGN)', type: 'number' }
          ]
        }
      ]
    }
  ]
}

export const schemaTypes = [
  maisonProductSchema,
  maisonCategorySchema,
  maisonBrandSettingsSchema,
  maisonOrderSchema
]
