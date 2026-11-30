<template>
  <footer class="site-footer" id="contact">
    <!-- Top Instagram & TikTok Social Proof Gallery Strip -->
    <div class="social-gallery-strip">
      <div class="container">
        <div class="social-strip-header">
          <div>
            <span class="eyebrow">LET’S STAY CONNECTED</span>
            <h3 class="section-title">Follow <em>{{ brandInfo.instagram }}</em></h3>
          </div>
          <div class="social-pill-links">
            <a :href="brandInfo.instagramUrl" target="_blank" rel="noopener" class="btn-luxury">
              Instagram {{ brandInfo.instagram }}
            </a>
            <a :href="brandInfo.tiktokUrl" target="_blank" rel="noopener" class="btn-luxury-outline">
              TikTok {{ brandInfo.instagram }}
            </a>
          </div>
        </div>

        <div class="social-reels-grid">
          <a
            v-for="(thumb, idx) in socialFeedThumbs"
            :key="idx"
            :href="brandInfo.instagramUrl"
            target="_blank"
            rel="noopener"
            class="social-thumb-card"
          >
            <img :src="thumb.image" :alt="thumb.caption" loading="lazy" />
            <div class="social-thumb-hover">
              <span>{{ brandInfo.instagram }}</span>
              <p>{{ thumb.caption }}</p>
            </div>
          </a>
        </div>
      </div>
    </div>

    <!-- Main Luxury Burgundy-Noir Footer -->
    <div class="footer-main">
      <div class="container">
        <!-- Newsletter & Concierge Top Row -->
        <div class="footer-vip-row">
          <div class="vip-newsletter">
            <span class="vip-eyebrow">JOIN THE PRIVATE LIST</span>
            <h4>Receive 10% Off Your First Maison de MD Order</h4>
            <p>Be the first to preview seasonal silk editions, limited knit drops, and private trunk shows.</p>

            <form class="vip-form" @submit.prevent="subscribeNewsletter">
              <input
                v-model="emailInput"
                type="email"
                required
                placeholder="Enter your email address..."
                class="vip-input"
              />
              <button type="submit" class="vip-submit">Subscribe</button>
            </form>
            <p v-if="subscribed" class="vip-thanks">
              ✦ Welcome to Maison de MD. Use privilege code <strong>MDLUXE10</strong> at checkout.
            </p>
          </div>

          <div class="vip-concierge-box">
            <span class="vip-eyebrow">DIRECT PERSONAL SHOPPING &amp; ORDERS</span>
            <h4>Atelier Concierge</h4>
            <p>Speak directly with us for styling advice, gift packaging requests, or express dispatch.</p>
            <div class="concierge-contacts">
              <a :href="`tel:${brandInfo.phone}`" class="concierge-phone">{{ brandInfo.phone }}</a>
              <a
                :href="`https://wa.me/${brandInfo.whatsappNumber}`"
                target="_blank"
                rel="noopener"
                class="btn-luxury-light"
              >
                Chat on WhatsApp →
              </a>
            </div>
          </div>
        </div>

        <!-- Footer Columns -->
        <div class="footer-cols">
          <div class="footer-brand-col">
            <MonogramLogo theme="light" size="md" :showTagline="true" />
            <p class="footer-bio">
              Maison de MD is a fashion, accessories and lifestyle brand created to celebrate individuality, timeless style and effortless elegance.
            </p>
            <div class="footer-swatch-dots">
              <span class="f-dot" style="background: #ffffff" title="White"></span>
              <span class="f-dot" style="background: #f3d1dc" title="Blush Pink"></span>
              <span class="f-dot" style="background: #5c0f24" title="Burgundy"></span>
              <span class="f-palette-text">White • Blush Pink • Burgundy</span>
            </div>
          </div>

          <div class="footer-nav-col">
            <h5>The Collections</h5>
            <ul>
              <li><a href="#boutique" @click.prevent="$emit('select-category', 'Scarves')">Silk Monogram Scarves</a></li>
              <li><a href="#boutique" @click.prevent="$emit('select-category', 'Hair Bands')">3D Embroidered Hair Bands</a></li>
              <li><a href="#boutique" @click.prevent="$emit('select-category', 'Beanies')">Jacquard Knit Beanies</a></li>
              <li><a href="#boutique" @click.prevent="$emit('select-category', 'Apparel & Lifestyle')">Sculpt Two-Piece Set</a></li>
              <li><a href="#packaging">Luxury Gift Packaging</a></li>
            </ul>
          </div>

          <div class="footer-nav-col">
            <h5>The House</h5>
            <ul>
              <li><a href="#story">Our Brand Story</a></li>
              <li><a href="#story">Our Mission &amp; Vision</a></li>
              <li><a href="#story">Brand Identity &amp; Palette</a></li>
              <li><a href="#lookbook">Campaign Lookbook</a></li>
              <li><a href="#shop-the-look">Shop The Look</a></li>
            </ul>
          </div>

          <div class="footer-nav-col">
            <h5>Connect &amp; Care</h5>
            <ul>
              <li><a :href="brandInfo.instagramUrl" target="_blank" rel="noopener">Instagram: {{ brandInfo.instagram }}</a></li>
              <li><a :href="brandInfo.tiktokUrl" target="_blank" rel="noopener">TikTok: {{ brandInfo.instagram }}</a></li>
              <li><a :href="`https://wa.me/${brandInfo.whatsappNumber}`" target="_blank" rel="noopener">WhatsApp: {{ brandInfo.phone }}</a></li>
              <li><a :href="`tel:${brandInfo.phone}`">Telephone: {{ brandInfo.phoneFormatted }}</a></li>
              <li><a href="#admin" @click.prevent="$emit('open-admin')">⚙ Atelier Store Dashboard</a></li>
            </ul>
          </div>
        </div>

        <div class="footer-bottom">
          <p>© {{ new Date().getFullYear() }} MAISON DE MD — Style Beyond Seasons. All Rights Reserved.</p>
          <p class="footer-motto">Quiet Luxury • Elegance • Sophistication</p>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { ref } from 'vue'
