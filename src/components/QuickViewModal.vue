<template>
  <transition name="modal-fade">
    <div v-if="product" class="quickview-backdrop" @click.self="$emit('close')">
      <div class="quickview-dialog" role="dialog" aria-modal="true" :aria-label="product.name">
        <button class="modal-close-btn" @click="$emit('close')" aria-label="Close Quick View">✕</button>

        <div class="quickview-grid">
          <!-- Left: Gallery Viewer -->
          <div class="quickview-gallery">
            <div class="main-preview-frame">
              <img :src="activeImage" :alt="product.name" />
              <span v-if="outOfStock" class="preview-badge sold-out-badge">OUT OF STOCK</span>
              <span v-else-if="product.badge" class="preview-badge">{{ product.badge }}</span>
            </div>

            <div class="thumbnail-strip">
              <button
                v-for="(img, idx) in galleryImages"
                :key="idx"
                class="thumb-item"
                :class="{ active: activeImage === img }"
                @click="activeImage = img"
              >
                <img :src="img" :alt="`${product.name} view ${idx + 1}`" />
              </button>
            </div>
          </div>

          <!-- Right: Couture Product Details & Purchase Actions -->
          <div class="quickview-details">
            <div class="qv-header">
              <span class="qv-sku">{{ product.category }} • SKU: {{ product.sku }}</span>
              <h2 class="qv-title">{{ product.name }}</h2>
              <div class="qv-price-rating">
                <div class="qv-prices">
                  <span v-if="product.isComingSoon" class="qv-price">COMING SOON</span>
                  <template v-else>
                    <span class="qv-price">{{ formatPrice(product.priceNGN) }}</span>
                    <span v-if="product.compareAtNGN" class="qv-compare">{{ formatPrice(product.compareAtNGN) }}</span>
                  </template>
                </div>
                <span v-if="!product.isComingSoon" class="qv-stock-badge" :class="stockBadgeClass">
                  {{ stockBadgeText }}
                </span>
                <span v-else class="qv-stars">★★★★★ ({{ product.reviewsCount }} client reviews)</span>
              </div>
            </div>

            <p class="qv-description">{{ product.description }}</p>

            <!-- Colourway Selection -->
            <div v-if="product.variants && product.variants.length" class="qv-option-group">
              <label class="option-label">
                Colourway: <strong>{{ selectedColor }}</strong>
              </label>
              <div class="qv-swatches">
                <button
                  v-for="v in product.variants"
                  :key="v.name"
                  class="qv-swatch-btn"
                  :class="{ active: selectedColor === v.name }"
                  @click="chooseVariant(v)"
                >
                  <span class="color-circle" :style="{ backgroundColor: v.hex }"></span>
                  <span>{{ v.name }}</span>
                </button>
              </div>
            </div>

            <!-- Size Selection (for Apparel) -->
            <div v-if="product.sizes && product.sizes.length" class="qv-option-group">
              <div class="option-header-row">
                <label class="option-label">Size: <strong>{{ selectedSize }}</strong></label>
                <button class="size-guide-toggle" @click="showSizeGuide = !showSizeGuide">
                  {{ showSizeGuide ? 'Hide Size & Care Guide' : 'Size & Styling Guide' }}
                </button>
              </div>
              <div class="size-pills">
                <button
                  v-for="sz in product.sizes"
                  :key="sz"
                  class="size-pill"
                  :class="{ active: selectedSize === sz }"
                  @click="selectedSize = sz"
                >
                  {{ sz }}
                </button>
              </div>
            </div>

            <!-- Interactive Specifications & Styling Tabs -->
            <div class="qv-specs-box">
              <div class="spec-row">
                <span>Material &amp; Finish</span>
                <strong>{{ product.material }}</strong>
              </div>
              <div class="spec-row">
                <span>Dimensions / Fit</span>
                <strong>{{ product.dimensions }}</strong>
              </div>
              <div class="spec-row">
                <span>Stylist Note</span>
                <em>{{ product.stylingNotes }}</em>
              </div>
            </div>

            <!-- Quantity & Add to Bag -->
            <div v-if="!product.isComingSoon" class="qv-purchase-row">
              <div v-if="!outOfStock" class="qty-stepper">
                <button @click="quantity = Math.max(1, quantity - 1)" aria-label="Decrease quantity">−</button>
                <span>{{ quantity }}</span>
                <button
                  @click="quantity = Math.min(Math.max(1, remainingAddable), quantity + 1)"
                  :disabled="quantity >= remainingAddable"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                class="btn-luxury qv-add-btn"
                :disabled="outOfStock || remainingAddable <= 0"
                @click="handleAddToCart"
              >
                <template v-if="outOfStock">
                  ✕ Out of Stock — Currently Unavailable
                </template>
                <template v-else-if="remainingAddable <= 0">
                  Max Available Stock Already in Bag ({{ inCartQty }})
                </template>
                <template v-else>
                  Add to Shopping Bag — {{ formatPrice(product.priceNGN * quantity) }}
                </template>
              </button>
            </div>

            <!-- Direct WhatsApp Concierge Inquiry / Waitlist Button -->
            <a
              :href="whatsappProductUrl"
              target="_blank"
              rel="noopener"
              :class="product.isComingSoon || outOfStock ? 'btn-luxury qv-whatsapp-btn' : 'btn-luxury-outline qv-whatsapp-btn'"
            >
              {{
                product.isComingSoon
                  ? `Join Waitlist via WhatsApp Concierge (${brandInfo.phone})`
                  : outOfStock
                  ? `Request Restock Alert on WhatsApp (${brandInfo.phone})`
                  : `Ask Stylist on WhatsApp (${brandInfo.phone})`
              }}
            </a>

            <div class="qv-complimentary-note">
              <span>✦ Delivered in our signature Maison de MD ribboned gift bag with Thank You keepsake card.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useStore } from '../data/useStore.js'

