/**
 * MAISON DE MD — SANITY.IO & CLOUDINARY CLOUD SERVICE
 * Handles:
 * 1. Cloudinary direct image uploads + automatic f_auto,q_auto CDN optimization
 * 2. Sanity.io Content Lake GROQ queries & HTTP transactional mutations
 */

const CLOUD_CONFIG_STORAGE_KEY = 'maison_de_md_cloud_config_v1'

const DEFAULT_SANITY_PROJECT_ID = 'wgdo815x'
const DEFAULT_SANITY_TOKEN = ''
const DEFAULT_PAYSTACK_PUBLIC_KEY = 'pk_live_dae0217c8b4b2d7d815068df8bf282f2797434e0'

export function getInitialCloudConfig() {
  let saved = {}
  try {
    const raw = localStorage.getItem(CLOUD_CONFIG_STORAGE_KEY)
    if (raw) saved = JSON.parse(raw)
  } catch (e) {
    // ignore storage errors
  }

  return {
    sanityProjectId:
      saved.sanityProjectId || import.meta.env.VITE_SANITY_PROJECT_ID || DEFAULT_SANITY_PROJECT_ID,
    sanityDataset: saved.sanityDataset || import.meta.env.VITE_SANITY_DATASET || 'production',
    sanityApiVersion: saved.sanityApiVersion || import.meta.env.VITE_SANITY_API_VERSION || '2024-05-01',
    sanityToken: saved.sanityToken || import.meta.env.VITE_SANITY_TOKEN || DEFAULT_SANITY_TOKEN,
    cloudinaryCloudName: saved.cloudinaryCloudName || import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || '',
    cloudinaryUploadPreset: saved.cloudinaryUploadPreset || import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || '',
    cloudinaryFolder: saved.cloudinaryFolder || import.meta.env.VITE_CLOUDINARY_FOLDER || 'maison-de-md',
    paystackPublicKey:
      saved.paystackPublicKey || import.meta.env.VITE_PAYSTACK_PUBLIC_KEY || DEFAULT_PAYSTACK_PUBLIC_KEY
  }
}

export function saveCloudConfig(config) {
  try {
    localStorage.setItem(CLOUD_CONFIG_STORAGE_KEY, JSON.stringify(config))
  } catch (e) {
    // ignore
  }
}

export function isCloudinaryConfigured(config) {
  return Boolean(
    config &&
      config.cloudinaryCloudName &&
      config.cloudinaryCloudName.trim() !== '' &&
      config.cloudinaryUploadPreset &&
      config.cloudinaryUploadPreset.trim() !== ''
  )
}

export function isSanityConfigured(config) {
  return Boolean(
    config &&
      config.sanityProjectId &&
      config.sanityProjectId.trim() !== '' &&
      config.sanityDataset &&
      config.sanityDataset.trim() !== ''
  )
}

export function isSanityWriteConfigured(config) {
  return Boolean(isSanityConfigured(config) && config.sanityToken && config.sanityToken.trim() !== '')
}

/**
 * Uploads an image File to Cloudinary using an unsigned upload preset.
 * Returns the optimized Cloudinary HTTPS URL (with f_auto,q_auto).
 */
