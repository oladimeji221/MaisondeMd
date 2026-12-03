<template>
  <div class="maison-app">
    <!-- Sticky Innove Couture Header & Mega Menu -->
    <NavbarHeader
      :cart-count="cartCount"
      :wishlist-count="wishlist.length"
      v-model:currency="currency"
      @open-cart="cartOpen = true"
      @open-wishlist="wishlistOpen = true"
      @open-search="searchOpen = true"
      @open-admin="adminOpen = true"
      @select-category="handleSelectCategory"
    />

    <!-- Main Content -->
    <main>
      <!-- 1. Full-Viewport Editorial Hero Carousel -->
      <HeroCarousel @explore-category="handleSelectCategory" />

      <!-- 2. Innove Couture 4-Column Curated Category Showcase -->
      <section class="categories-showcase" id="categories">
        <div class="container">
          <div class="section-head-row">
            <div>
              <span class="eyebrow">CURATED DEPARTMENTS</span>
              <h2 class="section-title">Collections <em>Beyond Seasons</em></h2>
            </div>
            <p class="section-lead">
              From fashion essentials and accessories to statement pieces and lifestyle products, Maison de MD is committed to making style accessible, versatile and timeless.
            </p>
          </div>

          <div class="categories-grid">
            <article
              v-for="cat in categories"
              :key="cat.id"
              class="category-editorial-card"
              @click="handleSelectCategory(cat.slug)"
            >
              <div class="cat-media">
                <img :src="cat.image" :alt="cat.title" class="cat-img-primary" loading="lazy" />
                <img :src="cat.hoverImage" :alt="cat.title" class="cat-img-hover" loading="lazy" />
                <span class="cat-pill">{{ cat.tag }}</span>
                <div class="cat-overlay">
                  <span class="cat-subtitle">{{ cat.subtitle }}</span>
                  <h3>{{ cat.title }}</h3>
                  <span class="cat-explore-link">Explore Edit →</span>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      <!-- 3. Main Boutique Catalog Section (Filterable + Sortable + Quick View + Swatches) -->
      <section class="boutique-catalog-section" id="boutique">
        <div class="container">
          <div class="boutique-top-header">
            <div>
              <span class="eyebrow">THE MAISON DE MD BOUTIQUE</span>
              <h2 class="section-title">Thoughtfully Curated <em>Pieces</em></h2>
            </div>

            <!-- Filter Tabs & Sort Controls -->
            <div class="boutique-controls">
              <div class="category-filter-pills" role="tablist">
                <button
                  v-for="tab in categoryTabs"
                  :key="tab.value"
                  class="filter-pill-btn"
                  :class="{ active: activeCategory === tab.value }"
                  @click="activeCategory = tab.value"
                >
                  {{ tab.label }}
                  <span class="pill-count">{{ tab.count }}</span>
                </button>
              </div>

              <div class="sort-control-wrap">
                <label for="sort-select">Sort by:</label>
                <select id="sort-select" v-model="sortBy" class="sort-select">
                  <option value="featured">Featured Curation</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="newest">Newest Arrivals</option>
                </select>
              </div>
            </div>
          </div>

          <!-- Product Grid -->
          <div class="products-couture-grid">
            <ProductCard
              v-for="product in displayedProducts"
              :key="product.id"
              :product="product"
              :is-wishlisted="isWishlisted(product.id)"
              :format-price="formatPrice"
              @add-to-cart="addToCart"
              @quick-view="openQuickView"
              @toggle-wishlist="toggleWishlist"
            />
          </div>

          <!-- Note about upcoming single hair band & beanie studio shots -->
          <div class="atelier-archive-banner">
            <div class="archive-banner-left">
              <span class="eyebrow">PERSONAL STYLING &amp; BESPOKE ORDERS</span>
              <h3>Looking for a Specific Single Shade or Custom Gift Bundle?</h3>
              <p>
                All single colourways of our <strong>3D Embroidered Ribbed Hair Bands</strong> (Crimson Rouge, Blush Pink, Charcoal Noir, Cobalt Blue, Sky Azure, Olive Sage, Mustard Gold, Espresso Brown) and <strong>Jacquard Knit Beanies</strong> (Blush Swirl, Midnight Noir Star, Charcoal Wave, Leopard Luxe) are available individually or as custom sets.
              </p>
            </div>
            <div class="archive-banner-right">
              <a
                :href="`https://wa.me/${brandInfo.whatsappNumber}?text=${encodeURIComponent('Hello Maison de MD! ✨ I would like to place an order or request a specific colourway.')}`"
                target="_blank"
                rel="noopener"
                class="btn-luxury"
              >
                Message Concierge ({{ brandInfo.phone }})
              </a>
            </div>
          </div>
        </div>
      </section>

      <!-- 4. Interactive "Shop The Look" Hotspot Section -->
      <ShopTheLook
        :format-price="formatPrice"
        @add-to-cart="addToCart"
        @quick-view="openQuickView"
      />

      <!-- 5. Editorial Campaign Lookbook Section -->
      <LookbookGallery @quick-view="openQuickView" />

      <!-- 6. Complete Brand Story, Identity, Mission, Vision & Luxury Unboxing -->
      <BrandStorySection />
    </main>

    <!-- 7. Luxury Multi-Column Footer & Social Strip -->
    <SiteFooter
      @select-category="handleSelectCategory"
      @open-admin="adminOpen = true"
    />

    <!-- 8. Atelier Store & Brand Admin Dashboard (Private URL /#admin only) -->
    <AdminDashboard
      :is-open="adminOpen"
      @close="closeAdminRoute"
      @notify="showToast"
    />

    <!-- Quick View Modal -->
    <QuickViewModal
      :product="quickViewProduct"
      :cart-items="cart"
      :format-price="formatPrice"
      @close="quickViewProduct = null"
      @add-to-cart="addToCart"
    />

    <!-- Shopping Bag, Wishlist & Search Drawers -->
    <CartDrawer
      :cart-open="cartOpen"
      :wishlist-open="wishlistOpen"
      :search-open="searchOpen"
      :cart-items="cart"
      :wishlist-items="wishlist"
      :format-price="formatPrice"
      @close-cart="cartOpen = false"
      @close-wishlist="wishlistOpen = false"
      @close-search="searchOpen = false"
      @update-qty="updateCartQuantity"
      @remove-item="removeFromCart"
      @clear-cart="cart = []"
      @toggle-wishlist="toggleWishlist"
      @move-to-cart="moveWishlistToCart"
      @quick-view="openQuickView"
      @notify="showToast"
    />

    <!-- Floating Toast Notification -->
    <transition name="toast-slide">
      <div v-if="toastMessage" class="luxury-toast">
        <span class="toast-sparkle">✦</span>
        <span>{{ toastMessage }}</span>
        <button class="toast-bag-link" @click="cartOpen = true; toastMessage = ''">View Bag</button>
      </div>
    </transition>

    <!-- Floating WhatsApp Concierge Pill -->
    <a
      :href="`https://wa.me/${brandInfo.whatsappNumber}`"
      target="_blank"
      rel="noopener"
      class="floating-whatsapp-pill"
      aria-label="Chat with Maison de MD on WhatsApp"
    >
      <span class="wa-dot"></span>
      <span>Concierge {{ brandInfo.phone }}</span>
    </a>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import NavbarHeader from './components/NavbarHeader.vue'
import HeroCarousel from './components/HeroCarousel.vue'
import ProductCard from './components/ProductCard.vue'
import QuickViewModal from './components/QuickViewModal.vue'
import CartDrawer from './components/CartDrawer.vue'
import ShopTheLook from './components/ShopTheLook.vue'
import LookbookGallery from './components/LookbookGallery.vue'
import BrandStorySection from './components/BrandStorySection.vue'
import SiteFooter from './components/SiteFooter.vue'
import AdminDashboard from './components/AdminDashboard.vue'
import { useStore } from './data/useStore.js'
import { updatePageSeo } from './services/seoManager.js'

const { brandInfo, categories, products, currencyRates, getAvailableStock } = useStore()

const activeCategory = ref('all')
const sortBy = ref('featured')
const currency = ref('NGN')

const cart = ref([])
const wishlist = ref([])

const cartOpen = ref(false)
const wishlistOpen = ref(false)
const searchOpen = ref(false)
const adminOpen = ref(false)
const quickViewProduct = ref(null)
const toastMessage = ref('')

let toastTimer = null

const showToast = (msg) => {
  toastMessage.value = msg
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toastMessage.value = ''
  }, 3800)
}

