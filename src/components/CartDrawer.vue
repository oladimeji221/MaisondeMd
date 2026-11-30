<template>
  <div>
    <!-- SHOPPING BAG DRAWER -->
    <transition name="drawer-fade">
      <div v-if="cartOpen" class="overlay-backdrop" @click.self="$emit('close-cart')">
        <aside class="side-drawer" aria-label="Shopping Bag">
          <div class="drawer-header">
            <div>
              <span class="drawer-eyebrow">MAISON DE MD ATELIER</span>
              <h3 class="drawer-title">Your Shopping Bag ({{ cartCount }})</h3>
            </div>
            <button class="drawer-close" @click="$emit('close-cart')" aria-label="Close Bag">✕</button>
          </div>

          <!-- Complimentary Luxury Packaging Progress Banner -->
          <div class="luxury-packaging-banner">
            <span>✦ Complimentary Maison de MD Luxury Gift Bag &amp; Thank You Card included</span>
          </div>

          <!-- Empty State -->
          <div v-if="cartItems.length === 0" class="drawer-empty">
            <p class="empty-serif">Your shopping bag is currently empty.</p>
            <p class="empty-sub">Explore our signature silk monogram scarves, 3D embroidered hair bands, and jacquard knits.</p>
            <button class="btn-luxury" @click="$emit('close-cart')">Explore The Collection</button>
          </div>

          <!-- Cart Items List -->
          <div v-else class="drawer-items">
            <div v-for="item in cartItems" :key="item.key" class="cart-item-row">
              <img :src="item.image" :alt="item.name" class="cart-item-thumb" />
              <div class="cart-item-body">
                <h4>{{ item.name }}</h4>
                <p class="cart-item-variant">Colourway: {{ item.color }}</p>
                <span class="cart-item-price">{{ formatPrice(item.priceNGN) }}</span>

                <div class="cart-item-controls">
                  <div class="mini-qty">
                    <button @click="$emit('update-qty', { key: item.key, delta: -1 })">−</button>
                    <span>{{ item.quantity }}</span>
                    <button @click="$emit('update-qty', { key: item.key, delta: 1 })">+</button>
                  </div>
                  <button class="remove-link" @click="$emit('remove-item', item.key)">Remove</button>
                </div>
              </div>
            </div>
          </div>

          <!-- Cart Footer -->
          <div v-if="cartItems.length > 0" class="drawer-footer">
            <div class="promo-box">
              <input
                v-model="promoCode"
                type="text"
                placeholder="Privilege Code (Try MDLUXE10)"
                class="promo-input"
              />
              <button class="promo-btn" @click="applyPromo">Apply</button>
            </div>
            <p v-if="promoApplied" class="promo-success">✦ Privilege Code MDLUXE10 applied (10% Off)</p>

            <div class="summary-lines">
              <div class="sum-line">
                <span>Subtotal</span>
                <span>{{ formatPrice(subtotalNGN) }}</span>
              </div>
              <div v-if="promoApplied" class="sum-line discount">
                <span>VIP Privilege (10%)</span>
                <span>−{{ formatPrice(subtotalNGN * 0.1) }}</span>
              </div>
              <div class="sum-line">
                <span>Signature Luxury Packaging</span>
                <span>COMPLIMENTARY</span>
              </div>
              <div class="sum-line total">
                <span>Estimated Total</span>
                <strong>{{ formatPrice(finalTotalNGN) }}</strong>
              </div>
            </div>

            <div class="checkout-actions">
              <button class="btn-luxury" style="width: 100%" @click="showConfirmation = true">
                Complete Atelier Order
              </button>
              <a
                :href="whatsappCheckoutUrl"
                target="_blank"
                rel="noopener"
                class="btn-luxury-outline"
                style="width: 100%; text-align: center"
              >
                Checkout via WhatsApp ({{ brandInfo.phone }})
              </a>
            </div>
          </div>
        </aside>
      </div>
    </transition>

    <!-- WISHLIST DRAWER -->
    <transition name="drawer-fade">
      <div v-if="wishlistOpen" class="overlay-backdrop" @click.self="$emit('close-wishlist')">
        <aside class="side-drawer" aria-label="Saved Wishlist">
          <div class="drawer-header">
            <div>
              <span class="drawer-eyebrow">CURATED FAVOURITES</span>
              <h3 class="drawer-title">Saved Pieces ({{ wishlistItems.length }})</h3>
            </div>
            <button class="drawer-close" @click="$emit('close-wishlist')">✕</button>
          </div>

          <div v-if="wishlistItems.length === 0" class="drawer-empty">
            <p class="empty-serif">No saved pieces yet.</p>
            <p class="empty-sub">Tap the heart icon on any Maison de MD piece to curate your personal wishlist.</p>
          </div>

          <div v-else class="drawer-items">
            <div v-for="prod in wishlistItems" :key="prod.id" class="cart-item-row">
              <img :src="prod.image" :alt="prod.name" class="cart-item-thumb" />
              <div class="cart-item-body">
                <h4>{{ prod.name }}</h4>
                <span class="cart-item-price">
                  {{ prod.isComingSoon ? 'COMING SOON' : formatPrice(prod.priceNGN) }}
                </span>
                <div class="cart-item-controls" style="margin-top: 0.5rem">
                  <button
                    v-if="!prod.isComingSoon"
                    class="link-underline"
                    @click="$emit('move-to-cart', prod)"
                  >
                    + Move to Bag
                  </button>
                  <button
                    v-else
                    class="link-underline"
                    @click="$emit('close-wishlist'); $emit('quick-view', prod)"
                  >
                    Join Waitlist →
                  </button>
                  <button class="remove-link" @click="$emit('toggle-wishlist', prod)">Remove</button>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </transition>

    <!-- FULL-SCREEN SEARCH OVERLAY -->
    <transition name="drawer-fade">
      <div v-if="searchOpen" class="search-overlay" @click.self="$emit('close-search')">
        <div class="search-container">
          <div class="search-top-bar">
            <span class="eyebrow">SEARCH THE MAISON DE MD ARCHIVE</span>
            <button class="drawer-close" @click="$emit('close-search')">✕</button>
          </div>

          <div class="search-input-wrap">
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Search silk scarves, burgundy, blush pink, hair bands, beanies..."
              class="search-hero-input"
              autofocus
            />
          </div>

          <div class="search-quick-tags">
            <span>Popular:</span>
            <button @click="searchQuery = 'Burgundy'">Burgundy Silk</button>
            <button @click="searchQuery = 'Blush'">Blush Pink</button>
            <button @click="searchQuery = 'Hair Band'">Ribbed Hair Bands</button>
            <button @click="searchQuery = 'Beanie'">Jacquard Beanies</button>
            <button @click="searchQuery = 'Sculpt'">Sculpt Two-Piece</button>
          </div>

          <div class="search-results-grid">
            <div
              v-for="prod in filteredSearchProducts"
              :key="prod.id"
              class="search-result-card"
              @click="selectSearchResult(prod)"
            >
              <img :src="prod.image" :alt="prod.name" />
              <div>
                <span class="sr-cat">{{ prod.category }}</span>
                <h5>{{ prod.shortName }}</h5>
                <strong>{{ prod.isComingSoon ? 'COMING SOON' : formatPrice(prod.priceNGN) }}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </transition>

    <!-- ORDER CONFIRMATION MODAL FEATURING OFFICIAL THANK YOU CARD -->
    <transition name="drawer-fade">
      <div v-if="showConfirmation" class="overlay-backdrop" @click.self="showConfirmation = false">
        <div class="thankyou-modal">
          <button class="modal-close-btn" @click="showConfirmation = false">✕</button>
          <img
            src="/images/brand/thank-you-card.jpg"
            alt="Thank You for choosing Maison de MD"
            class="thankyou-card-img"
          />
          <div class="thankyou-modal-body">
            <h3>Your Order Request is Ready</h3>
            <p>
              Thank you for choosing <strong>Maison de MD</strong> ♥ Send your curated bag directly to our WhatsApp Concierge ({{ brandInfo.phone }}) for instant dispatch and delivery arrangement.
            </p>
            <div class="thankyou-actions">
              <a
                :href="whatsappCheckoutUrl"
                target="_blank"
                rel="noopener"
                class="btn-luxury"
                @click="finishOrder"
              >
                Send Order to WhatsApp Concierge ({{ brandInfo.phone }})
              </a>
              <button class="btn-luxury-outline" @click="showConfirmation = false">
                Continue Browsing
              </button>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useStore } from '../data/useStore.js'

