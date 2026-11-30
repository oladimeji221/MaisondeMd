import { reactive, computed, watch } from 'vue'
import {
  brandInfo as defaultBrandInfo,
  products as defaultProducts,
  categories as defaultCategories,
  heroSlides as defaultHeroSlides,
  lookbookItems as defaultLookbookItems,
  currencyRates
} from './storeData.js'
import {
  getInitialCloudConfig,
  saveCloudConfig,
  isCloudinaryConfigured,
  isSanityConfigured,
  isSanityWriteConfigured,
  uploadToCloudinary,
  fetchStoreFromSanity,
  syncStoreToSanity,
  deleteDocumentFromSanity,
  detectSanityProjectFromToken
} from '../services/cloudBackend.js'

const STORAGE_KEY = 'maison_de_md_cms_store_v2'

const clone = (obj) => JSON.parse(JSON.stringify(obj))

export const builtInImageLibrary = [
  { label: 'Burgundy Silk Scarf (Product)', url: '/images/products/scarf-burgundy.jpg', group: 'Scarves' },
  { label: 'Blush Pink Silk Scarf (Product)', url: '/images/products/scarf-blush-pink.jpg', group: 'Scarves' },
  { label: 'Midnight Noir Silk Scarf (Product)', url: '/images/products/scarf-midnight-black.jpg', group: 'Scarves' },
  { label: 'Royal Plum Silk Scarf (Flat-Lay)', url: '/images/products/scarf-royal-purple-flat.jpg', group: 'Scarves' },
  { label: 'Champagne Gold Silk Scarf (Product)', url: '/images/products/scarf-champagne-gold.jpg', group: 'Scarves' },
  { label: 'Hair Bands & Luxury Bag Set', url: '/images/products/hairbands-bag-collection.jpg', group: 'Hair Bands' },
  { label: 'Hair Bands Multi Flat-Lay', url: '/images/products/hairbands-flatlay.jpg', group: 'Hair Bands' },
  { label: 'Blush Pink Swirl Star Beanie (Single)', url: '/images/products/beanie-blush-swirl.jpg', group: 'Beanies' },
  { label: 'Midnight Noir Star Swirl Beanie (Single)', url: '/images/products/beanie-noir-star.jpg', group: 'Beanies' },
  { label: 'Charcoal Slate Wave Beanie (Single)', url: '/images/products/beanie-charcoal-wave.jpg', group: 'Beanies' },
  { label: 'Leopard Luxe Jacquard Beanie (Single)', url: '/images/products/beanie-leopard-luxe.jpg', group: 'Beanies' },
  { label: '4-Piece Beanies Collection Grid', url: '/images/products/beanies-collection.jpg', group: 'Beanies' },
  { label: 'Sculpt Two-Piece Set (Aubergine)', url: '/images/products/sculpt-two-piece-set.jpg', group: 'Apparel' },
  { label: 'Editorial: Burgundy Scarf Portrait', url: '/images/editorial/burgundy-scarf-portrait.jpg', group: 'Editorial' },
  { label: 'Editorial: Blush Pink Scarf Duo', url: '/images/editorial/blush-scarf-duo.jpg', group: 'Editorial' },
  { label: 'Editorial: Midnight Noir Scarf Duo', url: '/images/editorial/noir-scarf-duo.jpg', group: 'Editorial' },
  { label: 'Editorial: Royal Plum Scarf Duo', url: '/images/editorial/purple-scarf-duo.png', group: 'Editorial' },
  { label: 'Editorial: Crimson Hair Band Duo', url: '/images/editorial/crimson-hairband-duo.jpg', group: 'Editorial' },
  { label: 'Editorial: Charcoal Hair Band BTS', url: '/images/editorial/charcoal-hairband-bts.jpg', group: 'Editorial' },
  { label: 'Editorial: Monochrome Hair Band Close-Up', url: '/images/editorial/monochrome-hairband-closeup.jpg', group: 'Editorial' },
  { label: 'Brand: Monogram Logo Wall', url: '/images/brand/logo-monogram.jpg', group: 'Brand' },
  { label: 'Brand: Official Thank You Card', url: '/images/brand/thank-you-card.jpg', group: 'Brand' }
]

const state = reactive({
  brandInfo: clone(defaultBrandInfo),
  products: clone(defaultProducts),
  categories: clone(defaultCategories),
  heroSlides: clone(defaultHeroSlides),
  lookbookItems: clone(defaultLookbookItems),
  uploadedMedia: [],
  cloudConfig: getInitialCloudConfig(),
  cloudStatus: {
    isSyncing: false,
    isUploading: false,
    lastSanitySyncAt: null,
    lastError: null
  },
  lastSavedAt: null
})

