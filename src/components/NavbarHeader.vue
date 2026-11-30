<template>
  <header class="site-header-wrapper" :class="{ 'is-scrolled': isScrolled }">
    <!-- Top Announcement Bar (Innove Couture Utility Strip) -->
    <div class="announcement-bar">
      <div class="container announcement-inner">
        <div class="announcement-left">
          <a :href="`https://wa.me/${brandInfo.whatsappNumber}`" target="_blank" rel="noopener" class="announcement-link">
            <span class="dot-pulse"></span>
            VIP CONCIERGE &amp; ORDERS: {{ brandInfo.phoneFormatted }}
          </a>
        </div>

        <div class="announcement-center">
          <span class="announcement-fade">{{ activeAnnouncement }}</span>
        </div>

        <div class="announcement-right">
          <button class="announcement-admin-btn" @click="$emit('open-admin')">
            ⚙ Atelier Dashboard
          </button>
          <span class="divider">|</span>
          <a :href="brandInfo.instagramUrl" target="_blank" rel="noopener" class="announcement-social">
            {{ brandInfo.instagram }}
          </a>
          <span class="divider">|</span>
          <div class="currency-switcher">
            <label for="currency-select" class="sr-only">Currency</label>
            <select
              id="currency-select"
              :value="currency"
              @change="$emit('update:currency', $event.target.value)"
              class="currency-select"
            >
              <option value="NGN">NGN ₦</option>
              <option value="USD">USD $</option>
              <option value="GBP">GBP £</option>
            </select>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Innove Couture Navigation Bar -->
    <div class="main-navbar" @mouseleave="activeMega = null">
      <div class="container navbar-inner">
        <!-- Mobile Menu Toggle -->
        <button class="mobile-menu-btn" @click="mobileMenuOpen = !mobileMenuOpen" aria-label="Toggle Menu">
          <span class="hamburger-line" :class="{ open: mobileMenuOpen }"></span>
          <span class="hamburger-line" :class="{ open: mobileMenuOpen }"></span>
        </button>

        <!-- Left Navigation Links -->
        <nav class="nav-links nav-left" aria-label="Primary Navigation">
          <a href="#top" class="nav-link" @click.prevent="navigateToSection('top')">Home</a>

          <div class="nav-item-dropdown" @mouseenter="activeMega = 'shop'">
            <a
              href="#boutique"
              class="nav-link has-caret"
              @click.prevent="selectCategoryAndScroll('all')"
            >
              Shop
              <svg width="10" height="6" viewBox="0 0 10 6" fill="none">
                <path d="M1 1L5 5L9 1" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
              </svg>
            </a>
          </div>

          <div class="nav-item-dropdown" @mouseenter="activeMega = 'collections'">
            <a href="#categories" class="nav-link has-caret" @click.prevent="navigateToSection('categories')">
              Collections
              <svg width="10" height="6" viewBox="0 0 10 6" fill="none">
                <path d="M1 1L5 5L9 1" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
              </svg>
            </a>
          </div>

          <a href="#lookbook" class="nav-link" @click.prevent="navigateToSection('lookbook')">Lookbook</a>
          <a href="#story" class="nav-link" @click.prevent="navigateToSection('story')">Our Story</a>
          <a href="#contact" class="nav-link" @click.prevent="navigateToSection('contact')">Atelier</a>
        </nav>

        <!-- Center Signature Logo -->
        <a href="#top" class="brand-logo-center" @click.prevent="navigateToSection('top')" aria-label="Maison de MD Home">
          <MonogramLogo theme="burgundy" size="md" :showTagline="!isScrolled" />
        </a>

        <!-- Right Utility Icons -->
        <div class="nav-utilities">
          <button class="utility-btn" @click="$emit('open-admin')" aria-label="Atelier Dashboard" title="Open Store & Price Dashboard">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <circle cx="12" cy="12" r="3"></circle>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
            </svg>
            <span class="utility-label">Dashboard</span>
          </button>

          <button class="utility-btn" @click="$emit('open-search')" aria-label="Search Boutique">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <circle cx="11" cy="11" r="7.5"></circle>
              <path d="M20 20L16.35 16.35" stroke-linecap="round"></path>
            </svg>
            <span class="utility-label">Search</span>
          </button>

          <button class="utility-btn" @click="$emit('open-wishlist')" aria-label="Wishlist">
            <div class="icon-badge-wrap">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M12 20.5C12 20.5 3.5 15 3.5 8.6C3.5 5.8 5.7 3.5 8.5 3.5C10.2 3.5 11.4 4.3 12 5.4C12.6 4.3 13.8 3.5 15.5 3.5C18.3 3.5 20.5 5.8 20.5 8.6C20.5 15 12 20.5 12 20.5Z" stroke-linejoin="round"/>
              </svg>
              <span v-if="wishlistCount > 0" class="badge-pill blush">{{ wishlistCount }}</span>
            </div>
            <span class="utility-label">Saved</span>
          </button>

          <button class="utility-btn cart-trigger" @click="$emit('open-cart')" aria-label="Shopping Bag">
            <div class="icon-badge-wrap">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M6 7H18L19 20H5L6 7Z" stroke-linejoin="round"/>
                <path d="M9 7V5C9 3.34315 10.3431 2 12 2C13.6569 2 15 3.34315 15 5V7" stroke-linecap="round"/>
              </svg>
              <span class="badge-pill burgundy">{{ cartCount }}</span>
            </div>
            <span class="utility-label">Bag</span>
          </button>
        </div>
      </div>

      <!-- Innove Couture Full-Width Mega Menu Dropdown -->
      <transition name="mega-fade">
        <div v-if="activeMega === 'shop'" class="mega-menu" @mouseenter="activeMega = 'shop'" @mouseleave="activeMega = null">
          <div class="container mega-grid">
            <div class="mega-col">
              <h4 class="mega-heading">Shop by Category</h4>
              <ul class="mega-list">
                <li>
                  <a href="#boutique" @click.prevent="selectCategoryAndScroll('all')">
                    All Curated Pieces <span class="count-tag">{{ products.length }}</span>
                  </a>
                </li>
                <li v-for="cat in categories" :key="cat.id">
                  <a href="#boutique" @click.prevent="selectCategoryAndScroll(cat.slug)">
                    {{ cat.title }}
                    <span class="count-tag">{{ products.filter((p) => p.category === cat.slug).length }}</span>
                  </a>
                </li>
              </ul>
            </div>

            <div class="mega-col">
              <h4 class="mega-heading">Curated Edits</h4>
              <ul class="mega-list">
                <li><a href="#boutique" @click.prevent="selectCategoryAndScroll('Scarves')">The Burgundy &amp; Blush Edit</a></li>
                <li><a href="#boutique" @click.prevent="selectCategoryAndScroll('Hair Bands')">Everyday Model-Off-Duty Essentials</a></li>
                <li><a href="#boutique" @click.prevent="selectCategoryAndScroll('Beanies')">Celestial Swirl &amp; Leopard Knits</a></li>
                <li><a href="#shop-the-look" @click.prevent="navigateToSection('shop-the-look')">Shop The Campaign Looks</a></li>
                <li><a href="#packaging" @click.prevent="navigateToSection('packaging')">Complimentary Luxury Gift Packaging</a></li>
              </ul>
            </div>

            <div class="mega-feature-card" @click="selectCategoryAndScroll('Scarves')">
              <div class="mega-img-wrap">
                <img src="/images/editorial/burgundy-scarf-portrait.jpg" alt="Burgundy Silk Monogram Scarf" />
                <div class="mega-overlay">
                  <span class="mega-tag">SIGNATURE ICON</span>
                  <h5>La Maison Silk Scarves</h5>
                  <span class="mega-cta">Explore 5 Colourways →</span>
                </div>
              </div>
            </div>

            <div class="mega-feature-card" @click="selectCategoryAndScroll('Hair Bands')">
              <div class="mega-img-wrap">
                <img src="/images/editorial/crimson-hairband-duo.jpg" alt="3D Embroidered Ribbed Hair Bands" />
                <div class="mega-overlay">
                  <span class="mega-tag">BESTSELLER</span>
                  <h5>3D Embroidered Hair Bands</h5>
                  <span class="mega-cta">Shop The Edit →</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </transition>

      <transition name="mega-fade">
        <div v-if="activeMega === 'collections'" class="mega-menu" @mouseenter="activeMega = 'collections'" @mouseleave="activeMega = null">
          <div class="container mega-collections-row">
            <div
              v-for="cat in categories"
              :key="cat.id"
              class="mega-collection-tile"
              @click="selectCategoryAndScroll(cat.slug)"
            >
              <div class="tile-img">
                <img :src="cat.image" :alt="cat.title" />
                <span class="tile-badge">{{ cat.tag }}</span>
              </div>
              <div class="tile-info">
                <h5>{{ cat.title }}</h5>
                <p>{{ cat.subtitle }}</p>
              </div>
            </div>
          </div>
        </div>
      </transition>
    </div>

    <!-- Mobile Navigation Drawer -->
    <transition name="drawer-slide">
      <div v-if="mobileMenuOpen" class="mobile-nav-overlay" @click.self="mobileMenuOpen = false">
        <div class="mobile-nav-drawer">
          <div class="mobile-nav-header">
            <MonogramLogo theme="burgundy" size="sm" :showTagline="true" />
            <button class="close-btn" @click="mobileMenuOpen = false" aria-label="Close Menu">✕</button>
          </div>

          <div class="mobile-nav-links">
            <a href="#top" @click.prevent="mobileNavigate('top')">Home</a>
            <a href="#boutique" @click.prevent="mobileCategory('all')">Shop All Boutique</a>
            <a href="#boutique" class="sub-link" @click.prevent="mobileCategory('Scarves')">— Silk Monogram Scarves</a>
            <a href="#boutique" class="sub-link" @click.prevent="mobileCategory('Hair Bands')">— 3D Ribbed Hair Bands</a>
            <a href="#boutique" class="sub-link" @click.prevent="mobileCategory('Beanies')">— Jacquard Knit Beanies</a>
            <a href="#boutique" class="sub-link" @click.prevent="mobileCategory('Apparel & Lifestyle')">— Sculpt Two-Piece Set</a>
            <a href="#shop-the-look" @click.prevent="mobileNavigate('shop-the-look')">Shop The Look</a>
            <a href="#lookbook" @click.prevent="mobileNavigate('lookbook')">Campaign Lookbook</a>
            <a href="#story" @click.prevent="mobileNavigate('story')">Our Brand Identity &amp; Story</a>
            <a href="#contact" @click.prevent="mobileNavigate('contact')">Contact &amp; Concierge</a>
          </div>

          <div class="mobile-nav-footer">
            <p class="mobile-tagline">“Style Beyond Seasons.”</p>
            <a :href="`https://wa.me/${brandInfo.whatsappNumber}`" target="_blank" rel="noopener" class="btn-luxury" style="width: 100%">
              WhatsApp Concierge ({{ brandInfo.phone }})
            </a>
          </div>
        </div>
      </div>
    </transition>
  </header>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import MonogramLogo from './MonogramLogo.vue'