import MonogramLogo from './MonogramLogo.vue'
import { useStore } from '../data/useStore.js'

const { brandInfo } = useStore()

defineEmits(['select-category', 'open-admin'])

const emailInput = ref('')
const subscribed = ref(false)

const subscribeNewsletter = () => {
  if (emailInput.value) {
    subscribed.value = true
    emailInput.value = ''
  }
}

const socialFeedThumbs = [
  { image: '/images/editorial/burgundy-scarf-portrait.jpg', caption: 'Signature Burgundy Silk Monogram Scarf' },
  { image: '/images/products/beanies-collection.jpg', caption: 'The 4-Piece Jacquard Knit Beanie Collection' },
  { image: '/images/editorial/blush-scarf-duo.jpg', caption: 'Blush Pink Silk Monogram Edit' },
  { image: '/images/products/hairbands-bag-collection.jpg', caption: '3D Embroidered Ribbed Hair Bands & Gift Bag' },
  { image: '/images/editorial/noir-scarf-duo.jpg', caption: 'Midnight Noir Silk Scarf Campaign' },
  { image: '/images/brand/thank-you-card.jpg', caption: 'Stay Elegant, Always ♥ @maisondemd.ng' }
]
</script>

<style scoped>
.social-gallery-strip {
  padding: 5rem 0;
  background: var(--md-ivory);
  border-top: 1px solid var(--md-border);
}

.social-strip-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 1.5rem;
  margin-bottom: 2.5rem;
}

.social-pill-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.social-reels-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 1rem;
}

.social-thumb-card {
  position: relative;
  aspect-ratio: 1 / 1;
  overflow: hidden;
  background: var(--md-charcoal);
}

.social-thumb-card img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.6s var(--ease-luxury);
}

.social-thumb-card:hover img {
  transform: scale(1.08);
}

