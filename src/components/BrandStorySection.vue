<template>
  <section class="brand-story-section" id="story">
    <!-- Part 1: Editorial Split Story & Sunlit Monogram Wall -->
    <div class="container story-hero-grid">
      <div class="story-visual-stack">
        <div class="logo-wall-frame">
          <img
            :src="brandInfo.images.logoWall"
            alt="Maison de MD Signature Monogram"
            class="logo-wall-img"
          />
          <div class="wall-tag">OFFICIAL ATELIER INSIGNIA</div>
        </div>

        <div class="editorial-inset-frame">
          <img
            src="/images/editorial/monochrome-hairband-closeup.jpg"
            alt="Maison de MD 3D Tonal Embroidery Detail"
          />
          <span class="inset-caption">Attention to Detail • Quiet Luxury</span>
        </div>
      </div>

      <div class="story-copy-col">
        <span class="eyebrow">THE HOUSE OF MAISON DE MD</span>
        <h2 class="section-title">
          Style Beyond <em>Seasons.</em>
        </h2>

        <div class="story-paragraphs">
          <p
            v-for="(para, index) in brandInfo.storyParagraphs"
            :key="index"
            :class="{ 'lead-paragraph': index === 0 }"
          >
            {{ para }}
          </p>
        </div>

        <div class="story-signature-line">
          <span class="sig-dash"></span>
          <strong>{{ brandInfo.closingSignoff }}</strong>
        </div>

        <!-- Mission & Vision Architectural Cards -->
        <div class="mission-vision-grid">
          <div class="mv-card">
            <span class="mv-eyebrow">01 / OUR BRAND MISSION</span>
            <h3>Inspiring Confidence &amp; Individuality</h3>
            <p>{{ brandInfo.mission }}</p>
          </div>

          <div class="mv-card">
            <span class="mv-eyebrow">02 / OUR BRAND VISION</span>
            <h3>Distinctive Identity &amp; Timeless Style</h3>
            <p>{{ brandInfo.vision }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Part 2: Our Brand Identity & Palette Atelier -->
    <div class="identity-band">
      <div class="container">
        <div class="identity-header">
          <div>
            <span class="eyebrow">ATELIER SPECIFICATIONS</span>
            <h3 class="section-title">Our Brand <em>Identity</em></h3>
          </div>
          <p class="identity-sub">
            Rooted in simplicity, sophistication and attention to detail—celebrating quiet luxury, feminine elegance and modern fashion.
          </p>
        </div>

        <div class="identity-specs-grid">
          <div class="id-spec-item">
            <span class="id-label">Brand Name</span>
            <strong class="id-val">{{ brandInfo.displayName }}</strong>
          </div>
          <div class="id-spec-item">
            <span class="id-label">Industry</span>
            <strong class="id-val">{{ brandInfo.industry }}</strong>
          </div>
          <div class="id-spec-item">
            <span class="id-label">Brand Personality</span>
            <strong class="id-val">{{ brandInfo.personality }}</strong>
          </div>
          <div class="id-spec-item">
            <span class="id-label">Brand Colours</span>
            <strong class="id-val">{{ brandInfo.colorsLabel }}</strong>
          </div>
          <div class="id-spec-item">
            <span class="id-label">Brand Tagline</span>
            <strong class="id-val">“{{ brandInfo.tagline }}”</strong>
          </div>
          <div class="id-spec-item">
            <span class="id-label">Instagram &amp; Concierge</span>
            <strong class="id-val">
              <a :href="brandInfo.instagramUrl" target="_blank" rel="noopener">{{ brandInfo.instagram }}</a>
              • {{ brandInfo.phone }}
            </strong>
          </div>
        </div>

        <!-- Signature 3-Colour Swatch Cards (White, Blush Pink, Burgundy) -->
        <div class="palette-trio">
          <div
            v-for="swatch in brandInfo.brandColors"
            :key="swatch.name"
            class="palette-swatch-card"
            :style="{
              backgroundColor: swatch.hex,
              color: swatch.textColor,
              borderColor: swatch.border
            }"
          >
            <div class="swatch-top">
              <span class="swatch-role">{{ swatch.role }}</span>
              <span class="swatch-hex">{{ swatch.hex }}</span>
            </div>
            <h4 class="swatch-title">{{ swatch.name }}</h4>
          </div>
        </div>
      </div>
    </div>

    <!-- Part 3: The Luxury Unboxing & Packaging Experience -->
    <div class="unboxing-section" id="packaging">
      <div class="container unboxing-grid">
        <div class="unboxing-copy">
          <span class="eyebrow">THE UNBOXING RITUAL</span>
          <h3 class="section-title">
            Stay Elegant, <em>Always.</em> ♥
          </h3>
          <p class="unboxing-text">
            Every Maison de MD order is thoughtfully presented in our signature cream-and-burgundy ribboned boutique bag accompanied by our blush pink keepsake Thank You card. Whether you are gifting a sister, a loved one, or yourself, every detail is designed to feel unforgettable.
          </p>

          <blockquote class="thankyou-quote">
            “Thank You for choosing Maison de MD ♥ Your support means the world to us, and we’re so grateful to have you as part of our journey. Stay elegant, always. ♥”
          </blockquote>

          <div class="unboxing-actions">
            <a href="#boutique" class="btn-luxury">Curate Your Gift Bag</a>
            <a
              :href="`https://wa.me/${brandInfo.whatsappNumber}?text=${encodeURIComponent('Hello Maison de MD! ♥ I would like to inquire about a gift order.')}`"
              target="_blank"
              rel="noopener"
              class="btn-luxury-outline"
            >
              Request Custom Gift Note
            </a>
          </div>
        </div>

        <div class="unboxing-visuals">
          <div class="unboxing-card-primary">
            <img
              :src="brandInfo.images.thankYouCard"
              alt="Maison de MD Official Thank You Card"
            />
          </div>
          <div class="unboxing-card-secondary">
            <img
              :src="brandInfo.images.packagingBag"
              alt="Maison de MD Luxury Shopping Bag and Hair Bands"
            />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { useStore } from '../data/useStore.js'