import { useStore } from '../data/useStore.js'

const { brandInfo, categories, products } = useStore()

defineProps({
  cartCount: { type: Number, default: 0 },
  wishlistCount: { type: Number, default: 0 },
  currency: { type: String, default: 'NGN' }
})

const emit = defineEmits([
  'open-cart',
  'open-wishlist',
  'open-search',
  'open-admin',
  'select-category',
  'update:currency'
])

const isScrolled = ref(false)
const activeMega = ref(null)
const mobileMenuOpen = ref(false)

const announcements = [
  'MAISON DE MD — STYLE BEYOND SEASONS • QUIET LUXURY, ELEGANCE & SOPHISTICATION',
  'COMPLIMENTARY SIGNATURE GIFT BAG & THANK YOU KEEPSAKE CARD WITH EVERY ORDER',
  'FOLLOW OUR JOURNEY ON INSTAGRAM & TIKTOK @MAISONDEMD.NG • DIRECT CONCIERGE 07084425748'
]
const activeAnnouncementIndex = ref(0)
const activeAnnouncement = ref(announcements[0])

let timer = null

const handleScroll = () => {
  isScrolled.value = window.scrollY > 48
}

const navigateToSection = (id) => {
  activeMega.value = null
  if (id === 'top') {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }
  const el = document.getElementById(id)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth' })
  }
}

