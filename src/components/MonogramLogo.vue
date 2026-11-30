<template>
  <div class="md-logo-lockup" :class="[`theme-${theme}`, `size-${size}`]">
    <div class="md-split-monogram" aria-hidden="true">
      <span class="monogram-top">MD</span>
      <span class="monogram-band">Maison de MD</span>
      <span class="monogram-bottom">MD</span>
    </div>
    <span v-if="showTagline" class="md-logo-tagline">Style Beyond Seasons.</span>
  </div>
</template>

<script setup>
defineProps({
  theme: {
    type: String,
    default: 'burgundy' // 'burgundy' | 'dark' | 'light'
  },
  size: {
    type: String,
    default: 'md' // 'sm' | 'md' | 'lg'
  },
  showTagline: {
    type: Boolean,
    default: false
  }
})
</script>

<style scoped>
.md-logo-lockup {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  user-select: none;
  line-height: 1;
}

.md-split-monogram {
  position: relative;
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-family: var(--font-serif);
}

.monogram-top,
.monogram-bottom {
  font-family: var(--font-serif);
  font-weight: 700;
  font-size: 3.1rem;
  letter-spacing: -0.05em;
  line-height: 0.78;
  display: block;
  transform: scaleX(1.18);
}

.monogram-top {
  clip-path: inset(0 0 47% 0);
  margin-bottom: -1.45rem;
}

.monogram-bottom {
  clip-path: inset(53% 0 0 0);
  margin-top: -1.45rem;
}

.monogram-band {
  position: relative;
  z-index: 2;
  font-family: var(--font-serif);
  font-weight: 500;
  font-size: 0.96rem;
  letter-spacing: 0.04em;
  padding: 0.06rem 0.35rem;
  white-space: nowrap;
}

.md-logo-tagline {
  font-family: var(--font-serif);
  font-style: italic;
  font-size: 0.74rem;
  letter-spacing: 0.08em;
  margin-top: 0.28rem;
  opacity: 0.85;
}

/* Sizes */
.size-sm .monogram-top,
.size-sm .monogram-bottom {
  font-size: 2.3rem;
}
.size-sm .monogram-top {
  margin-bottom: -1.08rem;
}
.size-sm .monogram-bottom {
  margin-top: -1.08rem;
}
.size-sm .monogram-band {
  font-size: 0.74rem;
}

.size-lg .monogram-top,
.size-lg .monogram-bottom {
  font-size: 4.4rem;
}
.size-lg .monogram-top {
  margin-bottom: -2.05rem;
}
.size-lg .monogram-bottom {
  margin-top: -2.05rem;
}
.size-lg .monogram-band {
  font-size: 1.32rem;
}

/* Themes */
.theme-burgundy {
  color: var(--md-burgundy);
}
.theme-dark {
  color: var(--md-charcoal);
}
.theme-light {
  color: var(--md-white);
}
</style>
