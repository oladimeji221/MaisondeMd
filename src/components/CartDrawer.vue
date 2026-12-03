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

          <!-- Complimentary Luxury Packaging Banner -->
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
                <div class="cart-item-price-stock">
                  <span class="cart-item-price">{{ formatPrice(item.priceNGN) }}</span>
                  <span
                    class="cart-stock-tag"
                    :class="getStockClassForItem(item)"
                  >
                    {{ getStockLabelForItem(item) }}
                  </span>
                </div>

                <div class="cart-item-controls">
                  <div class="mini-qty">
                    <button @click="$emit('update-qty', { key: item.key, delta: -1 })">−</button>
                    <span>{{ item.quantity }}</span>
                    <button
                      :disabled="isAtMaxStock(item)"
                      @click="$emit('update-qty', { key: item.key, delta: 1 })"
                    >
                      +
                    </button>
                  </div>
                  <button class="remove-link" @click="$emit('remove-item', item.key)">Remove</button>
                </div>
              </div>
            </div>
          </div>

          <!-- Cart Footer -->
          <div v-if="cartItems.length > 0" class="drawer-footer">
            <!-- Stock Alert Banner if any item in bag exceeds live stock -->
            <div v-if="cartHasStockConflict" class="stock-conflict-banner">
              ⚠ One or more items in your bag exceed current available stock. Please adjust quantities before paying.
            </div>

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
                <span>−{{ formatPrice(discountNGN) }}</span>
              </div>
              <div class="sum-line">
                <span>Delivery</span>
                <span>{{ deliveryFeeNGN > 0 ? formatPrice(deliveryFeeNGN) : 'COMPLIMENTARY' }}</span>
              </div>
              <div class="sum-line">
                <span>Signature Luxury Packaging</span>
                <span>COMPLIMENTARY</span>
              </div>
              <div class="sum-line total">
                <span>Total Due (NGN)</span>
                <strong>₦{{ Math.round(finalTotalNGN).toLocaleString() }}</strong>
              </div>
            </div>

            <div class="checkout-actions">
              <button
                class="btn-luxury paystack-cta-btn"
                style="width: 100%"
                :disabled="cartHasStockConflict"
                @click="openPaystackCheckoutModal"
              >
                🔒 Pay ₦{{ Math.round(finalTotalNGN).toLocaleString() }} with Paystack
              </button>
              <span class="paystack-trust-note">
                Secured by Paystack • Cards, Bank Transfer, USSD &amp; Apple Pay
              </span>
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
                  {{
                    prod.isComingSoon
                      ? 'COMING SOON'
                      : isOutOfStock(prod)
                      ? 'OUT OF STOCK'
                      : formatPrice(prod.priceNGN)
                  }}
                </span>
                <div class="cart-item-controls" style="margin-top: 0.5rem">
                  <button
                    v-if="!prod.isComingSoon && !isOutOfStock(prod)"
                    class="link-underline"
                    @click="$emit('move-to-cart', prod)"
                  >
                    + Move to Bag
                  </button>
                  <button
                    v-else-if="prod.isComingSoon"
                    class="link-underline"
                    @click="$emit('close-wishlist'); $emit('quick-view', prod)"
                  >
                    Join Waitlist →
                  </button>
                  <span v-else class="sold-out-text">Currently Sold Out</span>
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
                <strong>
                  {{
                    prod.isComingSoon
                      ? 'COMING SOON'
                      : isOutOfStock(prod)
                      ? 'OUT OF STOCK'
                      : formatPrice(prod.priceNGN)
                  }}
                </strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </transition>

    <!-- PAYSTACK CUSTOMER DETAILS & SECURE PAYMENT MODAL -->
    <transition name="drawer-fade">
      <div v-if="showPaystackForm" class="overlay-backdrop modal-center" @click.self="closePaystackModal">
        <div class="checkout-modal">
          <button class="modal-close-btn" @click="closePaystackModal" aria-label="Close Checkout">✕</button>

          <div class="checkout-modal-head">
            <span class="drawer-eyebrow">SECURE PAYSTACK CHECKOUT</span>
            <h3>Delivery &amp; Payment Details</h3>
            <p>We verify live stock before charging your card or bank account so you never pay for an unavailable piece.</p>
          </div>

          <form class="checkout-form" @submit.prevent="processPaystackPayment">
            <div class="cf-grid-2">
              <div class="cf-field">
                <label for="cf-name">Full Name *</label>
                <input
                  id="cf-name"
                  v-model="customer.name"
                  type="text"
                  required
                  placeholder="e.g. Amina Adeyemi"
                />
              </div>

              <div class="cf-field">
                <label for="cf-phone">Phone / WhatsApp Number *</label>
                <input
                  id="cf-phone"
                  v-model="customer.phone"
                  type="tel"
                  required
                  placeholder="e.g. 08012345678"
                />
              </div>
            </div>

            <div class="cf-field">
              <label for="cf-email">Email Address (for Paystack Receipt) *</label>
              <input
                id="cf-email"
                v-model="customer.email"
                type="email"
                required
                placeholder="you@example.com"
              />
            </div>

            <div class="cf-field">
              <label for="cf-address">Delivery Address &amp; City *</label>
              <textarea
                id="cf-address"
                v-model="customer.address"
                rows="2"
                required
                placeholder="House number, street, landmark, city & state..."
              ></textarea>
            </div>

            <!-- Compact Order Summary -->
            <div class="cf-order-summary">
              <div class="cf-summary-items">
                <div v-for="item in cartItems" :key="item.key" class="cf-item-line">
                  <span>{{ item.name }} ({{ item.color }}) × {{ item.quantity }}</span>
                  <strong>₦{{ (item.priceNGN * item.quantity).toLocaleString() }}</strong>
                </div>
              </div>
              <div class="cf-summary-total">
                <span>Total Charged via Paystack</span>
                <strong>₦{{ Math.round(finalTotalNGN).toLocaleString() }}</strong>
              </div>
            </div>

            <!-- Error / Stock Conflict Alert -->
            <div v-if="checkoutError" class="checkout-error-box">
              {{ checkoutError }}
            </div>

            <button
              type="submit"
              class="btn-luxury"
              style="width: 100%"
              :disabled="isProcessingPayment"
            >
              {{
                isProcessingPayment
                  ? 'Verifying Live Stock & Opening Paystack...'
                  : `🔒 Pay ₦${Math.round(finalTotalNGN).toLocaleString()} Now with Paystack`
              }}
            </button>

            <p class="paystack-mode-caption" v-if="paystackMode === 'test'">
              ✦ Paystack Test Mode Active (pk_test)
            </p>
            <p class="paystack-mode-caption" v-else-if="paystackMode === 'live'">
              🔒 Live Paystack Encrypted Payment
            </p>
          </form>
        </div>
      </div>
    </transition>

    <!-- PAID ORDER RECEIPT & THANK YOU CARD MODAL -->
    <transition name="drawer-fade">
      <div v-if="completedOrder" class="overlay-backdrop modal-center" @click.self="completedOrder = null">
        <div class="thankyou-modal">
          <button class="modal-close-btn" @click="completedOrder = null">✕</button>
          <img
            :src="brandInfo.images.thankYouCard"
            alt="Thank You for choosing Maison de MD"
            class="thankyou-card-img"
          />
          <div class="thankyou-modal-body">
            <span class="paid-pill">✓ PAYMENT RECEIVED VIA PAYSTACK</span>
            <h3>Thank You, {{ completedOrder.customerName }}! ♥</h3>
            <p>
              Your payment of <strong>₦{{ Math.round(completedOrder.totalNGN).toLocaleString() }}</strong> has been confirmed and your items have been reserved from our live inventory.
            </p>

            <div class="receipt-box">
              <div class="receipt-row">
                <span>Paystack Reference:</span>
                <strong>{{ completedOrder.reference }}</strong>
              </div>
              <div class="receipt-row">
                <span>Delivery Address:</span>
                <strong>{{ completedOrder.deliveryAddress }}</strong>
              </div>
              <div class="receipt-row">
                <span>Items Reserved:</span>
                <strong>{{ completedOrder.items.map((i) => `${i.name} ×${i.quantity}`).join(', ') }}</strong>
              </div>
            </div>

            <div class="thankyou-actions">
              <a
                :href="whatsappPaidReceiptUrl"
                target="_blank"
                rel="noopener"
                class="btn-luxury"
              >
                Send Paid Receipt to WhatsApp for Express Dispatch ({{ brandInfo.phone }})
              </a>
              <button class="btn-luxury-outline" @click="completedOrder = null">
                Continue Exploring Maison de MD
              </button>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useStore } from '../data/useStore.js'
