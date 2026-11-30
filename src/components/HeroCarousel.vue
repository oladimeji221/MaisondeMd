<template>
  <section class="hero-couture" id="top">
    <div class="hero-stage" :class="`theme-${currentSlide.theme}`">
      <!-- Left Editorial Copy Column -->
      <div class="hero-content-col">
        <div class="hero-meta-bar">
          <span class="slide-counter">{{ currentSlide.number }} <span class="slash">/</span> 03</span>
          <span class="meta-line"></span>
          <span class="slide-eyebrow">{{ currentSlide.subtitle }}</span>
        </div>

        <h1 class="hero-headline" :key="currentSlide.title">
          {{ currentSlide.title }}
        </h1>

        <p class="hero-description" :key="currentSlide.description">
          {{ currentSlide.description }}
        </p>

        <div class="hero-cta-group">
          <button class="btn-luxury" @click="$emit('explore-category', currentSlide.ctaCategory)">
            {{ currentSlide.ctaText }}
            <svg width="16" height="10" viewBox="0 0 16 10" fill="none">
              <path d="M1 5H15M15 5L11 1M15 5L11 9" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>

          <button class="btn-luxury-outline" @click="handleSecondaryCta(currentSlide.secondaryTarget)">
            {{ currentSlide.secondaryCtaText }}
          </button>
        </div>

        <!-- Brand Pillar Badges -->
        <div class="hero-pillars">
          <div class="pillar-item">
            <span class="pillar-title">Quiet Luxury</span>
            <span class="pillar-sub">Understated Elegance</span>
          </div>
          <div class="pillar-sep"></div>
          <div class="pillar-item">
            <span class="pillar-title">Curated Palette</span>
            <span class="pillar-sub">White • Blush • Burgundy</span>
          </div>
          <div class="pillar-sep"></div>
          <div class="pillar-item">
            <span class="pillar-title">Timeless Style</span>
            <span class="pillar-sub">Beyond Seasons</span>
          </div>
        </div>
      </div>

      <!-- Right Visual Couture Stage (Innove Couture Dual-Frame Collage) -->
      <div class="hero-visual-col">
        <div class="primary-portrait-frame" :key="currentSlide.primaryImage">
          <img :src="currentSlide.primaryImage" :alt="currentSlide.title" class="primary-hero-img" />
          <div class="portrait-caption-pill">
            <span class="pill-dot"></span>
            {{ currentSlide.accentLabel }}
          </div>
        </div>

        <!-- Floating Secondary Product Inset Card -->
        <div
          class="secondary-floating-card"
          :key="currentSlide.secondaryImage"
          @click="$emit('explore-category', currentSlide.ctaCategory)"
        >
          <div class="floating-img-box">
            <img :src="currentSlide.secondaryImage" :alt="currentSlide.accentLabel" />
          </div>
          <div class="floating-card-foot">
            <span>MAISON DE MD ARCHIVE</span>
            <strong>Shop Now →</strong>
          </div>
        </div>

        <!-- Slide Navigation Controls -->
        <div class="hero-slider-controls">
          <button
            v-for="(slide, idx) in heroSlides"
            :key="slide.id"
            class="slide-dot-btn"
            :class="{ active: idx === currentIndex }"
            @click="selectSlide(idx)"
            :aria-label="`Go to slide ${idx + 1}`"
          >
            <span class="dot-num">{{ slide.number }}</span>
            <span class="dot-bar"><span class="dot-fill"></span></span>
          </button>
        </div>
      </div>
    </div>

    <!-- Innove Couture Infinite Brand Philosophy Marquee Ribbon -->
    <div class="philosophy-marquee">
      <div class="marquee-track">
        <span v-for="n in 3" :key="n" class="marquee-group">
          <span>MAISON DE MD</span>
          <i class="diamond">✦</i>
          <span>STYLE BEYOND SEASONS</span>
          <i class="diamond">✦</i>
          <span>QUIET LUXURY</span>
          <i class="diamond">✦</i>
          <span>FEMININE ELEGANCE</span>
          <i class="diamond">✦</i>
          <span>TIMELESS SOPHISTICATION</span>
          <i class="diamond">✦</i>
          <span>@MAISONDEMD.NG</span>
          <i class="diamond">✦</i>
        </span>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useStore } from '../data/useStore.js'