const selectCategoryAndScroll = (category) => {
  activeMega.value = null
  emit('select-category', category)
  const el = document.getElementById('boutique')
  if (el) {
    el.scrollIntoView({ behavior: 'smooth' })
  }
}

const mobileNavigate = (id) => {
  mobileMenuOpen.value = false
  navigateToSection(id)
}

const mobileCategory = (cat) => {
  mobileMenuOpen.value = false
  selectCategoryAndScroll(cat)
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll, { passive: true })
  timer = setInterval(() => {
    activeAnnouncementIndex.value = (activeAnnouncementIndex.value + 1) % announcements.length
    activeAnnouncement.value = announcements[activeAnnouncementIndex.value]
  }, 4800)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  if (timer) clearInterval(timer)
})
</script>

<style scoped>
.site-header-wrapper {
  position: sticky;
  top: 0;
  z-index: 100;
  width: 100%;
  background-color: var(--md-white);
  transition: box-shadow 0.35s ease;
}

.site-header-wrapper.is-scrolled {
  box-shadow: 0 8px 32px rgba(57, 8, 21, 0.08);
}

/* Announcement Bar */
.announcement-bar {
  background-color: var(--md-burgundy);
  color: var(--md-blush-light);
  font-size: 0.68rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  padding: 0.55rem 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.announcement-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.announcement-link {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--md-blush);
  font-weight: 500;
  transition: color 0.2s;
}