const formatPrice = (amountNGN) => {
  const curr = currencyRates[currency.value] || currencyRates.NGN
  const converted = amountNGN * curr.rate
  if (currency.value === 'NGN') {
    return `${curr.symbol}${Math.round(converted).toLocaleString()}`
  }
  return `${curr.symbol}${converted.toFixed(2)}`
}

const categoryTabs = computed(() => [
  { label: 'All Pieces', value: 'all', count: products.length },
  ...categories.map((cat) => ({
    label: cat.title,
    value: cat.slug,
    count: products.filter((p) => p.category === cat.slug).length
  }))
])

const displayedProducts = computed(() => {
  let list =
    activeCategory.value === 'all'
      ? [...products]
      : products.filter((p) => p.category === activeCategory.value)

  if (sortBy.value === 'price-asc') {
    list.sort((a, b) => a.priceNGN - b.priceNGN)
  } else if (sortBy.value === 'price-desc') {
    list.sort((a, b) => b.priceNGN - a.priceNGN)
  } else if (sortBy.value === 'newest') {
    list.sort((a, b) => Number(b.isNew) - Number(a.isNew))
  }
  return list
})

const cartCount = computed(() =>
  cart.value.reduce((sum, item) => sum + item.quantity, 0)
)

const handleSelectCategory = (cat) => {
  activeCategory.value = cat
  const el = document.getElementById('boutique')
  if (el) {
    el.scrollIntoView({ behavior: 'smooth' })
  }
}