const cloudinaryReady = computed(() => isCloudinaryConfigured(state.cloudConfig))
const sanityReadReady = computed(() => isSanityConfigured(state.cloudConfig))
const sanityWriteReady = computed(() => isSanityWriteConfigured(state.cloudConfig))

function applySnapshot(data) {
  if (!data) return
  if (data.brandInfo && typeof data.brandInfo === 'object') {
    const cleanBrand = { ...data.brandInfo }
    delete cleanBrand._id
    delete cleanBrand._type
    delete cleanBrand._rev
    delete cleanBrand._createdAt
    delete cleanBrand._updatedAt
    Object.assign(state.brandInfo, cleanBrand)
  }
  if (Array.isArray(data.categories) && data.categories.length > 0) {
    state.categories.splice(0, state.categories.length, ...data.categories)
  }
  if (Array.isArray(data.products) && data.products.length > 0) {
    state.products.splice(0, state.products.length, ...data.products)
  }
  if (Array.isArray(data.heroSlides) && data.heroSlides.length > 0) {
    state.heroSlides.splice(0, state.heroSlides.length, ...data.heroSlides)
  }
  if (Array.isArray(data.uploadedMedia)) {
    state.uploadedMedia.splice(0, state.uploadedMedia.length, ...data.uploadedMedia)
  }
}

async function pullFromSanity() {
  if (!isSanityConfigured(state.cloudConfig)) return false
  state.cloudStatus.isSyncing = true
  state.cloudStatus.lastError = null
  try {
    const remote = await fetchStoreFromSanity(state.cloudConfig)
    const hasRemoteData =
      remote &&
      ((Array.isArray(remote.products) && remote.products.length > 0) ||
        (Array.isArray(remote.categories) && remote.categories.length > 0) ||
        remote.brandInfo)
    if (hasRemoteData) {
      applySnapshot(remote)
      state.cloudStatus.lastSanitySyncAt = new Date().toLocaleTimeString()
      persistLocalOnly()
      return true
    }
    return false
  } catch (err) {
    state.cloudStatus.lastError = err.message
    return false
  } finally {
    state.cloudStatus.isSyncing = false
  }
}

export async function pushToSanity() {
  if (!isSanityWriteConfigured(state.cloudConfig)) {
    throw new Error('Please enter your Sanity Project ID, Dataset, and API Write Token in the Cloud Backend tab.')
  }
  state.cloudStatus.isSyncing = true
  state.cloudStatus.lastError = null
  try {
    await syncStoreToSanity(state, state.cloudConfig)
    state.cloudStatus.lastSanitySyncAt = new Date().toLocaleTimeString()
    return true
  } catch (err) {
    state.cloudStatus.lastError = err.message
    throw err
  } finally {
    state.cloudStatus.isSyncing = false
  }
}

function persistLocalOnly() {
  const payload = {
    brandInfo: state.brandInfo,
    products: state.products,
    categories: state.categories,
    heroSlides: state.heroSlides,
    uploadedMedia: state.uploadedMedia,
    updatedAt: new Date().toISOString()
  }
  state.lastSavedAt = new Date().toLocaleTimeString()

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  } catch (e) {
    // ignore quota error
  }

  if (typeof window !== 'undefined') {
    fetch('/api/live-store', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload, null, 2)
    }).catch(() => {})
  }
}

let sanityDebounceTimer = null
export function persistStore({ syncCloud = true } = {}) {
  persistLocalOnly()

  if (syncCloud && isSanityWriteConfigured(state.cloudConfig)) {
    if (sanityDebounceTimer) clearTimeout(sanityDebounceTimer)
    sanityDebounceTimer = setTimeout(() => {
      pushToSanity().catch(() => {})
    }, 1000)
  }
}

function loadInitialStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      applySnapshot(JSON.parse(raw))
    }
  } catch (e) {}

  if (typeof window !== 'undefined') {
    fetch('/api/live-store')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && data.brandInfo && data.products) {
          applySnapshot(data)
        }
      })
      .catch(() => {})
      .finally(async () => {
        if (isSanityConfigured(state.cloudConfig)) {
          const pulled = await pullFromSanity()
          // If the Sanity dataset is brand new/empty, automatically seed the current catalog into Sanity
          if (!pulled && isSanityWriteConfigured(state.cloudConfig)) {
            await pushToSanity().catch(() => {})
          }
        }
      })
  }
}