const { heroSlides } = useStore()

const emit = defineEmits(['explore-category'])

const currentIndex = ref(0)
const currentSlide = computed(() => heroSlides[currentIndex.value])

let slideTimer = null

const selectSlide = (idx) => {
  currentIndex.value = idx
  restartTimer()
}

const handleSecondaryCta = (target) => {
  if (target === 'Beanies') {
    emit('explore-category', 'Beanies')
    return
  }
  const el = document.getElementById(target)
  if (el) {
    el.scrollIntoView({ behavior: 'smooth' })
  }
}

const restartTimer = () => {
  if (slideTimer) clearInterval(slideTimer)
  slideTimer = setInterval(() => {
    currentIndex.value = (currentIndex.value + 1) % heroSlides.length
  }, 6500)
}

onMounted(() => {
  restartTimer()
})

onUnmounted(() => {
  if (slideTimer) clearInterval(slideTimer)
})
</script>

<style scoped>
.hero-couture {
  position: relative;
  background: linear-gradient(135deg, var(--md-white) 0%, var(--md-blush-light) 58%, #f8e5ec 100%);
  overflow: hidden;
}

.hero-stage {
  max-width: 1440px;
  margin: 0 auto;
  padding: 3.5rem 3.5vw 4.5rem;
  display: grid;
  grid-template-columns: 1.05fr 1.15fr;
  gap: 3.5rem;
  align-items: center;
  min-height: calc(100vh - 125px);
}

.hero-meta-bar {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  margin-bottom: 1.5rem;
}

.slide-counter {
  font-family: var(--font-serif);
  font-size: 1.15rem;
  font-weight: 600;
  color: var(--md-burgundy);
}

.slide-counter .slash {
  opacity: 0.4;
  margin: 0 0.15rem;
}

.meta-line {
  width: 38px;
  height: 1px;
  background-color: var(--md-burgundy);
}

.slide-eyebrow {
  font-size: 0.72rem;
  font-weight: 500;
  letter-spacing: 0.25em;
  text-transform: uppercase;
  color: var(--md-burgundy);
}

.hero-headline {
  font-family: var(--font-serif);
  font-size: clamp(2.9rem, 5.4vw, 5.1rem);
  font-weight: 400;
  line-height: 1.04;
  letter-spacing: -0.015em;
  color: var(--md-charcoal);
  margin-bottom: 1.4rem;
  animation: fadeUp 0.65s var(--ease-luxury);
}

.hero-description {
  font-size: 1.04rem;
  color: var(--md-text-muted);
  max-width: 540px;
  line-height: 1.75;
  margin-bottom: 2.3rem;
  animation: fadeUp 0.75s var(--ease-luxury);
}

.hero-cta-group {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 3rem;
}

.hero-pillars {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  padding-top: 1.8rem;
  border-top: 1px solid var(--md-border-dark);
}

.pillar-item {
  display: flex;
  flex-direction: column;
}

.pillar-title {
  font-family: var(--font-serif);
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--md-burgundy);
}

.pillar-sub {
  font-size: 0.72rem;
  letter-spacing: 0.08em;
  color: var(--md-text-muted);
}

.pillar-sep {
  width: 1px;
  height: 30px;
  background-color: var(--md-border-dark);
}

/* Right Visual Stage */
.hero-visual-col {
  position: relative;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  padding-left: 2rem;
}

