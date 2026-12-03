/**
 * Vercel Serverless Function: /api/verify-paystack
 * Verifies a Paystack transaction server-side using process.env.PAYSTACK_SECRET_KEY.
 * The Secret Key NEVER leaves the server and is NEVER exposed to the browser.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' })
  }

  const secretKey = (process.env.PAYSTACK_SECRET_KEY || '').trim()
  if (!secretKey) {
    return res.status(200).json({
      ok: true,
      verified: false,
      skipped: true,
      message: 'PAYSTACK_SECRET_KEY not configured on server; skipped server verification.'
    })
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {}
    const { reference, expectedAmountNGN } = body

    if (!reference) {
      return res.status(400).json({ ok: false, error: 'Missing Paystack transaction reference.' })
    }

    const upstream = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${secretKey}`,
          'Content-Type': 'application/json'
        }
      }
    )

    const json = await upstream.json().catch(() => ({}))
    if (!upstream.ok || !json.status || !json.data) {
      return res.status(400).json({
        ok: false,
        verified: false,
        error: json.message || 'Paystack could not verify this transaction.'
      })
    }

    const tx = json.data
    const expectedKobo = Math.round(Number(expectedAmountNGN || 0) * 100)
    const isPaid = tx.status === 'success'
    const amountMatches = !expectedKobo || Number(tx.amount) >= expectedKobo

    if (!isPaid || !amountMatches) {
      return res.status(400).json({
        ok: false,
        verified: false,
        error: !isPaid
          ? `Payment status is "${tx.status}" (not successful).`
          : 'Paid amount does not match the order total.'
      })
    }

    return res.status(200).json({
      ok: true,
      verified: true,
      reference: tx.reference,
      amountNGN: Number(tx.amount) / 100,
      paidAt: tx.paid_at,
      channel: tx.channel
    })
  } catch (err) {
    return res.status(500).json({ ok: false, verified: false, error: err.message })
  }
}
