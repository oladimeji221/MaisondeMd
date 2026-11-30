<template>
  <section class="lookbook-section" id="lookbook">
    <div class="container">
      <div class="lookbook-header">
        <div>
          <span class="eyebrow">EDITORIAL CAMPAIGN — SEASON I</span>
          <h2 class="section-title">The <em>Lookbook</em> Archive</h2>
        </div>
        <p class="lookbook-intro">
          Every collection reflects our appreciation for understated luxury, feminine elegance and modern fashion. Click any editorial portrait to inspect or shop the featured piece.
        </p>
      </div>

      <!-- Asymmetric Couture Editorial Grid -->
      <div class="lookbook-masonry">
        <article
          v-for="item in lookbookItems"
          :key="item.id"
          class="lookbook-card"
          :class="`aspect-${item.aspect}`"
          @click="openLookItem(item)"
        >
          <div class="lb-img-box">
            <img :src="item.image" :alt="item.title" loading="lazy" />
            <div class="lb-hover-veil">
              <span class="lb-code">{{ item.code }}</span>
              <h3>{{ item.title }}</h3>
              <p>{{ item.caption }}</p>
              <div class="lb-actions" @click.stop>
                <button class="btn-luxury-light" @click="shopLookProduct(item.productId)">
                  Shop Featured Piece
                </button>
                <button class="lb-zoom-btn" @click="openLookItem(item)" aria-label="Expand Portrait">
                  Expand ⤢
                </button>
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>

    <!-- Fullscreen Editorial Lightbox -->
    <transition name="modal-fade">
      <div v-if="activeLightbox" class="lightbox-backdrop" @click.self="activeLightbox = null">
        <div class="lightbox-card">
          <button class="lightbox-close" @click="activeLightbox = null">✕</button>
          <div class="lightbox-grid">
            <div class="lightbox-img-col">
              <img :src="activeLightbox.image" :alt="activeLightbox.title" />
            </div>
            <div class="lightbox-info-col">
              <span class="eyebrow">{{ activeLightbox.code }}</span>
              <h3>{{ activeLightbox.title }}</h3>
              <p>{{ activeLightbox.caption }}</p>
              <button
                class="btn-luxury"
                @click="shopLookProduct(activeLightbox.productId); activeLightbox = null"
              >
                Shop This Editorial Look →
              </button>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </section>
</template>

<script setup>
import { ref } from 'vue'
import { useStore } from '../data/useStore.js'

const { lookbookItems, products } = useStore()

const emit = defineEmits(['quick-view'])

const activeLightbox = ref(null)

const openLookItem = (item) => {
  activeLightbox.value = item
}

const shopLookProduct = (productId) => {
  const prod = products.find((p) => p.id === productId)
  if (prod) {
    emit('quick-view', prod)
  }
}
</script>

<style scoped>
.lookbook-section {
  padding: 6.5rem 0;
  background-color: var(--md-white);
}

.lookbook-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 1.5rem;
  margin-bottom: 3.25rem;
}

.lookbook-intro {
  max-width: 470px;
  font-size: 0.94rem;
  color: var(--md-text-muted);
}

.lookbook-masonry {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 1.5rem;
}

.lookbook-card {
  grid-column: span 4;
  position: relative;
  overflow: hidden;
  cursor: pointer;
  background: var(--md-charcoal);
}

.lookbook-card.aspect-wide {
  grid-column: span 8;
}

.lb-img-box {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 440px;
  max-height: 560px;
  overflow: hidden;
}

.lb-img-box img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center top;
  transition: transform 0.85s var(--ease-luxury);
}

.lookbook-card:hover .lb-img-box img {
  transform: scale(1.06);
}

.lb-hover-veil {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(28, 6, 14, 0.88) 0%, rgba(28, 6, 14, 0.15) 60%, transparent 100%);
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 2rem;
  color: var(--md-white);
  transition: background 0.35s ease;
}

.lb-code {
  font-size: 0.62rem;
  letter-spacing: 0.24em;
  color: var(--md-blush);
  margin-bottom: 0.35rem;
}

.lb-hover-veil h3 {
  font-family: var(--font-serif);
  font-size: 1.75rem;
  font-weight: 400;
  margin-bottom: 0.4rem;
}

.lb-hover-veil p {
  font-size: 0.84rem;
  color: rgba(255, 255, 255, 0.82);
  margin-bottom: 1.15rem;
  max-width: 440px;
}

.lb-actions {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  flex-wrap: wrap;
}

.lb-zoom-btn {
  color: var(--md-white);
  font-size: 0.72rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  padding: 0.65rem 1rem;
  border: 1px solid rgba(255, 255, 255, 0.35);
}

/* Lightbox */
.lightbox-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(16, 6, 10, 0.82);
  backdrop-filter: blur(8px);
  z-index: 320;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
}

.lightbox-card {
  position: relative;
  max-width: 960px;
  width: 100%;
  background: var(--md-white);
  overflow: hidden;
  box-shadow: var(--shadow-elevated);
}

.lightbox-close {
  position: absolute;
  top: 1rem;
  right: 1rem;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: var(--md-white);
  color: var(--md-burgundy);
  z-index: 5;
}

.lightbox-grid {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  align-items: center;
}

.lightbox-img-col {
  max-height: 82vh;
  overflow: hidden;
  background: var(--md-charcoal);
}

.lightbox-img-col img {
  width: 100%;
  height: 100%;
  max-height: 82vh;
  object-fit: cover;
}

.lightbox-info-col {
  padding: 2.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.lightbox-info-col h3 {
  font-family: var(--font-serif);
  font-size: 2.2rem;
  font-weight: 400;
}

.lightbox-info-col p {
  font-size: 0.95rem;
  color: var(--md-text-muted);
  line-height: 1.7;
  margin-bottom: 0.75rem;
}

@media (max-width: 980px) {
  .lookbook-card,
  .lookbook-card.aspect-wide {
    grid-column: span 6;
  }
  .lightbox-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .lookbook-card,
  .lookbook-card.aspect-wide {
    grid-column: span 12;
  }
}
</style>