import {
  launchPaystackCheckout,
  verifyPaystackTransactionServerSide
} from '../services/paystackService.js'

const {
  brandInfo,
  products,
  effectivePaystackPublicKey,
  paystackMode,
  getAvailableStock,
  isOutOfStock,
  verifyCartStockBeforeCheckout,
  completePaystackOrder
} = useStore()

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
  'quick-view',
  'notify'
])

const promoCode = ref('')
const promoApplied = ref(false)
const searchQuery = ref('')
const showPaystackForm = ref(false)
const isProcessingPayment = ref(false)
const checkoutError = ref('')
const completedOrder = ref(null)

const customer = reactive({
  name: '',
  email: '',
  phone: '',
  address: ''
})

const cartCount = computed(() =>
  props.cartItems.reduce((sum, item) => sum + item.quantity, 0)
)

const subtotalNGN = computed(() =>
  props.cartItems.reduce((sum, item) => sum + item.priceNGN * item.quantity, 0)
)

const discountNGN = computed(() => (promoApplied.value ? Math.round(subtotalNGN.value * 0.1) : 0))

const deliveryFeeNGN = computed(() => {
  const fee = Number(brandInfo.deliveryFeeNGN || 0)
  return Number.isNaN(fee) ? 0 : Math.max(0, fee)
})

