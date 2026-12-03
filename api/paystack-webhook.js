import crypto from 'node:crypto'

/**
 * Vercel Serverless Function: /api/paystack-webhook
 * Receives Paystack "charge.success" webhook events, verifies HMAC-SHA512 signature,
 * and idempotently deducts stock + saves the paid order in Sanity.io
 * (even if the customer closed their browser right after paying!).
 */

export const config = {
  api: {
    bodyParser: false
  }
}

async function readRawBody(req) {
  const chunks = []
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk)
  }
  return Buffer.concat(chunks).toString('utf8')
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' })
  }

  const secretKey = (process.env.PAYSTACK_SECRET_KEY || '').trim()
  if (!secretKey) {
    return res.status(500).json({ ok: false, error: 'PAYSTACK_SECRET_KEY is not configured on server.' })
  }

  const rawBody = await readRawBody(req)
  const signature = req.headers['x-paystack-signature']
  const expectedHash = crypto.createHmac('sha512', secretKey).update(rawBody).digest('hex')

  if (!signature || signature !== expectedHash) {
    return res.status(401).json({ ok: false, error: 'Invalid Paystack webhook signature.' })
  }

  let event
  try {
    event = JSON.parse(rawBody)
  } catch (err) {
    return res.status(400).json({ ok: false, error: 'Invalid JSON payload.' })
  }

  // Only process successful charges
  if (event.event !== 'charge.success' || !event.data) {
    return res.status(200).json({ ok: true, ignored: true, event: event.event })
  }

  const tx = event.data
  const reference = tx.reference
  const sanityProjectId = (process.env.SANITY_PROJECT_ID || process.env.VITE_SANITY_PROJECT_ID || 'wgdo815x').trim()
  const sanityDataset = (process.env.SANITY_DATASET || process.env.VITE_SANITY_DATASET || 'production').trim()
  const sanityApiVersion = (process.env.SANITY_API_VERSION || process.env.VITE_SANITY_API_VERSION || '2024-05-01').trim()
  const sanityToken = (process.env.SANITY_TOKEN || process.env.VITE_SANITY_TOKEN || '').trim()

  if (!sanityToken) {
    return res.status(200).json({
      ok: true,
      warning: 'Webhook verified, but SANITY_TOKEN / VITE_SANITY_TOKEN is missing so Sanity sync was skipped.'
    })
  }

  const orderDocId = `maison-order-${String(reference).replace(/[^a-zA-Z0-9_-]/g, '-')}`

  try {
    // 1. Idempotency check: skip if this Paystack reference was already recorded & deducted
    const checkQuery = `*[_id == "${orderDocId}"][0]{ _id }`
    const checkUrl = `https://${sanityProjectId}.api.sanity.io/v${sanityApiVersion}/data/query/${sanityDataset}?query=${encodeURIComponent(
      checkQuery
    )}`
    const checkRes = await fetch(checkUrl, {
      headers: { Authorization: `Bearer ${sanityToken}` }
    })
    const checkJson = await checkRes.json().catch(() => ({}))
    if (checkJson?.result?._id) {
      return res.status(200).json({
        ok: true,
        duplicate: true,
        message: 'Order already processed and stock already deducted.'
      })
    }

    // 2. Parse ordered items & customer details from Paystack metadata
    const meta = tx.metadata || {}
    const orderedItems = Array.isArray(meta.order_items) ? meta.order_items : []
    const customFields = Array.isArray(meta.custom_fields) ? meta.custom_fields : []
    const getField = (varName) =>
      customFields.find((f) => f.variable_name === varName)?.value || ''

    // 3. Fetch current Sanity product documents to safely clamp stock >= 0
    const productIds = [...new Set(orderedItems.map((i) => i.id).filter(Boolean))]
    const mutations = []

    if (productIds.length > 0) {
      const prodDocIds = productIds.map(
        (id) => `maison-prod-${String(id).replace(/[^a-zA-Z0-9_-]/g, '-')}`
      )
      const prodQuery = `*[_id in ${JSON.stringify(prodDocIds)}]`
      const prodUrl = `https://${sanityProjectId}.api.sanity.io/v${sanityApiVersion}/data/query/${sanityDataset}?query=${encodeURIComponent(
        prodQuery
      )}`
      const prodRes = await fetch(prodUrl, {
        headers: { Authorization: `Bearer ${sanityToken}` }
      })
      const prodJson = await prodRes.json().catch(() => ({}))
      const existingProducts = Array.isArray(prodJson?.result) ? prodJson.result : []

      // Sum quantity purchased per product ID
      const qtyByProduct = {}
      for (const item of orderedItems) {
        if (!item.id) continue
        qtyByProduct[item.id] = (qtyByProduct[item.id] || 0) + Math.max(1, Number(item.quantity || 1))
      }

      for (const prodDoc of existingProducts) {
        const boughtQty = qtyByProduct[prodDoc.id] || 0
        if (boughtQty > 0 && !prodDoc.isComingSoon) {
          const currentStock = Math.max(0, Number(prodDoc.stockQuantity ?? 0))
          const nextStock = Math.max(0, currentStock - boughtQty)
          mutations.push({
            patch: {
              id: prodDoc._id,
              set: { stockQuantity: nextStock }
            }
          })
        }
      }
    }

    // 4. Record the verified paid order in Sanity.io
    const totalNGN = Number(tx.amount || 0) / 100
    mutations.push({
      createOrReplace: {
        _id: orderDocId,
        _type: 'maisonOrder',
        reference,
        transactionId: String(tx.id || ''),
        customerName: meta.customer_name || getField('customer_name') || tx.customer?.first_name || 'Customer',
        customerEmail: tx.customer?.email || '',
        customerPhone: meta.customer_phone || getField('customer_phone') || tx.customer?.phone || '',
        deliveryAddress: meta.delivery_address || getField('delivery_address') || '',
        items: orderedItems,
        subtotalNGN: totalNGN,
        discountNGN: 0,
        deliveryFeeNGN: 0,
        totalNGN,
        paymentStatus: 'paid',
        fulfillmentStatus: 'Preparing',
        gateway: 'Paystack (Webhook Verified)',
        createdAt: tx.paid_at || new Date().toISOString()
      }
    })

    const mutateUrl = `https://${sanityProjectId}.api.sanity.io/v${sanityApiVersion}/data/mutate/${sanityDataset}`
    const mutateRes = await fetch(mutateUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${sanityToken}`
      },
      body: JSON.stringify({ mutations })
    })

    if (!mutateRes.ok) {
      const errText = await mutateRes.text()
      return res.status(500).json({ ok: false, error: `Sanity mutation failed: ${errText}` })
    }

    return res.status(200).json({ ok: true, processed: true, reference })
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message })
  }
}