const { brandInfo } = useStore()
</script>

<style scoped>
.brand-story-section {
  padding-top: 6.5rem;
  background-color: var(--md-white);
}

.story-hero-grid {
  display: grid;
  grid-template-columns: 1fr 1.15fr;
  gap: 4.5rem;
  align-items: center;
  padding-bottom: 6rem;
}

.story-visual-stack {
  position: relative;
  padding-bottom: 3rem;
}

.logo-wall-frame {
  position: relative;
  width: 86%;
  aspect-ratio: 3 / 4;
  overflow: hidden;
  box-shadow: var(--shadow-elevated);
  border: 1px solid var(--md-border);
}

.logo-wall-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.wall-tag {
  position: absolute;
  top: 1rem;
  left: 1rem;
  background: var(--md-burgundy);
  color: var(--md-white);
  font-size: 0.6rem;
  letter-spacing: 0.2em;
  padding: 0.3rem 0.75rem;
}

.editorial-inset-frame {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 52%;
  aspect-ratio: 4 / 5;
  background: var(--md-white);
  padding: 0.65rem;
  box-shadow: var(--shadow-elevated);
}

.editorial-inset-frame img {
  width: 100%;
  height: calc(100% - 26px);
  object-fit: cover;
}

.inset-caption {
  display: block;
  text-align: center;
  font-size: 0.65rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--md-burgundy);
  padding-top: 0.35rem;
}

.story-copy-col .section-title {
  margin: 0.5rem 0 1.5rem;
}

.story-paragraphs {
  display: flex;
  flex-direction: column;
  gap: 1.05rem;
  color: var(--md-text-muted);
  font-size: 0.98rem;
  line-height: 1.78;
}

.story-paragraphs .lead-paragraph {
  font-family: var(--font-serif);
  font-size: 1.45rem;
  line-height: 1.45;
  color: var(--md-charcoal);
}

.story-signature-line {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin: 1.75rem 0 2.25rem;
  font-family: var(--font-serif);
  font-style: italic;
  font-size: 1.35rem;
  color: var(--md-burgundy);
}