.announcement-link:hover {
  color: var(--md-white);
}

.dot-pulse {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: #6ee7b7;
  display: inline-block;
}

.announcement-center {
  text-align: center;
  flex: 1;
  font-weight: 400;
  color: var(--md-white);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.announcement-right {
  display: flex;
  align-items: center;
  gap: 0.85rem;
}

.announcement-social:hover,
.announcement-admin-btn:hover {
  color: var(--md-blush);
}

.announcement-admin-btn {
  color: var(--md-blush);
  font-size: 0.68rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  font-weight: 600;
}

.divider {
  opacity: 0.3;
}

.currency-select {
  background: transparent;
  border: none;
  color: var(--md-white);
  font-size: 0.68rem;
  letter-spacing: 0.14em;
  font-weight: 500;
  cursor: pointer;
  outline: none;
}

.currency-select option {
  color: var(--md-charcoal);
  background: var(--md-white);
}

/* Main Navbar */
.main-navbar {
  position: relative;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--md-border);
}

.navbar-inner {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  min-height: 86px;
  transition: min-height 0.3s ease;
}

.is-scrolled .navbar-inner {
  min-height: 70px;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 2rem;
}

.nav-link {
  font-size: 0.74rem;
  font-weight: 500;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--md-text);
  padding: 0.5rem 0;
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  transition: color 0.25s ease;
}

.nav-link::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 0%;
  height: 1.5px;
  background-color: var(--md-burgundy);
  transition: width 0.35s var(--ease-luxury);
}

.nav-link:hover {
  color: var(--md-burgundy);
}

.nav-link:hover::after {
  width: 100%;
}

.brand-logo-center {
  display: flex;
  justify-content: center;
  padding: 0.35rem 1rem;
}

.nav-utilities {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 1.6rem;
}

.utility-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  color: var(--md-text);
  font-size: 0.72rem;
  font-weight: 500;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  transition: color 0.25s ease;
}

.utility-btn:hover {
  color: var(--md-burgundy);
}

.icon-badge-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
}

.badge-pill {
  position: absolute;
  top: -7px;
  right: -9px;
  min-width: 17px;
  height: 17px;
  border-radius: 999px;
  font-size: 0.62rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0 4px;
  letter-spacing: 0;
}

.badge-pill.burgundy {
  background-color: var(--md-burgundy);
  color: var(--md-white);
}

.badge-pill.blush {
  background-color: var(--md-blush);
  color: var(--md-burgundy-dark);
}

/* Mega Menu */
.mega-menu {
  position: absolute;
  top: 100%;
  left: 0;
  width: 100%;
  background-color: var(--md-white);
  border-bottom: 1px solid var(--md-border);
  box-shadow: var(--shadow-elevated);
  padding: 2.8rem 0;
  z-index: 90;
}

.mega-grid {
  display: grid;
  grid-template-columns: 1fr 1fr 1.15fr 1.15fr;
  gap: 2.5rem;
  align-items: start;
}

.mega-heading {
  font-family: var(--font-serif);
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--md-burgundy);
  margin-bottom: 1.1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid var(--md-border);
}

.mega-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.mega-list a {
  font-size: 0.86rem;
  color: var(--md-text);
  display: flex;
  align-items: center;
  justify-content: space-between;
  transition: all 0.25s ease;
}

