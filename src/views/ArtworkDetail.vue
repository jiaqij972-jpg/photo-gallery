<template>
  <main style="background: #f8f8f6; min-height: 100vh; padding-top: 64px;">

    <!-- Loading -->
    <div v-if="loading" class="flex items-center justify-center" style="height: calc(100vh - 64px);">
      <div class="relative w-12 h-12">
        <div class="absolute inset-0 border border-gray-200 rounded-full animate-ping opacity-40"></div>
        <div class="absolute inset-2 border border-gray-500 rounded-full animate-spin border-t-transparent"></div>
      </div>
    </div>

    <!-- Not found -->
    <div v-else-if="!artwork" class="flex flex-col items-center justify-center text-center" style="height: calc(100vh - 64px);">
      <p class="text-gray-300 text-xs tracking-[0.4em] uppercase mb-6">找不到此作品</p>
      <RouterLink to="/" class="text-xs tracking-widest text-gray-500 hover:text-gray-900 uppercase transition-colors">← 返回藝廊</RouterLink>
    </div>

    <!-- Artwork Detail -->
    <div v-else>
      <!-- Full-screen image section -->
      <section class="relative flex items-center justify-center overflow-hidden" style="min-height: 90vh; padding: 60px 40px;">
        <!-- Ambient light effect -->
        <div class="absolute inset-0 pointer-events-none" style="background: radial-gradient(ellipse 70% 60% at 50% 40%, rgba(255,255,255,0.6) 0%, transparent 70%);"></div>

        <!-- Artwork on wall -->
        <div ref="artworkEl" class="relative" style="opacity: 0;">
          <!-- Wire -->
          <div class="absolute left-1/2 -translate-x-1/2 -top-10 flex flex-col items-center opacity-30">
            <div class="w-px bg-gray-400" style="height: 40px;"></div>
          </div>

          <!-- The Painting -->
          <div
            ref="frameEl"
            class="relative bg-white"
            style="padding: 12px; box-shadow: var(--shadow-hanging);"
            @mousemove="onFrameMove"
            @mouseleave="onFrameLeave"
          >
            <img
              :src="artwork.imageUrl || 'https://placehold.co/900x700/ebebeb/bbb?text='"
              :alt="artwork.title"
              ref="imgEl"
              style="display: block; max-height: 72vh; max-width: 80vw; width: auto; height: auto; object-fit: contain;"
            />
          </div>

          <!-- Ground shadow -->
          <div class="absolute left-8 right-8 bottom-0 translate-y-4 rounded-full opacity-20" style="height: 20px; background: radial-gradient(ellipse, rgba(0,0,0,0.5) 0%, transparent 70%); filter: blur(6px);"></div>
        </div>
      </section>

      <!-- Info Panel -->
      <section ref="infoEl" style="opacity: 0; background: white; border-top: 1px solid #ebebeb;">
        <div class="max-w-4xl mx-auto px-8 py-16 grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          <!-- Left: meta -->
          <div>
            <p class="text-[10px] tracking-[0.5em] text-gray-300 uppercase mb-4">{{ artwork.category }}</p>
            <h1 class="font-light text-gray-900 mb-6" style="font-size: clamp(1.8rem, 4vw, 3rem); letter-spacing: 0.05em; line-height: 1.2;">{{ artwork.title }}</h1>
            <div class="w-8 h-px bg-gray-200 mb-6"></div>
            <p class="text-sm text-gray-500 leading-loose">{{ artwork.description }}</p>
          </div>

          <!-- Right: purchase -->
          <div class="lg:pt-12">
            <p class="text-[10px] tracking-[0.4em] text-gray-300 uppercase mb-3">售價</p>
            <p class="text-4xl font-light text-gray-900 mb-8" style="letter-spacing: 0.05em;">
              NT$ {{ artwork.price.toLocaleString() }}
            </p>

            <div v-if="!artwork.inStock">
              <p class="text-xs tracking-widest text-gray-300 uppercase py-4 border border-gray-100 text-center">此作品已售出</p>
            </div>

            <div v-else>
              <button
                @click="addToCart"
                ref="cartBtn"
                class="w-full relative overflow-hidden text-xs tracking-[0.3em] uppercase py-4 border transition-colors duration-500"
                :class="added ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-900 border-gray-900 hover:bg-gray-900 hover:text-white'"
              >
                <span class="relative z-10">{{ added ? '✓ 已加入購物車' : '加入購物車' }}</span>
                <span ref="btnRipple" class="absolute inset-0 scale-0 rounded-full bg-gray-200 transition-transform duration-500 origin-center"></span>
              </button>

              <RouterLink to="/cart" class="mt-4 block text-center text-xs tracking-widest text-gray-400 hover:text-gray-700 uppercase transition-colors">
                前往購物車
              </RouterLink>
            </div>

            <div class="mt-12 pt-8 border-t border-gray-100">
              <RouterLink to="/" class="flex items-center gap-3 text-xs tracking-widest text-gray-400 hover:text-gray-700 uppercase transition-colors group">
                <span class="block w-6 h-px bg-gray-300 transition-all duration-300 group-hover:w-10 group-hover:bg-gray-700"></span>
                返回藝廊
              </RouterLink>
            </div>
          </div>
        </div>
      </section>
    </div>
  </main>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useArtworksStore } from '@/stores/artworks'
import { useCartStore } from '@/stores/cart'
import gsap from 'gsap'

const route = useRoute()
const artworksStore = useArtworksStore()
const cartStore = useCartStore()

const artwork = ref(null)
const loading = ref(true)
const added = ref(false)

const artworkEl = ref(null)
const frameEl = ref(null)
const imgEl = ref(null)
const infoEl = ref(null)

onMounted(async () => {
  artwork.value = await artworksStore.fetchOne(route.params.id)
  loading.value = false

  if (artwork.value) {
    await nextTick()
    // Artwork enters like walking into a gallery room
    gsap.fromTo(artworkEl.value,
      { opacity: 0, scale: 0.88, y: 40 },
      { opacity: 1, scale: 1, y: 0, duration: 1.2, ease: 'power3.out', delay: 0.1 }
    )
    gsap.fromTo(infoEl.value,
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out', delay: 0.6 }
    )
  }
})

import { nextTick } from 'vue'

function onFrameMove(e) {
  const rect = frameEl.value.getBoundingClientRect()
  const cx = rect.left + rect.width / 2
  const cy = rect.top + rect.height / 2
  const dx = (e.clientX - cx) / rect.width
  const dy = (e.clientY - cy) / rect.height

  gsap.to(frameEl.value, {
    rotateY: dx * 5,
    rotateX: -dy * 3,
    duration: 0.5,
    ease: 'power2.out',
    transformPerspective: 1200,
    boxShadow: 'var(--shadow-hover)',
  })
}

function onFrameLeave() {
  gsap.to(frameEl.value, {
    rotateY: 0,
    rotateX: 0,
    duration: 0.8,
    ease: 'power3.out',
    boxShadow: 'var(--shadow-hanging)',
  })
}

function addToCart() {
  cartStore.addItem(artwork.value)
  added.value = true
  setTimeout(() => (added.value = false), 2500)
}
</script>