const openQuickView = (product) => {
  quickViewProduct.value = product
}

const getCartQtyForProduct = (productId) =>
  cart.value
    .filter((i) => i.id === productId)
    .reduce((sum, i) => sum + Number(i.quantity || 0), 0)

const addToCart = ({ product, color, size = 'One Size', quantity = 1 }) => {
  if (product.isComingSoon) {
    showToast(`"${product.shortName || product.name}" is Coming Soon.`)
    return
  }

  const available = getAvailableStock(product)
  if (available <= 0) {
    showToast(`Sorry, "${product.shortName || product.name}" is currently Out of Stock.`)
    return
  }

  const alreadyInCart = getCartQtyForProduct(product.id)
  const remaining = available - alreadyInCart
  if (remaining <= 0) {
    showToast(`You already have all ${available} available unit(s) of "${product.shortName || product.name}" in your bag.`)
    return
  }

  const qtyToAdd = Math.min(quantity, remaining)
  const chosenColor = color || product.colorName
  const key = `${product.id}__${chosenColor}__${size}`
  const existing = cart.value.find((item) => item.key === key)

  // Find variant image if matched
  const matchedVariant = product.variants?.find((v) => v.name === chosenColor)
  const itemImage = matchedVariant?.image || product.image

  if (existing) {
    existing.quantity += qtyToAdd
  } else {
    cart.value.push({
      key,
      id: product.id,
      name: product.shortName || product.name,
      color: chosenColor,
      size,
      priceNGN: product.priceNGN,
      image: itemImage,
      quantity: qtyToAdd
    })
  }

  if (qtyToAdd < quantity) {
    showToast(`Added ${qtyToAdd} (maximum available stock: ${available}) to your bag`)
  } else {
    showToast(`Added "${product.shortName || product.name}" (${chosenColor}) to your bag`)
  }
}

const updateCartQuantity = ({ key, delta }) => {
  const idx = cart.value.findIndex((i) => i.key === key)
  if (idx === -1) return

  const item = cart.value[idx]
  if (delta > 0) {
    const available = getAvailableStock(item.id)
    const totalInCart = getCartQtyForProduct(item.id)
    if (totalInCart + delta > available) {
      showToast(`Only ${available} unit${available === 1 ? '' : 's'} left in stock for "${item.name}".`)
      return
    }
  }

  const newQty = item.quantity + delta
  if (newQty <= 0) {
    cart.value.splice(idx, 1)
  } else {
    item.quantity = newQty
  }
}

const removeFromCart = (key) => {
  cart.value = cart.value.filter((i) => i.key !== key)
}

const isWishlisted = (id) => wishlist.value.some((p) => p.id === id)