.sig-dash {
  width: 40px;
  height: 1px;
  background: var(--md-burgundy);
}

.mission-vision-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.25rem;
}

.mv-card {
  background: var(--md-blush-light);
  border: 1px solid var(--md-border);
  padding: 1.5rem;
}

.mv-eyebrow {
  font-size: 0.64rem;
  font-weight: 600;
  letter-spacing: 0.2em;
  color: var(--md-burgundy);
  display: block;
  margin-bottom: 0.45rem;
}

.mv-card h3 {
  font-family: var(--font-serif);
  font-size: 1.35rem;
  font-weight: 600;
  color: var(--md-charcoal);
  margin-bottom: 0.5rem;
}

.mv-card p {
  font-size: 0.88rem;
  color: var(--md-text-muted);
  line-height: 1.65;
}

/* Identity Band */
.identity-band {
  background: var(--md-ivory);
  padding: 5.5rem 0;
  border-top: 1px solid var(--md-border);
  border-bottom: 1px solid var(--md-border);
}

.identity-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 1.5rem;
  margin-bottom: 2.75rem;
}

.identity-sub {
  max-width: 460px;
  font-size: 0.94rem;
  color: var(--md-text-muted);
}

.identity-specs-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  background: var(--md-white);
  border: 1px solid var(--md-border);
  margin-bottom: 2.25rem;
}

.id-spec-item {
  padding: 1.5rem 1.75rem;
  border-right: 1px solid var(--md-border);
  border-bottom: 1px solid var(--md-border);
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.id-label {
  font-size: 0.68rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--md-text-muted);
}

.id-val {
  font-family: var(--font-serif);
  font-size: 1.28rem;
  font-weight: 600;
  color: var(--md-burgundy);
}

.palette-trio {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.5rem;
}

.palette-swatch-card {
  padding: 2rem;
  border: 1px solid;
  min-height: 150px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  transition: transform 0.35s ease;
}

.palette-swatch-card:hover {
  transform: translateY(-4px);
}

.swatch-top {
  display: flex;
  justify-content: space-between;
  font-size: 0.7rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  opacity: 0.85;
}

.swatch-title {
  font-family: var(--font-serif);
  font-size: 1.75rem;
  font-weight: 500;
}

/* Unboxing Section */
.unboxing-section {
  padding: 6rem 0;
  background: linear-gradient(180deg, var(--md-white) 0%, var(--md-blush-light) 100%);
}

.unboxing-grid {
  display: grid;
  grid-template-columns: 1.05fr 1.15fr;
  gap: 3.5rem;
  align-items: center;
}

.unboxing-copy .section-title {
  margin: 0.5rem 0 1.25rem;
}

.unboxing-text {
  font-size: 0.98rem;
  color: var(--md-text-muted);
  line-height: 1.75;
  margin-bottom: 1.5rem;
}

.thankyou-quote {
  font-family: var(--font-serif);
  font-style: italic;
  font-size: 1.25rem;
  color: var(--md-burgundy);
  background: var(--md-white);
  padding: 1.35rem 1.5rem;
  border-left: 3px solid var(--md-burgundy);
  margin-bottom: 2rem;
  box-shadow: var(--shadow-soft);
}

.unboxing-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

.unboxing-visuals {
  display: grid;
  grid-template-columns: 1.25fr 0.9fr;
  gap: 1.25rem;
  align-items: center;
}

.unboxing-card-primary,
.unboxing-card-secondary {
  background: var(--md-white);
  padding: 0.65rem;
  box-shadow: var(--shadow-elevated);
}

.unboxing-card-primary img,
.unboxing-card-secondary img {
  width: 100%;
  height: auto;
  object-fit: cover;
}

@media (max-width: 980px) {
  .story-hero-grid,
  .unboxing-grid {
    grid-template-columns: 1fr;
  }
  .identity-specs-grid,
  .palette-trio {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 600px) {
  .mission-vision-grid,
  .unboxing-visuals {
    grid-template-columns: 1fr;
  }
}
</style>