.primary-portrait-frame {
  position: relative;
  width: 86%;
  aspect-ratio: 4 / 5;
  overflow: hidden;
  box-shadow: var(--shadow-elevated);
  border: 8px solid var(--md-white);
  background: var(--md-charcoal);
}

.primary-hero-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center top;
  animation: scaleSlow 8s ease-out forwards;
}

.portrait-caption-pill {
  position: absolute;
  bottom: 1.25rem;
  right: 1.25rem;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(8px);
  padding: 0.45rem 0.95rem;
  font-size: 0.7rem;
  font-weight: 500;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--md-burgundy);
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
}

.pill-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--md-burgundy);
}

.secondary-floating-card {
  position: absolute;
  left: 0;
  bottom: 2.2rem;
  width: 36%;
  max-width: 230px;
  background: var(--md-white);
  padding: 0.65rem;
  box-shadow: var(--shadow-elevated);
  cursor: pointer;
  transition: transform 0.4s var(--ease-luxury);
  z-index: 3;
}

.secondary-floating-card:hover {
  transform: translateY(-6px);
}

.floating-img-box {
  aspect-ratio: 3 / 4;
  overflow: hidden;
  background: var(--md-ivory);
  margin-bottom: 0.55rem;
}

.floating-img-box img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.floating-card-foot {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  padding: 0.15rem 0.25rem;
}

.floating-card-foot span {
  font-size: 0.58rem;
  letter-spacing: 0.18em;
  color: var(--md-text-muted);
}

.floating-card-foot strong {
  font-family: var(--font-serif);
  font-size: 0.95rem;
  color: var(--md-burgundy);
}

.hero-slider-controls {
  position: absolute;
  right: -0.5rem;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  flex-direction: column;
  gap: 1rem;
  z-index: 4;
}

.slide-dot-btn {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  background: rgba(255, 255, 255, 0.88);
  padding: 0.35rem 0.55rem;
  border: 1px solid var(--md-border);
}

.dot-num {
  font-family: var(--font-serif);
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--md-text-muted);
}

.slide-dot-btn.active .dot-num {
  color: var(--md-burgundy);
}

.dot-bar {
  width: 22px;
  height: 2px;
  background: var(--md-border);
  display: block;
  position: relative;
  overflow: hidden;
}

.dot-fill {
  position: absolute;
  inset: 0;
  background: var(--md-burgundy);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.3s ease;
}

.slide-dot-btn.active .dot-fill {
  transform: scaleX(1);
}

/* Marquee Ribbon */
.philosophy-marquee {
  background-color: var(--md-burgundy-dark);
  color: var(--md-blush);
  padding: 0.85rem 0;
  overflow: hidden;
  border-top: 1px solid rgba(255, 255, 255, 0.12);
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
}

.marquee-track {
  display: flex;
  width: max-content;
  animation: marqueeScroll 32s linear infinite;
}

.marquee-group {
  display: flex;
  align-items: center;
  gap: 2.2rem;
  padding-right: 2.2rem;
  font-size: 0.72rem;
  font-weight: 500;
  letter-spacing: 0.26em;
  white-space: nowrap;
}

.diamond {
  color: var(--md-white);
  font-style: normal;
  font-size: 0.65rem;
  opacity: 0.75;
}

@keyframes fadeUp {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes scaleSlow {
  from {
    transform: scale(1.06);
  }
  to {
    transform: scale(1);
  }
}

@media (max-width: 1024px) {
  .hero-stage {
    grid-template-columns: 1fr;
    padding-top: 2rem;
    min-height: auto;
  }
  .hero-visual-col {
    justify-content: center;
    padding-left: 0;
  }
  .primary-portrait-frame {
    width: 92%;
  }
}

@media (max-width: 640px) {
  .secondary-floating-card {
    width: 44%;
    bottom: 0.75rem;
  }
  .hero-pillars {
    flex-wrap: wrap;
    gap: 1rem;
  }
  .pillar-sep {
    display: none;
  }
}
</style>