const { brandInfo, products } = useStore()

const props = defineProps({
  cartOpen: { type: Boolean, default: false },
  wishlistOpen: { type: Boolean, default: false },
  searchOpen: { type: Boolean, default: false },
  cartItems: { type: Array, default: () => [] },
  wishlistItems: { type: Array, default: () => [] },
  formatPrice: { type: Function, required: true }
})

const emit = defineEmits([
  'close-cart',
  'close-wishlist',
  'close-search',
  'update-qty',
  'remove-item',
  'clear-cart',
  'toggle-wishlist',
  'move-to-cart',
  'quick-view'
])

const promoCode = ref('')
const promoApplied = ref(false)
const searchQuery = ref('')
const showConfirmation = ref(false)

const cartCount = computed(() =>
  props.cartItems.reduce((sum, item) => sum + item.quantity, 0)
)

const subtotalNGN = computed(() =>
  props.cartItems.reduce((sum, item) => sum + item.priceNGN * item.quantity, 0)
)

const finalTotalNGN = computed(() =>
  promoApplied.value ? subtotalNGN.value * 0.9 : subtotalNGN.value
)

const applyPromo = () => {
  if (promoCode.value.trim().toUpperCase() === 'MDLUXE10') {
    promoApplied.value = true
  }
}

const whatsappCheckoutUrl = computed(() => {
  const lines = props.cartItems.map(
    (item, idx) =>
      `${idx + 1}. ${item.name} (${item.color}) × ${item.quantity} — ₦${(
        item.priceNGN * item.quantity
      ).toLocaleString()}`
  )
  const msg = `Hello Maison de MD! ♥ I would like to place an order:\n\n${lines.join(
    '\n'
  )}\n\nTotal: ₦${finalTotalNGN.value.toLocaleString()}\n\nStyle Beyond Seasons.`
  return `https://wa.me/${brandInfo.whatsappNumber}?text=${encodeURIComponent(msg)}`
})