export async function uploadToCloudinary(file, config) {
  if (!isCloudinaryConfigured(config)) {
    throw new Error('Cloudinary Cloud Name and Upload Preset are required.')
  }

  const cloudName = config.cloudinaryCloudName.trim()
  const uploadPreset = config.cloudinaryUploadPreset.trim()
  const folder = (config.cloudinaryFolder || 'maison-de-md').trim()

  const formData = new FormData()
  formData.append('file', file)
  formData.append('upload_preset', uploadPreset)
  if (folder) {
    formData.append('folder', folder)
  }

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`
  const response = await fetch(endpoint, {
    method: 'POST',
    body: formData
  })

  if (!response.ok) {
    const errJson = await response.json().catch(() => ({}))
    const errMsg = errJson?.error?.message || `Cloudinary upload failed (${response.status})`
    throw new Error(errMsg)
  }

  const data = await response.json()
  // Insert f_auto,q_auto for automatic WebP/AVIF & quality compression
  const optimizedUrl = data.secure_url.replace('/upload/', '/upload/f_auto,q_auto/')
  return {
    url: optimizedUrl,
    rawUrl: data.secure_url,
    publicId: data.public_id,
    width: data.width,
    height: data.height,
    format: data.format
  }
}

async function sanityFetchWithProxy(url, { method = 'GET', token = '', payload = null } = {}) {
  try {
    const proxyRes = await fetch('/api/sanity-proxy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url, method, token, payload })
    })
    if (proxyRes.status !== 404) {
      return proxyRes
    }
  } catch (e) {
    // fallback to direct browser fetch
  }

  const headers = { 'Content-Type': 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`
  return fetch(url, {
    method,
    headers,
    body: payload ? JSON.stringify(payload) : undefined
  })
}

/**
 * Automatically detects the Sanity Project ID using the provided API Token
 */
export async function detectSanityProjectFromToken(token) {
  if (!token || !token.trim()) return null
  try {
    const res = await sanityFetchWithProxy('https://api.sanity.io/v2021-06-07/projects', {
      method: 'GET',
      token: token.trim()
    })
    if (!res.ok) return null
    const projects = await res.json()
    if (Array.isArray(projects) && projects.length > 0) {
      return projects[0].id || null
    }
  } catch (e) {
    // ignore if project token is scoped only to dataset mutations
  }
  return null
}

/**
 * Fetches Products, Categories, and Brand Settings from Sanity.io via GROQ
 */
export async function fetchStoreFromSanity(config) {
  if (!isSanityConfigured(config)) {
    throw new Error('Sanity Project ID and Dataset are required.')
  }

  const projectId = config.sanityProjectId.trim()
  const dataset = config.sanityDataset.trim()
  const apiVersion = (config.sanityApiVersion || '2024-05-01').trim()

  const groqQuery = `{
    "brandInfo": *[_type == "maisonBrandSettings" && _id == "maison-brand-settings"][0],
    "categories": *[_type == "maisonCategory"] | order(orderRank asc, _createdAt asc),
    "products": *[_type == "maisonProduct"] | order(orderRank asc, _createdAt asc),
    "orders": *[_type == "maisonOrder"] | order(createdAt desc)
  }`

  const url = `https://${projectId}.api.sanity.io/v${apiVersion}/data/query/${dataset}?query=${encodeURIComponent(
    groqQuery
  )}`

  const res = await sanityFetchWithProxy(url, {
    method: 'GET',
    token: config.sanityToken ? config.sanityToken.trim() : ''
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err?.error?.description || err?.message || `Sanity fetch failed (${res.status})`)
  }

  const { result } = await res.json()
  return result
}

/**
 * Pushes (upserts) the entire current catalog (Brand Settings, Categories, Products)
 * to Sanity.io in a single atomic transaction.
 */
export async function syncStoreToSanity(storeState, config) {
  if (!isSanityWriteConfigured(config)) {
    throw new Error('Sanity Project ID, Dataset, and API Write Token are required to save to Sanity.io.')
  }

  const projectId = config.sanityProjectId.trim()
  const dataset = config.sanityDataset.trim()
  const apiVersion = (config.sanityApiVersion || '2024-05-01').trim()
  const token = config.sanityToken.trim()

  const mutations = []

  // 1. Upsert Brand Settings singleton document
  mutations.push({
    createOrReplace: {
      _id: 'maison-brand-settings',
      _type: 'maisonBrandSettings',
      ...storeState.brandInfo
    }
  })

  // 2. Upsert Categories
  storeState.categories.forEach((cat, index) => {
    const docId = `maison-cat-${String(cat.id || cat.slug).replace(/[^a-zA-Z0-9_-]/g, '-')}`
    mutations.push({
      createOrReplace: {
        _id: docId,
        _type: 'maisonCategory',
        orderRank: index,
        ...cat
      }
    })
  })

  // 3. Upsert Products
  storeState.products.forEach((prod, index) => {
    const docId = `maison-prod-${String(prod.id).replace(/[^a-zA-Z0-9_-]/g, '-')}`
    mutations.push({
      createOrReplace: {
        _id: docId,
        _type: 'maisonProduct',
        orderRank: index,
        ...prod
      }
    })
  })

  const url = `https://${projectId}.api.sanity.io/v${apiVersion}/data/mutate/${dataset}`
  const res = await sanityFetchWithProxy(url, {
    method: 'POST',
    token,
    payload: { mutations }
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err?.error?.description || err?.message || `Sanity mutation failed (${res.status})`)
  }

  return await res.json()
}

