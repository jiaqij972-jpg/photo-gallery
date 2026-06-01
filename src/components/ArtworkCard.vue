<template>
  <RouterLink
    :to="`/artwork/${artwork.id}`"
    class="artwork-card block relative"
    :class="sizeClass"
    ref="cardRef"
    @mouseenter="onEnter"
    @mouseleave="onLeave"
    @mousemove="onMove"
  >
    <!-- Frame with hanging shadow -->
    <div class="artwork-frame-wrap relative" ref="frameRef">
      <!-- Top wire hint -->
      <div class="wire absolute left-1/2 -translate-x-1/2 -top-6 w-px bg-gray-300 opacity-0 transition-opacity duration-500" style="height: 24px;"></div>

      <!-- Image frame -->
      <div
        class="relative overflow-hidden bg-gray-100"
        style="box-shadow: var(--shadow-hanging); transition: box-shadow 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94);"
        ref="imageWrap"
      >
        <img
          :src="artwork.thumbnailUrl || artwork.imageUrl || 'https://placehold.co/800x800/ebebeb/bbb?text='"
          :alt="artwork.title"
          class="artwork-img w-full h-full object-cover"
          style="transition: transform 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);"
          ref="imgRef"
          loading="lazy"
        />

        <!-- Overlay on hover -->
        <div
          class="absolute inset-0 flex items-end p-5 opacity-0 transition-opacity duration-400"
          style="background: linear-gradient(to top, rgba(0,0,0,0.55) 0%, transparent 60%);"
          ref="overlay"
        >
          <div class="text-white">
            <p class="text-xs tracking-[0.3em] uppercase opacity-70 mb-1">{{ artwork.category }}</p>
            <p class="text-sm font-light tracking-wide">{{ artwork.title }}</p>
            <p class="text-xs mt-1 opacity-80">NT$ {{ artwork.price.toLocaleString() }}</p>
          </div>
        </div>
      </div>

      <!-- Ground shadow (depth illusion) -->
      <div
        class="ground-shadow absolute left-4 right-4 bottom-0 translate-y-3 opacity-0 transition-all duration-700 rounded-full"
        style="height: 16px; background: radial-gradient(ellipse, rgba(0,0,0,0.18) 0%, transparent 70%); filter: blur(4px);"
        ref="groundShadow"
      ></div>
    </div>

    <!-- Label below (visible when not hovering) -->
    <div class="mt-4 flex justify-between items-end px-1" ref="label">
      <div>
        <p class="text-xs font-medium text-gray-800 tracking-wide">{{ artwork.title }}</p>
        <p class="text-[10px] text-gray-400 mt-0.5 tracking-widest uppercase">{{ artwork.category }}</p>
      </div>
      <p class="text-xs text-gray-600 tabular-nums">NT$ {{ artwork.price.toLocaleString() }}</p>
    </div>
  </RouterLink>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const props = defineProps({
  artwork: { type: Object, required: true },
  size: { type: String, default: 'medium' }, // large | medium | small
  delay: { type: Number, default: 0 },
})

const sizeClass = {
  large: 'artwork-large',
  medium: 'artwork-medium',
  small: 'artwork-small',
}[props.size] || 'artwork-medium'

const cardRef = ref(null)
const frameRef = ref(null)
const imageWrap = ref(null)
const imgRef = ref(null)
const overlay = ref(null)
const groundShadow = ref(null)
const label = ref(null)

onMounted(() => {
  // Scroll-triggered entrance
  gsap.fromTo(
    cardRef.value,
    { opacity: 0, y: 60 },
    {
      opacity: 1,
      y: 0,
      duration: 1.0,
      delay: props.delay / 1000,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: cardRef.value,
        start: 'top 88%',
        once: true,
      },
    }
  )
})

function onEnter() {
  gsap.to(imageWrap.value, {
    boxShadow: 'var(--shadow-hover)',
    y: -8,
    duration: 0.6,
    ease: 'power2.out',
  })
  gsap.to(imgRef.value, { scale: 1.04, duration: 0.8, ease: 'power2.out' })
  gsap.to(overlay.value, { opacity: 1, duration: 0.4 })
  gsap.to(groundShadow.value, { opacity: 1, scaleX: 1.1, duration: 0.6, ease: 'power2.out' })
  gsap.to(frameRef.value.querySelector('.wire'), { opacity: 1, duration: 0.4 })
  gsap.to(label.value, { opacity: 0.4, duration: 0.3 })
}

function onLeave() {
  gsap.to(imageWrap.value, {
    boxShadow: 'var(--shadow-hanging)',
    y: 0,
    rotateX: 0,
    rotateY: 0,
    duration: 0.6,
    ease: 'power2.out',
  })
  gsap.to(imgRef.value, { scale: 1, duration: 0.8, ease: 'power2.out' })
  gsap.to(overlay.value, { opacity: 0, duration: 0.4 })
  gsap.to(groundShadow.value, { opacity: 0, scaleX: 1, duration: 0.4 })
  gsap.to(frameRef.value.querySelector('.wire'), { opacity: 0, duration: 0.3 })
  gsap.to(label.value, { opacity: 1, duration: 0.3 })
}

function onMove(e) {
  const rect = imageWrap.value.getBoundingClientRect()
  const cx = rect.left + rect.width / 2
  const cy = rect.top + rect.height / 2
  const dx = (e.clientX - cx) / rect.width
  const dy = (e.clientY - cy) / rect.height

  gsap.to(imageWrap.value, {
    rotateY: dx * 6,
    rotateX: -dy * 4,
    duration: 0.4,
    ease: 'power2.out',
    transformPerspective: 800,
  })
}
</script>

<style scoped>
.artwork-card {
  opacity: 0; /* set by gsap */
}

.artwork-large  { flex: 2; min-width: 280px; max-width: 600px; }
.artwork-medium { flex: 1; min-width: 200px; max-width: 380px; }
.artwork-small  { flex: 1; min-width: 160px; max-width: 280px; }

.artwork-large  .artwork-img { aspect-ratio: 4/5; }
.artwork-medium .artwork-img { aspect-ratio: 1/1; }
.artwork-small  .artwork-img { aspect-ratio: 3/4; }

.artwork-frame-wrap {
  transform-style: preserve-3d;
}
</style>