const finalTotalNGN = computed(() =>
  Math.max(0, subtotalNGN.value - discountNGN.value + deliveryFeeNGN.value)
)

const getTotalInCartForProduct = (productId) =>
  props.cartItems
    .filter((i) => i.id === productId)
    .reduce((sum, i) => sum + Number(i.quantity || 0), 0)

const isAtMaxStock = (item) => {
  const available = getAvailableStock(item.id)
  return getTotalInCartForProduct(item.id) >= available
}

const getStockClassForItem = (item) => {
  const available = getAvailableStock(item.id)
  const totalReq = getTotalInCartForProduct(item.id)
  if (available <= 0 || totalReq > available) return 'conflict'
  if (available <= 5) return 'low'
  return 'ok'
}

const getStockLabelForItem = (item) => {
  const available = getAvailableStock(item.id)
  const totalReq = getTotalInCartForProduct(item.id)
  if (available <= 0) return 'Out of Stock'
  if (totalReq > available) return `Only ${available} left!`
  if (available <= 5) return `${available} left`
  return `${available} in stock`
}

const cartHasStockConflict = computed(() => {
  return props.cartItems.some((item) => {
    const available = getAvailableStock(item.id)
    return available <= 0 || getTotalInCartForProduct(item.id) > available
  })
})

const applyPromo = () => {
  if (promoCode.value.trim().toUpperCase() === 'MDLUXE10') {
    promoApplied.value = true
  }
}

const openPaystackCheckoutModal = () => {
  checkoutError.value = ''
  showPaystackForm.value = true
}

const closePaystackModal = () => {
  if (!isProcessingPayment.value) {
    showPaystackForm.value = false
    checkoutError.value = ''
  }
}