const toggleWishlist = (product) => {
  const exists = isWishlisted(product.id)
  if (exists) {
    wishlist.value = wishlist.value.filter((p) => p.id !== product.id)
    showToast(`Removed "${product.shortName}" from saved pieces`)
  } else {
    wishlist.value.push(product)
    showToast(`Saved "${product.shortName}" to your wishlist ♥`)
  }
}

const moveWishlistToCart = (product) => {
  addToCart({ product, color: product.colorName, quantity: 1 })
  wishlist.value = wishlist.value.filter((p) => p.id !== product.id)
  wishlistOpen.value = false
  cartOpen.value = true
}

const checkAdminRoute = () => {
  const isHashAdmin = window.location.hash === '#admin' || window.location.hash === '#/admin'
  const isPathAdmin = window.location.pathname.replace(/\/+$/, '') === '/admin'
  adminOpen.value = isHashAdmin || isPathAdmin
}

const closeAdminRoute = () => {
  adminOpen.value = false
  if (window.location.hash === '#admin' || window.location.hash === '#/admin') {
    history.pushState('', document.title, window.location.pathname + window.location.search)
  } else if (window.location.pathname.replace(/\/+$/, '') === '/admin') {
    history.pushState('', document.title, '/')
  }
}

onMounted(() => {
  updatePageSeo({
    brandInfo,
    products,
    activeCategory: activeCategory.value,
    activeProduct: quickViewProduct.value
  })
  checkAdminRoute()
  window.addEventListener('hashchange', checkAdminRoute)
  window.addEventListener('popstate', checkAdminRoute)
  try {
    const savedCart = localStorage.getItem('maison_de_md_cart_v2')
    const savedWish = localStorage.getItem('maison_de_md_wishlist_v2')
    if (savedCart) cart.value = JSON.parse(savedCart)
    if (savedWish) wishlist.value = JSON.parse(savedWish)
  } catch (e) {
    // ignore storage errors
  }
})

watch(
  () => [activeCategory.value, quickViewProduct.value, products.length, brandInfo.displayName, brandInfo.tagline],
  () => {
    updatePageSeo({
      brandInfo,
      products,
      activeCategory: activeCategory.value,
      activeProduct: quickViewProduct.value
    })
  },
  { deep: true }
)

watch(
  cart,
  (val) => {
    try {
      localStorage.setItem('maison_de_md_cart_v2', JSON.stringify(val))
    } catch (e) {}
  },
  { deep: true }
)

watch(
  wishlist,
  (val) => {
    try {
      localStorage.setItem('maison_de_md_wishlist_v2', JSON.stringify(val))
    } catch (e) {}
  },
  { deep: true }
)
</script>

<style scoped>
/* Categories Section */
.categories-showcase {
  padding: 6rem 0 4rem;
  background-color: var(--md-white);
}

.section-head-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 1.5rem;
  margin-bottom: 3rem;
}

.section-lead {
  max-width: 480px;
  font-size: 0.95rem;
  color: var(--md-text-muted);
}

.categories-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.5rem;
}

.category-editorial-card {
  cursor: pointer;
}

.cat-media {
  position: relative;
  aspect-ratio: 3 / 4.2;
  overflow: hidden;
  background: var(--md-charcoal);
}

.cat-img-primary,
.cat-img-hover {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.85s var(--ease-luxury), opacity 0.45s ease;
}

.cat-img-hover {
  position: absolute;
  inset: 0;
  opacity: 0;
}

.category-editorial-card:hover .cat-img-primary {
  transform: scale(1.06);
}

.category-editorial-card:hover .cat-img-hover {
  opacity: 1;
  transform: scale(1.06);
}

.cat-pill {
  position: absolute;
  top: 1rem;
  left: 1rem;
  background: rgba(255, 255, 255, 0.92);
  color: var(--md-burgundy);
  font-size: 0.58rem;
  font-weight: 600;
  letter-spacing: 0.2em;
  padding: 0.3rem 0.65rem;
  z-index: 2;
}

.cat-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(30, 5, 13, 0.88) 0%, rgba(30, 5, 13, 0.15) 58%, transparent 100%);
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 1.65rem;
  color: var(--md-white);
  z-index: 2;
}