.mega-list a:hover {
  color: var(--md-burgundy);
  transform: translateX(4px);
}

.count-tag {
  font-size: 0.7rem;
  background: var(--md-blush-light);
  color: var(--md-burgundy);
  padding: 0.1rem 0.45rem;
  border-radius: 99px;
  font-weight: 500;
}

.mega-feature-card {
  cursor: pointer;
  overflow: hidden;
  position: relative;
}

.mega-img-wrap {
  position: relative;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  background: var(--md-ivory);
}

.mega-img-wrap img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.7s var(--ease-luxury);
}

.mega-feature-card:hover .mega-img-wrap img {
  transform: scale(1.06);
}

.mega-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(25, 6, 12, 0.78) 0%, rgba(25, 6, 12, 0.1) 65%);
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 1.35rem;
  color: var(--md-white);
}

.mega-tag {
  font-size: 0.62rem;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--md-blush);
  margin-bottom: 0.25rem;
}

.mega-overlay h5 {
  font-family: var(--font-serif);
  font-size: 1.35rem;
  font-weight: 500;
  margin-bottom: 0.25rem;
}

.mega-cta {
  font-size: 0.72rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--md-blush);
}

.mega-collections-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1.75rem;
}

.mega-collection-tile {
  cursor: pointer;
}

.tile-img {
  position: relative;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  margin-bottom: 0.75rem;
  background: var(--md-ivory);
}

.tile-img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.6s var(--ease-luxury);
}

.mega-collection-tile:hover .tile-img img {
  transform: scale(1.05);
}

.tile-badge {
  position: absolute;
  top: 0.75rem;
  left: 0.75rem;
  background: var(--md-burgundy);
  color: var(--md-white);
  font-size: 0.6rem;
  letter-spacing: 0.18em;
  padding: 0.25rem 0.6rem;
  text-transform: uppercase;
}

.tile-info h5 {
  font-family: var(--font-serif);
  font-size: 1.2rem;
  font-weight: 600;
  color: var(--md-charcoal);
}

.tile-info p {
  font-size: 0.78rem;
  color: var(--md-text-muted);
}

/* Mobile Menu */
.mobile-menu-btn {
  display: none;
  flex-direction: column;
  gap: 5px;
  padding: 0.5rem;
}

.hamburger-line {
  width: 22px;
  height: 1.5px;
  background-color: var(--md-burgundy);
  transition: all 0.3s ease;
}

.mobile-nav-overlay {
  position: fixed;
  inset: 0;
  background: rgba(20, 10, 14, 0.55);
  backdrop-filter: blur(4px);
  z-index: 200;
}

.mobile-nav-drawer {
  width: min(88vw, 380px);
  height: 100%;
  background: var(--md-white);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 1.75rem;
  overflow-y: auto;
}

.mobile-nav-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 1.25rem;
  border-bottom: 1px solid var(--md-border);
}

.close-btn {
  font-size: 1.2rem;
  color: var(--md-burgundy);
  padding: 0.4rem;
}

.mobile-nav-links {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1.75rem 0;
}

.mobile-nav-links a {
  font-family: var(--font-serif);
  font-size: 1.45rem;
  color: var(--md-charcoal);
  border-bottom: 1px solid var(--md-blush-light);
  padding-bottom: 0.5rem;
}

.mobile-nav-links a.sub-link {
  font-family: var(--font-sans);
  font-size: 0.88rem;
  color: var(--md-text-muted);
  padding-left: 0.75rem;
}

.mobile-tagline {
  font-family: var(--font-serif);
  font-style: italic;
  text-align: center;
  font-size: 1.1rem;
  color: var(--md-burgundy);
  margin-bottom: 1rem;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
}

/* Transitions */
.mega-fade-enter-active,
.mega-fade-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.mega-fade-enter-from,
.mega-fade-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

@media (max-width: 1100px) {
  .announcement-left,
  .utility-label {
    display: none;
  }
  .nav-links {
    gap: 1.25rem;
  }
}

@media (max-width: 860px) {
  .mobile-menu-btn {
    display: inline-flex;
  }
  .nav-links {
    display: none;
  }
  .navbar-inner {
    grid-template-columns: auto 1fr auto;
    min-height: 72px;
  }
}
</style>