const { brandInfo } = useStore()

const props = defineProps({
  product: { type: Object, default: null },
  cartItems: { type: Array, default: () => [] },
  formatPrice: { type: Function, required: true }
})

const emit = defineEmits(['close', 'add-to-cart'])

const activeImage = ref('')
const selectedColor = ref('')
const selectedSize = ref('M')
const quantity = ref(1)
const showSizeGuide = ref(false)

const availableStock = computed(() => {
  if (!props.product || props.product.isComingSoon) return 0
  const qty = Number(props.product.stockQuantity ?? 0)
  return Number.isNaN(qty) ? 0 : Math.max(0, Math.floor(qty))
})

const outOfStock = computed(() => Boolean(props.product && !props.product.isComingSoon && availableStock.value <= 0))

const inCartQty = computed(() => {
  if (!props.product) return 0
  return props.cartItems
    .filter((i) => i.id === props.product.id)
    .reduce((sum, i) => sum + Number(i.quantity || 0), 0)
})

const remainingAddable = computed(() => Math.max(0, availableStock.value - inCartQty.value))

const stockBadgeClass = computed(() => {
  if (outOfStock.value) return 'sold-out'
  if (availableStock.value <= 5) return 'low'
  return 'ok'
})

const stockBadgeText = computed(() => {
  if (outOfStock.value) return '✕ Out of Stock'
  if (availableStock.value <= 5) return `⚡ Only ${availableStock.value} left in stock`
  return `✓ ${availableStock.value} available in stock`
})

const galleryImages = computed(() => {
  if (!props.product) return []
  const list = [props.product.image, ...(props.product.gallery || [])]
  return [...new Set(list)]
})

watch(
  () => props.product,
  (prod) => {
    if (prod) {
      activeImage.value = prod.image
      selectedColor.value = prod.colorName
      selectedSize.value = prod.sizes ? prod.sizes[1] || 'M' : 'One Size'
      quantity.value = 1
    }
  },
  { immediate: true }
)

const chooseVariant = (v) => {
  selectedColor.value = v.name
  if (v.image) {
    activeImage.value = v.image
  }
}

const handleAddToCart = () => {
  emit('add-to-cart', {
    product: props.product,
    color: selectedColor.value,
    size: selectedSize.value,
    quantity: quantity.value
  })
  emit('close')
}

const whatsappProductUrl = computed(() => {
  if (!props.product) return '#'
  if (props.product.isComingSoon) {
    const msg = `Hello Maison de MD! ✨ Please add me to the priority waitlist for:\n• Item: ${props.product.name}\n• Preferred Size: ${selectedSize.value}\n\nStyle Beyond Seasons.`
    return `https://wa.me/${brandInfo.whatsappNumber}?text=${encodeURIComponent(msg)}`
  }
  const msg = `Hello Maison de MD! ✨ I would like to order:\n• Item: ${props.product.name}\n• Colourway: ${selectedColor.value}\n• Quantity: ${quantity.value}\n• Price: ₦${(props.product.priceNGN * quantity.value).toLocaleString()}\n\nStyle Beyond Seasons.`
  return `https://wa.me/${brandInfo.whatsappNumber}?text=${encodeURIComponent(msg)}`
})
</script>

<style scoped>
.quickview-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(20, 8, 13, 0.68);
  backdrop-filter: blur(6px);
  z-index: 300;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
}

.quickview-dialog {
  position: relative;
  width: 100%;
  max-width: 1060px;
  max-height: 90vh;
  background: var(--md-white);
  overflow-y: auto;
  box-shadow: var(--shadow-elevated);
  border: 1px solid var(--md-border);
}

.modal-close-btn {
  position: absolute;
  top: 1.15rem;
  right: 1.15rem;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: var(--md-ivory);
  color: var(--md-burgundy);
  font-size: 1rem;
  z-index: 10;
  transition: all 0.25s ease;
}

.modal-close-btn:hover {
  background: var(--md-burgundy);
  color: var(--md-white);
}

.quickview-grid {
  display: grid;
  grid-template-columns: 1fr 1.1fr;
}

