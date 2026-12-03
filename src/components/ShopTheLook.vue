<template>
  <section class="shop-the-look-section" id="shop-the-look">
    <div class="container">
      <div class="section-header-split">
        <div>
          <span class="eyebrow">INTERACTIVE CAMPAIGN ARCHIVE</span>
          <h2 class="section-title">Shop <em>The Look</em></h2>
        </div>
        <div class="look-tabs">
          <button
            v-for="(look, idx) in featuredLooks"
            :key="look.id"
            class="look-tab-btn"
            :class="{ active: activeLookIndex === idx }"
            @click="selectLook(idx)"
          >
            {{ look.tabName }}
          </button>
        </div>
      </div>

      <div class="stl-grid">
        <!-- Left: Interactive Editorial Image with Pulsing Hotspots -->
        <div class="stl-canvas-wrap">
          <div class="stl-image-frame">
            <img :src="currentLook.image" :alt="currentLook.title" class="stl-main-img" />

            <button
              v-for="(spot, sIdx) in currentLook.spots"
              :key="sIdx"
              class="hotspot-pin"
              :class="{ active: activeSpotIndex === sIdx }"
              :style="{ left: `${spot.x}%`, top: `${spot.y}%` }"
              @click="activeSpotIndex = sIdx"
              :aria-label="`Inspect ${spot.label}`"
            >
              <span class="pin-plus">+</span>
              <span class="pin-tooltip">{{ spot.label }}</span>
            </button>

            <div class="stl-frame-caption">
              <span>{{ currentLook.code }}</span>
              <strong>{{ currentLook.title }}</strong>
            </div>
          </div>
        </div>

        <!-- Right: Featured Product Spotlight Card -->
        <div class="stl-spotlight-col">
          <div class="stl-narrative">
            <span class="stl-step-pill">STYLING EDIT {{ activeLookIndex + 1 }} OF {{ featuredLooks.length }}</span>
            <h3>{{ currentLook.title }}</h3>
            <p>{{ currentLook.story }}</p>
          </div>

          <div v-if="activeProduct" class="stl-product-showcase">
            <div class="stl-prod-media" @click="$emit('quick-view', activeProduct)">
              <img :src="activeProduct.image" :alt="activeProduct.name" />
              <span class="stl-badge">{{ activeProduct.badge || 'SIGNATURE' }}</span>
            </div>

            <div class="stl-prod-info">
              <span class="stl-prod-cat">{{ activeProduct.category }}</span>
              <h4 @click="$emit('quick-view', activeProduct)">{{ activeProduct.name }}</h4>
              <p class="stl-prod-price">{{ formatPrice(activeProduct.priceNGN) }}</p>
              <p class="stl-prod-note">{{ activeProduct.stylingNotes }}</p>

              <div class="stl-prod-actions">
                <button
                  v-if="!activeProduct.isComingSoon && Number(activeProduct.stockQuantity ?? 0) > 0"
                  class="btn-luxury"
                  @click="$emit('add-to-cart', { product: activeProduct, color: activeProduct.colorName })"
                >
                  + Add to Shopping Bag
                </button>
                <button
                  v-else
                  class="btn-luxury"
                  disabled
                  style="opacity: 0.55; cursor: not-allowed"
                >
                  {{ activeProduct.isComingSoon ? 'Coming Soon' : 'Out of Stock' }}
                </button>
                <button class="btn-luxury-outline" @click="$emit('quick-view', activeProduct)">
                  View Details
                </button>
              </div>
            </div>
          </div>

          <!-- Secondary Companion Piece Selector -->
          <div class="stl-companion-strip">
            <span class="companion-label">Featured in this edit:</span>
            <div class="companion-thumbs">
              <button
                v-for="(spot, sIdx) in currentLook.spots"
                :key="sIdx"
                class="companion-pill"
                :class="{ active: activeSpotIndex === sIdx }"
                @click="activeSpotIndex = sIdx"
              >
                {{ spot.label }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useStore } from '../data/useStore.js'

const { products } = useStore()

defineProps({
  formatPrice: { type: Function, required: true }
})

defineEmits(['add-to-cart', 'quick-view'])