const processPaystackPayment = async () => {
  checkoutError.value = ''

  if (!customer.name.trim() || !customer.email.trim() || !customer.phone.trim() || !customer.address.trim()) {
    checkoutError.value = 'Please fill in your full name, email address, phone number, and delivery address.'
    return
  }

  isProcessingPayment.value = true
  try {
    // STEP 1: Live inventory verification against Sanity.io right before opening Paystack
    const stockCheck = await verifyCartStockBeforeCheckout(props.cartItems)
    if (!stockCheck.ok) {
      checkoutError.value = `Stock update: ${stockCheck.issues.join(' ')}`
      isProcessingPayment.value = false
      return
    }

    // STEP 2: Launch Paystack Inline Payment Popup
    const paymentResponse = await launchPaystackCheckout({
      publicKey: effectivePaystackPublicKey.value,
      email: customer.email,
      amountNGN: finalTotalNGN.value,
      customerName: customer.name,
      customerPhone: customer.phone,
      deliveryAddress: customer.address,
      items: props.cartItems
    })

    // STEP 2.5: Server-side verification with Paystack Secret Key (/api/verify-paystack)
    await verifyPaystackTransactionServerSide(paymentResponse.reference, finalTotalNGN.value)

    // STEP 3: Payment Verified -> Deduct Stock (-1 per item unit) & Record Paid Order in Sanity.io
    const order = await completePaystackOrder({
      cartItems: [...props.cartItems],
      customer: { ...customer },
      paymentResponse,
      subtotalNGN: subtotalNGN.value,
      discountNGN: discountNGN.value,
      deliveryFeeNGN: deliveryFeeNGN.value,
      totalNGN: finalTotalNGN.value
    })

    completedOrder.value = order
    showPaystackForm.value = false
    emit('clear-cart')
    emit('close-cart')
    emit('notify', `Payment confirmed (${order.reference})! Stock updated automatically.`)
  } catch (err) {
    if (err?.message === 'PAYSTACK_CANCELLED') {
      checkoutError.value = 'Payment window was closed. No charge was made and your items are still in your bag.'
    } else {
      checkoutError.value = err?.message || 'Unable to start Paystack payment. Please try again.'
    }
  } finally {
    isProcessingPayment.value = false
  }
}