const filteredSearchProducts = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return products.slice(0, 6)
  return products.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.colorName.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
  )
})

const selectSearchResult = (prod) => {
  emit('close-search')
  emit('quick-view', prod)
}

const finishOrder = () => {
  showConfirmation.value = false
  emit('clear-cart')
  emit('close-cart')
}
</script>

<style scoped>
.overlay-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(20, 8, 13, 0.62);
  backdrop-filter: blur(5px);
  z-index: 250;
  display: flex;
  justify-content: flex-end;
}

.side-drawer {
  width: min(92vw, 440px);
  height: 100%;
  background: var(--md-white);
  display: flex;
  flex-direction: column;
  box-shadow: var(--shadow-elevated);
}

.drawer-header {
  padding: 1.5rem 1.75rem;
  border-bottom: 1px solid var(--md-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.drawer-eyebrow {
  font-size: 0.64rem;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--md-burgundy);
}

.drawer-title {
  font-family: var(--font-serif);
  font-size: 1.55rem;
  font-weight: 500;
  color: var(--md-charcoal);
}

.drawer-close {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--md-ivory);
  color: var(--md-burgundy);
}

.luxury-packaging-banner {
  background: var(--md-blush-light);
  color: var(--md-burgundy);
  padding: 0.65rem 1.75rem;
  font-size: 0.74rem;
  border-bottom: 1px solid var(--md-border);
}

.drawer-empty {
  flex: 1;
  padding: 3rem 2rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 1rem;
}

.empty-serif {
  font-family: var(--font-serif);
  font-size: 1.6rem;
  color: var(--md-charcoal);
}

.empty-sub {
  font-size: 0.88rem;
  color: var(--md-text-muted);
}

.drawer-items {
  flex: 1;
  overflow-y: auto;
  padding: 1.25rem 1.75rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.cart-item-row {
  display: grid;
  grid-template-columns: 78px 1fr;
  gap: 1rem;
  padding-bottom: 1.25rem;
  border-bottom: 1px solid var(--md-border);
}

.cart-item-thumb {
  width: 78px;
  height: 100px;
  object-fit: cover;
  background: var(--md-ivory);
}

.cart-item-body h4 {
  font-family: var(--font-serif);
  font-size: 1.08rem;
  font-weight: 600;
  line-height: 1.25;
}

.cart-item-variant {
  font-size: 0.76rem;
  color: var(--md-text-muted);
  margin: 0.2rem 0;
}

.cart-item-price {
  font-size: 0.88rem;
  font-weight: 600;
  color: var(--md-burgundy);
}

.cart-item-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 0.6rem;
}