const featuredLooks = [
  {
    id: 'stl-burgundy',
    tabName: '01 / Burgundy Silk Edit',
    code: 'CAMPAIGN LOOK 01',
    title: 'L’Élégance en Bourgogne',
    story:
      'Rooted in simplicity, sophistication and attention to detail. Our Signature Burgundy Silk Monogram Scarf frames the face with luminous warmth and understated luxury.',
    image: '/images/editorial/burgundy-scarf-portrait.jpg',
    spots: [
      {
        x: 62,
        y: 30,
        label: 'Burgundy Silk Monogram Scarf',
        productId: 'md-scarf-burgundy'
      },
      {
        x: 45,
        y: 74,
        label: 'Ivory Architectural Border Detail',
        productId: 'md-scarf-burgundy'
      }
    ]
  },
  {
    id: 'stl-blush',
    tabName: '02 / Blush Pink Duo',
    code: 'CAMPAIGN LOOK 02',
    title: 'Feminine Elegance in Blush Pink',
    story:
      'Versatile and timeless: wear the Blush Pink Silk Monogram Scarf draped effortlessly across the back or tied as a modern headwrap.',
    image: '/images/editorial/blush-scarf-duo.jpg',
    spots: [
      {
        x: 28,
        y: 66,
        label: 'Blush Silk Scarf (Full Drape)',
        productId: 'md-scarf-blush'
      },
      {
        x: 70,
        y: 36,
        label: 'Blush Silk Scarf (Crown Wrap)',
        productId: 'md-scarf-blush'
      }
    ]
  },
  {
    id: 'stl-hairband',
    tabName: '03 / 3D Embroidered Bands',
    code: 'CAMPAIGN LOOK 03',
    title: 'Effortless Everyday Confidence',
    story:
      'At Maison de MD, we believe that looking good should feel effortless. Our 3D Embroidered Ribbed Hair Bands elevate casual denim and daily essentials.',
    image: '/images/editorial/crimson-hairband-duo.jpg',
    spots: [
      {
        x: 28,
        y: 17,
        label: 'Crimson Rouge Ribbed Hair Band',
        productId: 'md-hairband-crimson'
      },
      {
        x: 68,
        y: 32,
        label: '5-Piece Hair Band Collector Set',
        productId: 'md-hairband-collector-set'
      }
    ]
  },
  {
    id: 'stl-noir',
    tabName: '04 / Midnight Noir Duo',
    code: 'CAMPAIGN LOOK 04',
    title: 'Noir Contemporain',
    story:
      'True style never goes out of season. The Midnight Noir Silk Monogram Scarf brings crisp monochrome contrast to every wardrobe.',
    image: '/images/editorial/noir-scarf-duo.jpg',
    spots: [
      {
        x: 66,
        y: 54,
        label: 'Midnight Noir Silk Monogram Scarf',
        productId: 'md-scarf-noir'
      },
      {
        x: 25,
        y: 58,
        label: 'Charcoal Noir Ribbed Hair Band',
        productId: 'md-hairband-charcoal'
      }
    ]
  }
]

const activeLookIndex = ref(0)
const activeSpotIndex = ref(0)

const currentLook = computed(() => featuredLooks[activeLookIndex.value])

const activeProduct = computed(() => {
  const spot = currentLook.value.spots[activeSpotIndex.value] || currentLook.value.spots[0]
  return products.find((p) => p.id === spot.productId) || products[0]
})

const selectLook = (idx) => {
  activeLookIndex.value = idx
  activeSpotIndex.value = 0
}
</script>

<style scoped>
.shop-the-look-section {
  padding: 6rem 0;
  background-color: var(--md-ivory);
  border-top: 1px solid var(--md-border);
  border-bottom: 1px solid var(--md-border);
}

.section-header-split {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1.5rem;
  margin-bottom: 3rem;
}

.look-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}

.look-tab-btn {
  padding: 0.65rem 1.2rem;
  font-size: 0.72rem;
  font-weight: 500;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  border: 1px solid var(--md-border-dark);
  color: var(--md-text);
  background: var(--md-white);
  transition: all 0.3s ease;
}

.look-tab-btn.active,
.look-tab-btn:hover {
  background: var(--md-burgundy);
  color: var(--md-white);
  border-color: var(--md-burgundy);
}

.stl-grid {
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  gap: 3.5rem;
  align-items: center;
}