/**
 * Deletes a single document from Sanity.io when deleted in the Admin Dashboard
 */
export async function deleteDocumentFromSanity(docId, config) {
  if (!isSanityWriteConfigured(config)) return
  const projectId = config.sanityProjectId.trim()
  const dataset = config.sanityDataset.trim()
  const apiVersion = (config.sanityApiVersion || '2024-05-01').trim()
  const token = config.sanityToken.trim()

  const url = `https://${projectId}.api.sanity.io/v${apiVersion}/data/mutate/${dataset}`
  await sanityFetchWithProxy(url, {
    method: 'POST',
    token,
    payload: {
      mutations: [{ delete: { id: docId } }]
    }
  })
}

/**
 * Atomically records a paid Paystack order AND updates deducted stock quantities in Sanity.io
 */
export async function recordOrderAndDeductStockInSanity(order, touchedProducts, config) {
  if (!isSanityWriteConfigured(config)) return null

  const projectId = config.sanityProjectId.trim()
  const dataset = config.sanityDataset.trim()
  const apiVersion = (config.sanityApiVersion || '2024-05-01').trim()
  const token = config.sanityToken.trim()

  const mutations = []

  // 1. Create the paid order document in Sanity
  const orderDocId = `maison-order-${String(order.reference).replace(/[^a-zA-Z0-9_-]/g, '-')}`
  mutations.push({
    createOrReplace: {
      _id: orderDocId,
      _type: 'maisonOrder',
      ...order
    }
  })

  // 2. Patch/Update every purchased product's new stockQuantity in Sanity
  touchedProducts.forEach((prod) => {
    const prodDocId = `maison-prod-${String(prod.id).replace(/[^a-zA-Z0-9_-]/g, '-')}`
    mutations.push({
      createOrReplace: {
        _id: prodDocId,
        _type: 'maisonProduct',
        ...prod
      }
    })
  })

  const url = `https://${projectId}.api.sanity.io/v${apiVersion}/data/mutate/${dataset}`
  const res = await sanityFetchWithProxy(url, {
    method: 'POST',
    token,
    payload: { mutations }
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err?.error?.description || err?.message || `Sanity order sync failed (${res.status})`)
  }
  return await res.json()
}

/**
 * Updates an order's fulfillment status (Preparing / Dispatched / Delivered) in Sanity.io
 */
export async function updateOrderInSanity(order, config) {
  if (!isSanityWriteConfigured(config)) return null
  const projectId = config.sanityProjectId.trim()
  const dataset = config.sanityDataset.trim()
  const apiVersion = (config.sanityApiVersion || '2024-05-01').trim()
  const token = config.sanityToken.trim()

  const orderDocId = `maison-order-${String(order.reference).replace(/[^a-zA-Z0-9_-]/g, '-')}`
  const url = `https://${projectId}.api.sanity.io/v${apiVersion}/data/mutate/${dataset}`
  const res = await sanityFetchWithProxy(url, {
    method: 'POST',
    token,
    payload: {
      mutations: [
        {
          createOrReplace: {
            _id: orderDocId,
            _type: 'maisonOrder',
            ...order
          }
        }
      ]
    }
  })
  return res.ok ? await res.json() : null
}
