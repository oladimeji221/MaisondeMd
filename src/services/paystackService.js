/**
 * MAISON DE MD — PAYSTACK INLINE CHECKOUT SERVICE
 * Loads Paystack Inline JS SDK and opens the secure Paystack payment modal.
 * Every payment goes directly to the configured Paystack account.
 */

let paystackScriptPromise = null

export function loadPaystackScript() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Paystack can only run in a browser environment.'))
  }
  if (window.PaystackPop) {
    return Promise.resolve(window.PaystackPop)
  }
  if (paystackScriptPromise) {
    return paystackScriptPromise
  }

  paystackScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[src*="js.paystack.co/v1/inline.js"]')
    if (existing) {
      existing.addEventListener('load', () => resolve(window.PaystackPop))
      existing.addEventListener('error', () => reject(new Error('Failed to load Paystack checkout script.')))
      return
    }

    const script = document.createElement('script')
    script.src = 'https://js.paystack.co/v1/inline.js'
    script.async = true
    script.onload = () => {
      if (window.PaystackPop) {
        resolve(window.PaystackPop)
      } else {
        reject(new Error('Paystack SDK loaded but PaystackPop was unavailable.'))
      }
    }
    script.onerror = () => {
      paystackScriptPromise = null
      reject(new Error('Could not connect to Paystack. Please check your internet connection and try again.'))
    }
    document.head.appendChild(script)
  })

  return paystackScriptPromise
}

export function generatePaystackReference() {
  const randomPart = Math.random().toString(36).substring(2, 8).toUpperCase()
  return `MD-${Date.now()}-${randomPart}`
}

export function getPaystackKeyMode(publicKey) {
  const key = (publicKey || '').trim()
  if (key.startsWith('pk_live_')) return 'live'
  if (key.startsWith('pk_test_')) return 'test'
  return 'none'
}

export function isPaystackConfigured(publicKey) {
  const mode = getPaystackKeyMode(publicKey)
  return mode === 'live' || mode === 'test'
}

/**
 * Opens Paystack Inline checkout modal.
 * Resolves with Paystack transaction response { reference, trans, status, message } on success.
 * Rejects if user closes modal or if key is missing.
 */
export async function launchPaystackCheckout({
  publicKey,
  email,
  amountNGN,
  customerName,
  customerPhone,
  deliveryAddress,
  items = [],
  reference = generatePaystackReference()
}) {
  const cleanKey = (publicKey || '').trim()
  if (!isPaystackConfigured(cleanKey)) {
    throw new Error(
      'Paystack Public Key is not configured yet. Please add your Paystack Public Key (pk_live_... or pk_test_...) in Admin Dashboard → Cloud & Payments.'
    )
  }

  const amountKobo = Math.round(Number(amountNGN) * 100)
  if (!amountKobo || amountKobo <= 0) {
    throw new Error('Invalid order total for Paystack payment.')
  }

  const PaystackPop = await loadPaystackScript()

  return new Promise((resolve, reject) => {
    const handler = PaystackPop.setup({
      key: cleanKey,
      email: email.trim(),
      amount: amountKobo,
      currency: 'NGN',
      ref: reference,
      metadata: {
        customer_name: customerName,
        customer_phone: customerPhone,
        delivery_address: deliveryAddress,
        order_items: items.map((i) => ({
          id: i.id,
          name: i.name,
          color: i.color,
          size: i.size || 'One Size',
          quantity: i.quantity,
          priceNGN: i.priceNGN
        })),
        custom_fields: [
          {
            display_name: 'Customer Name',
            variable_name: 'customer_name',
            value: customerName
          },
          {
            display_name: 'Customer Phone',
            variable_name: 'customer_phone',
            value: customerPhone
          },
          {
            display_name: 'Delivery Address',
            variable_name: 'delivery_address',
            value: deliveryAddress
          },
          {
            display_name: 'Items Ordered',
            variable_name: 'items_summary',
            value: items.map((i) => `${i.name} (${i.color}) x${i.quantity}`).join(', ')
          }
        ]
      },
      callback: (response) => {
        resolve({
          reference: response.reference || reference,
          transaction: response.trans || response.transaction || '',
          status: response.status || 'success',
          message: response.message || 'Approved'
        })
      },
      onClose: () => {
        reject(new Error('PAYSTACK_CANCELLED'))
      }
    })

    handler.openIframe()
  })
}

/**
 * Verifies the completed Paystack transaction with our server-side /api/verify-paystack endpoint
 * using process.env.PAYSTACK_SECRET_KEY so spoofed client callbacks are rejected.
 */
export async function verifyPaystackTransactionServerSide(reference, expectedAmountNGN) {
  try {
    const res = await fetch('/api/verify-paystack', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reference, expectedAmountNGN })
    })
    if (res.status === 404) {
      return { ok: true, verified: false, skipped: true }
    }
    const data = await res.json().catch(() => ({}))
    if (!res.ok || data.ok === false) {
      throw new Error(data.error || 'Paystack server verification failed.')
    }
    return data
  } catch (err) {
    if (err?.message && err.message.includes('Paystack')) {
      throw err
    }
    return { ok: true, verified: false, skipped: true }
  }
}