.stl-image-frame {
  position: relative;
  aspect-ratio: 4 / 5;
  overflow: hidden;
  background: var(--md-charcoal);
  box-shadow: var(--shadow-elevated);
  border: 8px solid var(--md-white);
}

.stl-main-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.7s var(--ease-luxury);
}

.hotspot-pin {
  position: absolute;
  width: 36px;
  height: 36px;
  margin-left: -18px;
  margin-top: -18px;
  border-radius: 50%;
  background: var(--md-white);
  color: var(--md-burgundy);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
  font-weight: 600;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
  animation: pulseRing 2.2s infinite;
  z-index: 4;
}

.hotspot-pin.active {
  background: var(--md-burgundy);
  color: var(--md-white);
  transform: scale(1.12);
}

.pin-tooltip {
  position: absolute;
  left: 44px;
  white-space: nowrap;
  background: rgba(255, 255, 255, 0.96);
  color: var(--md-charcoal);
  font-size: 0.68rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  padding: 0.35rem 0.7rem;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.15);
  pointer-events: none;
}

.stl-frame-caption {
  position: absolute;
  bottom: 1.25rem;
  left: 1.25rem;
  background: rgba(20, 12, 15, 0.82);
  backdrop-filter: blur(8px);
  color: var(--md-white);
  padding: 0.65rem 1.1rem;
  display: flex;
  flex-direction: column;
}

.stl-frame-caption span {
  font-size: 0.6rem;
  letter-spacing: 0.2em;
  color: var(--md-blush);
}

.stl-frame-caption strong {
  font-family: var(--font-serif);
  font-size: 1.2rem;
  font-weight: 400;
}

/* Right Column */
.stl-spotlight-col {
  display: flex;
  flex-direction: column;
  gap: 1.75rem;
}

.stl-step-pill {
  font-size: 0.66rem;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--md-burgundy);
  background: var(--md-blush);
  padding: 0.28rem 0.75rem;
  display: inline-block;
  margin-bottom: 0.65rem;
}

.stl-narrative h3 {
  font-family: var(--font-serif);
  font-size: 2.3rem;
  font-weight: 400;
  color: var(--md-charcoal);
  margin-bottom: 0.5rem;
}

.stl-narrative p {
  font-size: 0.96rem;
  color: var(--md-text-muted);
  line-height: 1.75;
}

.stl-product-showcase {
  background: var(--md-white);
  border: 1px solid var(--md-border);
  padding: 1.5rem;
  display: grid;
  grid-template-columns: 170px 1fr;
  gap: 1.5rem;
  align-items: center;
  box-shadow: var(--shadow-soft);
}

.stl-prod-media {
  position: relative;
  aspect-ratio: 3 / 4;
  overflow: hidden;
  background: var(--md-ivory);
  cursor: pointer;
}

.stl-prod-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.stl-badge {
  position: absolute;
  top: 0.5rem;
  left: 0.5rem;
  background: var(--md-burgundy);
  color: var(--md-white);
  font-size: 0.55rem;
  letter-spacing: 0.16em;
  padding: 0.2rem 0.45rem;
}

.stl-prod-cat {
  font-size: 0.66rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--md-text-muted);
}

.stl-prod-info h4 {
  font-family: var(--font-serif);
  font-size: 1.45rem;
  font-weight: 500;
  margin: 0.2rem 0 0.35rem;
  cursor: pointer;
}

.stl-prod-price {
  font-size: 1.05rem;
  font-weight: 600;
  color: var(--md-burgundy);
  margin-bottom: 0.5rem;
}

.stl-prod-note {
  font-size: 0.82rem;
  color: var(--md-text-muted);
  margin-bottom: 1.1rem;
}

.stl-prod-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
}

.stl-companion-strip {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.companion-label {
  font-size: 0.74rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--md-text-muted);
}

.companion-thumbs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.companion-pill {
  padding: 0.35rem 0.8rem;
  font-size: 0.75rem;
  border: 1px solid var(--md-border);
  background: var(--md-white);
}

.companion-pill.active {
  border-color: var(--md-burgundy);
  background: var(--md-blush-light);
  color: var(--md-burgundy);
  font-weight: 500;
}

@media (max-width: 960px) {
  .stl-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 580px) {
  .stl-product-showcase {
    grid-template-columns: 1fr;
  }
}
</style>