.quickview-gallery {
  padding: 2rem;
  background: var(--md-ivory);
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.main-preview-frame {
  position: relative;
  aspect-ratio: 3 / 4;
  overflow: hidden;
  background: var(--md-white);
}

.main-preview-frame img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.preview-badge {
  position: absolute;
  top: 1rem;
  left: 1rem;
  background: var(--md-burgundy);
  color: var(--md-white);
  font-size: 0.64rem;
  letter-spacing: 0.2em;
  padding: 0.3rem 0.75rem;
  text-transform: uppercase;
}

.preview-badge.sold-out-badge {
  background: #1f1b1d;
}

.qv-stock-badge {
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 0.25rem 0.65rem;
  border-radius: 3px;
}

.qv-stock-badge.ok {
  background: #f0fdf4;
  color: #166534;
  border: 1px solid #bbf7d0;
}

.qv-stock-badge.low {
  background: #fffbeb;
  color: #b45309;
  border: 1px solid #fde68a;
}

.qv-stock-badge.sold-out {
  background: #fef2f2;
  color: #b91c1c;
  border: 1px solid #fecaca;
}

.qv-add-btn:disabled {
  background: #7d7377;
  border-color: #7d7377;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.thumbnail-strip {
  display: flex;
  gap: 0.65rem;
  overflow-x: auto;
}

.thumb-item {
  width: 68px;
  height: 82px;
  overflow: hidden;
  border: 2px solid transparent;
  opacity: 0.65;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.thumb-item.active,
.thumb-item:hover {
  border-color: var(--md-burgundy);
  opacity: 1;
}

.thumb-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.quickview-details {
  padding: 2.5rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.qv-sku {
  font-size: 0.68rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--md-text-muted);
}

.qv-title {
  font-family: var(--font-serif);
  font-size: 2rem;
  font-weight: 500;
  line-height: 1.15;
  color: var(--md-charcoal);
  margin: 0.35rem 0 0.6rem;
}

.qv-price-rating {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.75rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--md-border);
}

.qv-prices {
  display: flex;
  align-items: baseline;
  gap: 0.65rem;
}

.qv-price {
  font-size: 1.3rem;
  font-weight: 600;
  color: var(--md-burgundy);
}

.qv-compare {
  font-size: 0.95rem;
  color: var(--md-text-muted);
  text-decoration: line-through;
}

.qv-stars {
  font-size: 0.78rem;
  color: var(--md-burgundy);
}

.qv-description {
  font-size: 0.94rem;
  color: var(--md-text-muted);
  line-height: 1.7;
}

.qv-option-group {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.option-label {
  font-size: 0.75rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--md-text-muted);
}

.option-label strong {
  color: var(--md-charcoal);
}

.qv-swatches {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.qv-swatch-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.4rem 0.75rem;
  border: 1px solid var(--md-border);
  font-size: 0.76rem;
  transition: all 0.2s ease;
}

.qv-swatch-btn.active {
  border-color: var(--md-burgundy);
  background: var(--md-blush-light);
  color: var(--md-burgundy);
  font-weight: 500;
}

.color-circle {
  width: 13px;
  height: 13px;
  border-radius: 50%;
  border: 1px solid rgba(0, 0, 0, 0.2);
}

.option-header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.size-guide-toggle {
  font-size: 0.72rem;
  color: var(--md-burgundy);
  text-decoration: underline;
}

.size-pills {
  display: flex;
  gap: 0.5rem;
}

.size-pill {
  min-width: 44px;
  height: 38px;
  border: 1px solid var(--md-border);
  font-size: 0.78rem;
  font-weight: 500;
}

.size-pill.active {
  background: var(--md-burgundy);
  color: var(--md-white);
  border-color: var(--md-burgundy);
}

.qv-specs-box {
  background: var(--md-blush-light);
  padding: 1rem 1.15rem;
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  font-size: 0.82rem;
  border-left: 3px solid var(--md-burgundy);
}

.spec-row {
  display: flex;
  flex-direction: column;
}

.spec-row span {
  font-size: 0.66rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--md-text-muted);
}

.qv-purchase-row {
  display: flex;
  gap: 0.85rem;
  margin-top: 0.25rem;
}

.qty-stepper {
  display: inline-flex;
  align-items: center;
  border: 1px solid var(--md-border);
}

.qty-stepper button {
  width: 40px;
  height: 100%;
  font-size: 1.1rem;
}

.qty-stepper span {
  width: 36px;
  text-align: center;
  font-weight: 500;
}

.qv-add-btn {
  flex: 1;
}

.qv-whatsapp-btn {
  width: 100%;
  text-align: center;
}

.qv-complimentary-note {
  font-size: 0.76rem;
  color: var(--md-burgundy);
  text-align: center;
  padding-top: 0.25rem;
}

.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.25s ease;
}
.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

@media (max-width: 820px) {
  .quickview-grid {
    grid-template-columns: 1fr;
  }
  .quickview-details {
    padding: 1.5rem;
  }
}
</style>