// Auto-save whenever state mutates
let saveTimeout = null
watch(
  () => [state.brandInfo, state.products, state.categories, state.heroSlides, state.uploadedMedia],
  () => {
    if (saveTimeout) clearTimeout(saveTimeout)
    saveTimeout = setTimeout(() => {
      persistStore({ syncCloud: true })
    }, 450)
  },
  { deep: true }
)

// Save cloud credentials whenever edited
watch(
  () => state.cloudConfig,
  (cfg) => {
    saveCloudConfig(cfg)
  },
  { deep: true }
)

/**
 * Uploads an image file:
 * 1. If Cloudinary is configured -> uploads directly to Cloudinary CDN (with f_auto,q_auto optimization)
 * 2. Otherwise -> uploads to local Vite /api/upload-image (public/images/uploads/)
 * 3. Fallback -> inline Base64 Data URL
 */
export async function uploadImageFile(file) {
  state.cloudStatus.isUploading = true
  state.cloudStatus.lastError = null
  try {
    if (isCloudinaryConfigured(state.cloudConfig)) {
      const result = await uploadToCloudinary(file, state.cloudConfig)
      state.uploadedMedia.unshift({
        label: file.name,
        url: result.url,
        publicId: result.publicId,
        group: 'Cloudinary CDN'
      })
      persistStore({ syncCloud: true })
      return { url: result.url, provider: 'Cloudinary CDN' }
    }

    // Fallback to local server upload
    return await new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = async () => {
        const dataUrl = reader.result
        try {
          const res = await fetch('/api/upload-image', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ filename: file.name, dataUrl })
          })
          if (res.ok) {
            const json = await res.json()
            if (json.url) {
              state.uploadedMedia.unshift({
                label: file.name,
                url: json.url,
                group: 'Local Server'
              })
              persistStore({ syncCloud: true })
              resolve({ url: json.url, provider: 'Local Server' })
              return
            }
          }
        } catch (e) {}

        state.uploadedMedia.unshift({
          label: file.name,
          url: dataUrl,
          group: 'Browser Storage'
        })
        persistStore({ syncCloud: true })
        resolve({ url: dataUrl, provider: 'Browser Storage' })
      }
      reader.onerror = reject
      reader.readAsDataURL(file)
    })
  } finally {
    state.cloudStatus.isUploading = false
  }
}

export async function removeProductById(productId) {
  const idx = state.products.findIndex((p) => p.id === productId)
  if (idx !== -1) {
    state.products.splice(idx, 1)
    persistStore({ syncCloud: false })
    const docId = `maison-prod-${String(productId).replace(/[^a-zA-Z0-9_-]/g, '-')}`
    await deleteDocumentFromSanity(docId, state.cloudConfig).catch(() => {})
  }
}

export async function removeCategoryById(categoryId) {
  const idx = state.categories.findIndex((c) => c.id === categoryId)
  if (idx !== -1) {
    state.categories.splice(idx, 1)
    persistStore({ syncCloud: false })
    const docId = `maison-cat-${String(categoryId).replace(/[^a-zA-Z0-9_-]/g, '-')}`
    await deleteDocumentFromSanity(docId, state.cloudConfig).catch(() => {})
  }
}

export function resetStoreToDefaults() {
  Object.assign(state.brandInfo, clone(defaultBrandInfo))
  state.products.splice(0, state.products.length, ...clone(defaultProducts))
  state.categories.splice(0, state.categories.length, ...clone(defaultCategories))
  state.heroSlides.splice(0, state.heroSlides.length, ...clone(defaultHeroSlides))
  localStorage.removeItem(STORAGE_KEY)
  persistStore({ syncCloud: true })
}

loadInitialStore()

export function useStore() {
  return {
    state,
    brandInfo: state.brandInfo,
    products: state.products,
    categories: state.categories,
    heroSlides: state.heroSlides,
    lookbookItems: state.lookbookItems,
    uploadedMedia: state.uploadedMedia,
    cloudConfig: state.cloudConfig,
    cloudStatus: state.cloudStatus,
    cloudinaryReady,
    sanityReadReady,
    sanityWriteReady,
    currencyRates,
    persistStore,
    pullFromSanity,
    pushToSanity,
    removeProductById,
    removeCategoryById,
    resetStoreToDefaults,
    uploadImageFile
  }
}