.social-thumb-hover {
  position: absolute;
  inset: 0;
  background: rgba(92, 15, 36, 0.84);
  color: var(--md-white);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  padding: 1rem;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.social-thumb-card:hover .social-thumb-hover {
  opacity: 1;
}

.social-thumb-hover span {
  font-size: 0.68rem;
  letter-spacing: 0.16em;
  color: var(--md-blush);
  margin-bottom: 0.35rem;
}

.social-thumb-hover p {
  font-family: var(--font-serif);
  font-size: 1rem;
}

/* Main Footer */
.footer-main {
  background-color: #21050d;
  color: var(--md-ivory);
  padding: 5rem 0 2.5rem;
}

.footer-vip-row {
  display: grid;
  grid-template-columns: 1.25fr 1fr;
  gap: 3rem;
  padding-bottom: 4rem;
  border-bottom: 1px solid rgba(243, 209, 220, 0.16);
}

.vip-eyebrow {
  font-size: 0.66rem;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: var(--md-blush);
  display: block;
  margin-bottom: 0.5rem;
}

.vip-newsletter h4,
.vip-concierge-box h4 {
  font-family: var(--font-serif);
  font-size: 2rem;
  font-weight: 400;
  color: var(--md-white);
  margin-bottom: 0.5rem;
}

.vip-newsletter p,
.vip-concierge-box p {
  font-size: 0.9rem;
  color: rgba(250, 247, 245, 0.72);
  margin-bottom: 1.25rem;
}

.vip-form {
  display: flex;
  max-width: 500px;
  border-bottom: 1px solid var(--md-blush);
}

.vip-input {
  flex: 1;
  background: transparent;
  border: none;
  padding: 0.85rem 0;
  color: var(--md-white);
  outline: none;
}

.vip-input::placeholder {
  color: rgba(255, 255, 255, 0.45);
}

.vip-submit {
  color: var(--md-blush);
  font-size: 0.74rem;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  font-weight: 500;
  padding: 0 0.75rem;
}

.vip-thanks {
  margin-top: 0.75rem;
  color: var(--md-blush) !important;
}

.vip-concierge-box {
  background: rgba(92, 15, 36, 0.38);
  border: 1px solid rgba(243, 209, 220, 0.2);
  padding: 2rem;
}

.concierge-contacts {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
}

.concierge-phone {
  font-family: var(--font-serif);
  font-size: 1.85rem;
  color: var(--md-blush);
}

.footer-cols {
  display: grid;
  grid-template-columns: 1.4fr 1fr 1fr 1fr;
  gap: 2.5rem;
  padding: 4rem 0;
  border-bottom: 1px solid rgba(243, 209, 220, 0.14);
}

.footer-brand-col {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1.15rem;
}

.footer-bio {
  font-size: 0.88rem;
  color: rgba(250, 247, 245, 0.72);
  max-width: 340px;
}

.footer-swatch-dots {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.f-dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.4);
}

.f-palette-text {
  font-size: 0.72rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--md-blush);
  margin-left: 0.35rem;
}

.footer-nav-col h5 {
  font-family: var(--font-serif);
  font-size: 1.25rem;
  font-weight: 500;
  color: var(--md-blush);
  margin-bottom: 1.15rem;
}

.footer-nav-col ul {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
}

.footer-nav-col a {
  font-size: 0.86rem;
  color: rgba(250, 247, 245, 0.76);
  transition: color 0.2s ease;
}

.footer-nav-col a:hover {
  color: var(--md-blush);
}

.footer-bottom {
  padding-top: 2rem;
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
  font-size: 0.78rem;
  color: rgba(250, 247, 245, 0.55);
}

.footer-motto {
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--md-blush);
}

@media (max-width: 1024px) {
  .social-reels-grid {
    grid-template-columns: repeat(3, 1fr);
  }
  .footer-vip-row,
  .footer-cols {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 640px) {
  .social-reels-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .footer-vip-row,
  .footer-cols {
    grid-template-columns: 1fr;
  }
}
</style>