const whatsappPaidReceiptUrl = computed(() => {
  if (!completedOrder.value) return '#'
  const o = completedOrder.value
  const lines = o.items.map(
    (item, idx) =>
      `${idx + 1}. ${item.name} (${item.color}) × ${item.quantity} — ₦${(
        item.priceNGN * item.quantity
      ).toLocaleString()}`
  )
  const msg = `Hello Maison de MD! ♥ I just completed payment via Paystack!\n\n• Paystack Ref: ${o.reference}\n• Name: ${o.customerName}\n• Phone: ${o.customerPhone}\n• Address: ${o.deliveryAddress}\n\nItems Paid For:\n${lines.join('\n')}\n\nTotal Paid: ₦${Math.round(o.totalNGN).toLocaleString()}\n\nStyle Beyond Seasons.`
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

.overlay-backdrop.modal-center {
  justify-content: center;
  align-items: center;
  padding: 1rem;
  z-index: 310;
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
  display: block;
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

.cart-item-price-stock {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.cart-item-price {
  font-size: 0.88rem;
  font-weight: 600;
  color: var(--md-burgundy);
}

.cart-stock-tag {
  font-size: 0.64rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  padding: 0.14rem 0.42rem;
}

.cart-stock-tag.ok {
  background: #f0fdf4;
  color: #166534;
}

.cart-stock-tag.low {
  background: #fffbeb;
  color: #b45309;
}

.cart-stock-tag.conflict {
  background: #fef2f2;
  color: #b91c1c;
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

.mini-qty button:disabled {
  opacity: 0.35;
  cursor: not-allowed;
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

.sold-out-text {
  font-size: 0.72rem;
  color: #b91c1c;
  font-weight: 600;
}

.drawer-footer {
  padding: 1.35rem 1.75rem;
  border-top: 1px solid var(--md-border);
  background: var(--md-ivory);
}

.stock-conflict-banner {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #b91c1c;
  font-size: 0.76rem;
  padding: 0.65rem 0.75rem;
  margin-bottom: 0.85rem;
  line-height: 1.45;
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
  gap: 0.5rem;
}

.paystack-cta-btn:disabled {
  background: #8a7f83;
  border-color: #8a7f83;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.paystack-trust-note {
  text-align: center;
  font-size: 0.7rem;
  color: var(--md-text-muted);
}

/* Paystack Checkout Modal */
.checkout-modal {
  position: relative;
  width: 100%;
  max-width: 560px;
  max-height: 92vh;
  overflow-y: auto;
  background: var(--md-white);
  padding: 2rem;
  box-shadow: var(--shadow-elevated);
  border: 1px solid var(--md-border);
}

.modal-close-btn {
  position: absolute;
  top: 1rem;
  right: 1rem;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--md-ivory);
  color: var(--md-burgundy);
}

.checkout-modal-head {
  margin-bottom: 1.35rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--md-border);
}

.checkout-modal-head h3 {
  font-family: var(--font-serif);
  font-size: 1.85rem;
  font-weight: 500;
  color: var(--md-charcoal);
  margin: 0.2rem 0 0.3rem;
}

.checkout-modal-head p {
  font-size: 0.84rem;
  color: var(--md-text-muted);
}

.checkout-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.cf-grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.85rem;
}

.cf-field {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.cf-field label {
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--md-text-muted);
}

.cf-field input,
.cf-field textarea {
  width: 100%;
  padding: 0.65rem 0.8rem;
  border: 1px solid var(--md-border);
  font-size: 0.88rem;
  outline: none;
  box-sizing: border-box;
}

.cf-field input:focus,
.cf-field textarea:focus {
  border-color: var(--md-burgundy);
}

.cf-order-summary {
  background: var(--md-blush-light);
  border: 1px solid var(--md-border);
  padding: 0.9rem 1rem;
  font-size: 0.82rem;
}

.cf-summary-items {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding-bottom: 0.65rem;
  border-bottom: 1px solid var(--md-border);
  margin-bottom: 0.65rem;
}

.cf-item-line,
.cf-summary-total {
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
}

.cf-summary-total {
  font-size: 0.98rem;
  color: var(--md-burgundy);
}

.checkout-error-box {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #b91c1c;
  font-size: 0.8rem;
  padding: 0.75rem 0.9rem;
  line-height: 1.5;
}

.paystack-mode-caption {
  text-align: center;
  font-size: 0.72rem;
  color: var(--md-text-muted);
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
  max-width: 600px;
  max-height: 92vh;
  overflow-y: auto;
  width: 94%;
  background: var(--md-white);
  padding: 1.5rem;
  box-shadow: var(--shadow-elevated);
  text-align: center;
}

.thankyou-card-img {
  width: 100%;
  border-radius: 4px;
  margin-bottom: 1.15rem;
  box-shadow: var(--shadow-soft);
}

.paid-pill {
  display: inline-block;
  background: #dcfce7;
  color: #166534;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  padding: 0.28rem 0.8rem;
  border-radius: 999px;
  margin-bottom: 0.55rem;
}

.thankyou-modal-body h3 {
  font-family: var(--font-serif);
  font-size: 1.8rem;
  color: var(--md-burgundy);
  margin-bottom: 0.45rem;
}

.thankyou-modal-body p {
  font-size: 0.9rem;
  color: var(--md-text-muted);
  margin-bottom: 1rem;
}

.receipt-box {
  background: var(--md-ivory);
  border: 1px solid var(--md-border);
  padding: 0.85rem 1rem;
  text-align: left;
  font-size: 0.8rem;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  margin-bottom: 1.15rem;
}

.receipt-row {
  display: flex;
  justify-content: space-between;
  gap: 0.75rem;
}

.thankyou-actions {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

@media (max-width: 560px) {
  .cf-grid-2 {
    grid-template-columns: 1fr;
  }
}
</style>