.cat-subtitle {
  font-size: 0.65rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--md-blush);
  margin-bottom: 0.25rem;
}

.cat-overlay h3 {
  font-family: var(--font-serif);
  font-size: 1.6rem;
  font-weight: 400;
  line-height: 1.15;
  margin-bottom: 0.65rem;
}

.cat-explore-link {
  font-size: 0.72rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--md-blush);
  padding-top: 0.5rem;
  border-top: 1px solid rgba(255, 255, 255, 0.22);
}

/* Boutique Catalog Section */
.boutique-catalog-section {
  padding: 4rem 0 6.5rem;
  background-color: var(--md-white);
}

.boutique-top-header {
  display: flex;
  flex-direction: column;
  gap: 2rem;
  margin-bottom: 3rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid var(--md-border);
}

.boutique-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1.25rem;
}

.category-filter-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}

.filter-pill-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.65rem 1.25rem;
  font-size: 0.74rem;
  font-weight: 500;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  border: 1px solid var(--md-border);
  background: var(--md-white);
  color: var(--md-text);
  transition: all 0.28s ease;
}

.filter-pill-btn:hover,
.filter-pill-btn.active {
  background: var(--md-burgundy);
  color: var(--md-white);
  border-color: var(--md-burgundy);
}

.pill-count {
  font-size: 0.64rem;
  opacity: 0.75;
}

.sort-control-wrap {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-size: 0.76rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--md-text-muted);
}

.sort-select {
  padding: 0.55rem 0.9rem;
  border: 1px solid var(--md-border);
  background: var(--md-ivory);
  font-size: 0.76rem;
  font-weight: 500;
  color: var(--md-charcoal);
  outline: none;
}

.products-couture-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 2.25rem 1.65rem;
}

/* Atelier Bespoke Banner */
.atelier-archive-banner {
  margin-top: 4.5rem;
  background: linear-gradient(120deg, var(--md-blush-light) 0%, #f7e1e9 100%);
  border: 1px solid var(--md-border);
  padding: 2.5rem 3rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2rem;
  flex-wrap: wrap;
}

.archive-banner-left {
  max-width: 720px;
}

.archive-banner-left h3 {
  font-family: var(--font-serif);
  font-size: 1.85rem;
  font-weight: 500;
  color: var(--md-charcoal);
  margin: 0.35rem 0 0.55rem;
}

.archive-banner-left p {
  font-size: 0.92rem;
  color: var(--md-text-muted);
}

/* Toast Notification */
.luxury-toast {
  position: fixed;
  bottom: 2rem;
  left: 50%;
  transform: translateX(-50%);
  background: var(--md-burgundy-dark);
  color: var(--md-white);
  padding: 0.9rem 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.85rem;
  box-shadow: var(--shadow-elevated);
  z-index: 400;
  font-size: 0.84rem;
  border: 1px solid rgba(243, 209, 220, 0.3);
}

.toast-sparkle {
  color: var(--md-blush);
}

.toast-bag-link {
  color: var(--md-blush);
  font-size: 0.72rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  text-decoration: underline;
  margin-left: 0.5rem;
}

/* Floating WhatsApp Concierge Pill */
.floating-whatsapp-pill {
  position: fixed;
  bottom: 1.75rem;
  right: 1.75rem;
  background: var(--md-burgundy);
  color: var(--md-white);
  padding: 0.75rem 1.25rem;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  box-shadow: 0 10px 30px rgba(92, 15, 36, 0.35);
  border: 1px solid rgba(255, 255, 255, 0.2);
  z-index: 150;
  transition: transform 0.3s ease, background 0.3s ease;
}

.floating-whatsapp-pill:hover {
  transform: translateY(-3px);
  background: var(--md-burgundy-dark);
}

.wa-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #4ade80;
}

.toast-slide-enter-active,
.toast-slide-leave-active {
  transition: all 0.3s ease;
}
.toast-slide-enter-from,
.toast-slide-leave-to {
  opacity: 0;
  transform: translate(-50%, 16px);
}

@media (max-width: 1120px) {
  .categories-grid,
  .products-couture-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 600px) {
  .categories-grid,
  .products-couture-grid {
    grid-template-columns: 1fr;
  }
  .atelier-archive-banner {
    padding: 1.75rem;
  }
}
</style>
