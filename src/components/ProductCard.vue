<template>
  <article class="couture-product-card">
    <!-- Image Media Box with Secondary Hover Swap -->
    <div class="product-media-box" @click="$emit('quick-view', product)">
      <img
        :src="activeVariantImage || product.image"
        :alt="product.name"
        class="product-img primary-img"
        loading="lazy"
      />
      <img
        v-if="product.hoverImage"
        :src="product.hoverImage"
        :alt="`${product.name} editorial look`"
        class="product-img hover-img"
        loading="lazy"
      />

      <!-- Top Left Badges -->
      <div class="card-badges">
        <span v-if="outOfStock" class="badge-tag out-of-stock">OUT OF STOCK</span>
        <span v-else-if="product.badge" class="badge-tag signature">{{ product.badge }}</span>
        <span v-if="product.compareAtNGN && !outOfStock" class="badge-tag sale">PRIVILEGE</span>
      </div>

      <!-- Top Right Floating Utility Actions -->
      <div class="card-floating-actions" @click.stop>
        <button
          class="action-circle-btn"
          :class="{ active: isWishlisted }"
          @click="$emit('toggle-wishlist', product)"
          :aria-label="isWishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'"
          title="Save to Wishlist"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" :fill="isWishlisted ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="1.6">
            <path d="M12 20.5C12 20.5 3.5 15 3.5 8.6C3.5 5.8 5.7 3.5 8.5 3.5C10.2 3.5 11.4 4.3 12 5.4C12.6 4.3 13.8 3.5 15.5 3.5C18.3 3.5 20.5 5.8 20.5 8.6C20.5 15 12 20.5 12 20.5Z" stroke-linejoin="round"/>
          </svg>
        </button>

        <button
          class="action-circle-btn"
          @click="$emit('quick-view', product)"
          aria-label="Quick View"
          title="Quick View & Styling Notes"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
            <path d="M2 12C2 12 5.5 5 12 5C18.5 5 22 12 22 12C22 12 18.5 19 12 19C5.5 19 2 12 2 12Z" stroke-linejoin="round"/>
            <circle cx="12" cy="12" r="3"></circle>
          </svg>
        </button>
      </div>

      <!-- Innove Couture Slide-Up Quick Add Bar -->
      <div class="quick-add-drawer" @click.stop>
        <button
          v-if="product.isComingSoon"
          class="quick-add-btn coming-soon-btn"
          @click="$emit('quick-view', product)"
        >
          <span>✦ Coming Soon — Join Waitlist</span>
        </button>
        <button
          v-else-if="outOfStock"
          class="quick-add-btn sold-out-btn"
          disabled
        >
          <span>✕ Sold Out — Out of Stock</span>
        </button>
        <button
          v-else
          class="quick-add-btn"
          @click="$emit('add-to-cart', { product, color: selectedColorName })"
        >
          <span>+ Add to Shopping Bag</span>
        </button>
      </div>
    </div>

    <!-- Product Details Footer -->
    <div class="product-card-info">
      <div class="product-meta-top">
        <span class="product-category-label">{{ product.category }}</span>
        <span class="product-rating" title="5.0 Client Rating">★ {{ product.rating.toFixed(1) }}</span>
      </div>

      <h3 class="product-title" @click="$emit('quick-view', product)">
        {{ product.name }}
      </h3>

      <div class="product-price-row">
        <span v-if="product.isComingSoon" class="price-coming-soon">COMING SOON</span>
        <template v-else>
          <span class="price-current" :class="{ 'muted-price': outOfStock }">{{ formatPrice(product.priceNGN) }}</span>
          <span v-if="product.compareAtNGN" class="price-compare">{{ formatPrice(product.compareAtNGN) }}</span>
          <span v-if="outOfStock" class="stock-pill sold-out">Out of Stock</span>
          <span v-else-if="availableStock <= 5" class="stock-pill low">Only {{ availableStock }} left</span>
          <span v-else class="stock-pill ok">{{ availableStock }} in stock</span>
        </template>
      </div>

      <!-- Interactive Colourway Swatches -->
      <div v-if="product.variants && product.variants.length > 0" class="product-swatches">
        <button
          v-for="variant in product.variants"
          :key="variant.name"
          class="swatch-dot"
          :class="{ active: selectedColorName === variant.name }"
          :style="{ backgroundColor: variant.hex }"
          :title="variant.name"
          @click="selectVariant(variant)"
          :aria-label="`Select colour ${variant.name}`"
        ></button>
        <span class="swatch-label">{{ selectedColorName }}</span>
      </div>
    </div>
  </article>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  product: { type: Object, required: true },
  isWishlisted: { type: Boolean, default: false },
  formatPrice: { type: Function, required: true }
})

defineEmits(['add-to-cart', 'quick-view', 'toggle-wishlist'])

const selectedColorName = ref(props.product.colorName)
const activeVariantImage = ref(null)

const availableStock = computed(() => {
  if (props.product.isComingSoon) return 0
  const qty = Number(props.product.stockQuantity ?? 0)
  return Number.isNaN(qty) ? 0 : Math.max(0, Math.floor(qty))
})

const outOfStock = computed(() => !props.product.isComingSoon && availableStock.value <= 0)

watch(
  () => props.product,
  (newProd) => {
    selectedColorName.value = newProd.colorName
    activeVariantImage.value = null
  }
)