.mini-qty {
  display: inline-flex;
  align-items: center;
  border: 1px solid var(--md-border);
}

.mini-qty button {
  width: 26px;
  height: 26px;
}

.mini-qty span {
  width: 26px;
  text-align: center;
  font-size: 0.8rem;
}

.remove-link {
  font-size: 0.72rem;
  color: var(--md-text-muted);
  text-decoration: underline;
}

.drawer-footer {
  padding: 1.35rem 1.75rem;
  border-top: 1px solid var(--md-border);
  background: var(--md-ivory);
}

.promo-box {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}

.promo-input {
  flex: 1;
  padding: 0.55rem 0.75rem;
  border: 1px solid var(--md-border);
  background: var(--md-white);
  font-size: 0.78rem;
}

.promo-btn {
  padding: 0 1rem;
  background: var(--md-charcoal);
  color: var(--md-white);
  font-size: 0.7rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.promo-success {
  font-size: 0.75rem;
  color: var(--md-burgundy);
  margin-bottom: 0.75rem;
}

.summary-lines {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  margin-bottom: 1.1rem;
  font-size: 0.84rem;
}

.sum-line {
  display: flex;
  justify-content: space-between;
}

.sum-line.discount {
  color: var(--md-burgundy);
}

.sum-line.total {
  font-size: 1.05rem;
  padding-top: 0.55rem;
  border-top: 1px solid var(--md-border);
  color: var(--md-burgundy);
}

.checkout-actions {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

/* Search Overlay */
.search-overlay {
  position: fixed;
  inset: 0;
  background: rgba(255, 255, 255, 0.98);
  backdrop-filter: blur(12px);
  z-index: 280;
  padding: 3rem 3.5vw;
  overflow-y: auto;
}

.search-container {
  max-width: 1120px;
  margin: 0 auto;
}

.search-top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.search-hero-input {
  width: 100%;
  font-family: var(--font-serif);
  font-size: clamp(1.6rem, 3vw, 2.5rem);
  padding: 0.8rem 0;
  border: none;
  border-bottom: 2px solid var(--md-burgundy);
  background: transparent;
  outline: none;
}

.search-quick-tags {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.6rem;
  margin: 1.25rem 0 2.5rem;
  font-size: 0.78rem;
  color: var(--md-text-muted);
}

.search-quick-tags button {
  padding: 0.3rem 0.8rem;
  background: var(--md-blush-light);
  color: var(--md-burgundy);
  border: 1px solid var(--md-border);
  font-size: 0.74rem;
}

.search-results-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.25rem;
}

.search-result-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.75rem;
  border: 1px solid var(--md-border);
  cursor: pointer;
  transition: all 0.25s ease;
}

.search-result-card:hover {
  border-color: var(--md-burgundy);
  background: var(--md-blush-light);
}

.search-result-card img {
  width: 68px;
  height: 86px;
  object-fit: cover;
}

.sr-cat {
  font-size: 0.64rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--md-text-muted);
}

.search-result-card h5 {
  font-family: var(--font-serif);
  font-size: 1.15rem;
  margin: 0.15rem 0;
}

/* Thank You Confirmation Modal */
.thankyou-modal {
  position: relative;
  margin: auto;
  max-width: 620px;
  width: 92%;
  background: var(--md-white);
  padding: 1.5rem;
  box-shadow: var(--shadow-elevated);
  text-align: center;
}

.thankyou-card-img {
  width: 100%;
  border-radius: 4px;
  margin-bottom: 1.25rem;
  box-shadow: var(--shadow-soft);
}

.thankyou-modal-body h3 {
  font-family: var(--font-serif);
  font-size: 1.8rem;
  color: var(--md-burgundy);
  margin-bottom: 0.5rem;
}

.thankyou-modal-body p {
  font-size: 0.92rem;
  color: var(--md-text-muted);
  margin-bottom: 1.25rem;
}

.thankyou-actions {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}
</style>