const selectVariant = (variant) => {
  selectedColorName.value = variant.name
  if (variant.image) {
    activeVariantImage.value = variant.image
  }
}
</script>

<style scoped>
.couture-product-card {
  display: flex;
  flex-direction: column;
  group: card;
}

.product-media-box {
  position: relative;
  aspect-ratio: 3 / 4;
  background-color: var(--md-ivory);
  overflow: hidden;
  cursor: pointer;
  margin-bottom: 1rem;
  border: 1px solid rgba(234, 220, 224, 0.7);
}

.product-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  transition: transform 0.8s var(--ease-luxury), opacity 0.45s ease;
}

.hover-img {
  position: absolute;
  inset: 0;
  opacity: 0;
}

.couture-product-card:hover .primary-img {
  transform: scale(1.04);
}

.couture-product-card:hover .hover-img {
  opacity: 1;
  transform: scale(1.04);
}

.card-badges {
  position: absolute;
  top: 0.85rem;
  left: 0.85rem;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  z-index: 2;
}

.badge-tag {
  font-size: 0.6rem;
  font-weight: 500;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  padding: 0.28rem 0.65rem;
  display: inline-block;
}

.badge-tag.signature {
  background-color: var(--md-burgundy);
  color: var(--md-white);
}

.badge-tag.sale {
  background-color: var(--md-blush);
  color: var(--md-burgundy-dark);
}

.badge-tag.out-of-stock {
  background-color: #1f1b1d;
  color: #ffffff;
}

.card-floating-actions {
  position: absolute;
  top: 0.85rem;
  right: 0.85rem;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  z-index: 3;
}

.action-circle-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(6px);
  color: var(--md-charcoal);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.08);
  transition: all 0.25s ease;
}

.action-circle-btn:hover,
.action-circle-btn.active {
  background: var(--md-burgundy);
  color: var(--md-white);
  transform: scale(1.06);
}

.quick-add-drawer {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 0.75rem;
  transform: translateY(102%);
  transition: transform 0.38s var(--ease-luxury);
  z-index: 3;
}

.couture-product-card:hover .quick-add-drawer {
  transform: translateY(0);
}

.quick-add-btn {
  width: 100%;
  background: rgba(92, 15, 36, 0.95);
  backdrop-filter: blur(8px);
  color: var(--md-white);
  padding: 0.82rem 1rem;
  font-size: 0.7rem;
  font-weight: 500;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  transition: background 0.25s ease;
}

.quick-add-btn:hover {
  background: var(--md-burgundy-dark);
}

/* Info Section */
.product-card-info {
  display: flex;
  flex-direction: column;
  gap: 0.32rem;
}

.product-meta-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.68rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--md-text-muted);
}

.product-rating {
  color: var(--md-burgundy);
  font-weight: 500;
  letter-spacing: 0.05em;
}

.product-title {
  font-family: var(--font-serif);
  font-size: 1.22rem;
  font-weight: 500;
  line-height: 1.28;
  color: var(--md-charcoal);
  cursor: pointer;
  transition: color 0.2s ease;
}

.product-title:hover {
  color: var(--md-burgundy);
}

.product-price-row {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  margin-top: 0.1rem;
}

.price-current {
  font-size: 0.92rem;
  font-weight: 500;
  color: var(--md-burgundy);
}

.price-coming-soon {
  font-size: 0.74rem;
  font-weight: 600;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--md-burgundy);
  background: var(--md-blush-light);
  border: 1px solid var(--md-border);
  padding: 0.2rem 0.6rem;
}

.coming-soon-btn {
  background: rgba(28, 22, 24, 0.92);
}

.sold-out-btn {
  background: rgba(92, 82, 86, 0.92);
  cursor: not-allowed;
}

.muted-price {
  opacity: 0.55;
  text-decoration: line-through;
}

.stock-pill {
  margin-left: auto;
  font-size: 0.64rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 0.16rem 0.48rem;
  border-radius: 2px;
}

.stock-pill.ok {
  background: #f0fdf4;
  color: #166534;
  border: 1px solid #bbf7d0;
}

.stock-pill.low {
  background: #fffbeb;
  color: #b45309;
  border: 1px solid #fde68a;
}

.stock-pill.sold-out {
  background: #fef2f2;
  color: #b91c1c;
  border: 1px solid #fecaca;
}

.price-compare {
  font-size: 0.8rem;
  color: var(--md-text-muted);
  text-decoration: line-through;
}

.product-swatches {
  display: flex;
  align-items: center;
  gap: 0.42rem;
  margin-top: 0.35rem;
  flex-wrap: wrap;
}

.swatch-dot {
  width: 15px;
  height: 15px;
  border-radius: 50%;
  border: 1.5px solid rgba(0, 0, 0, 0.15);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.swatch-dot.active {
  transform: scale(1.2);
  box-shadow: 0 0 0 2px var(--md-white), 0 0 0 3.5px var(--md-burgundy);
}

.swatch-label {
  font-size: 0.7rem;
  color: var(--md-text-muted);
  margin-left: 0.25rem;
}

@media (max-width: 768px) {
  .quick-add-drawer {
    transform: translateY(0);
    padding: 0.5rem;
  }
  .quick-add-btn {
    padding: 0.65rem;
    font-size: 0.65rem;
  }
}
</style>
