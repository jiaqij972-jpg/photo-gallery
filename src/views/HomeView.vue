<template>
  <main style="background: #f8f8f6; min-height: 100vh;">

    <!-- Hero -->
    <section class="relative flex flex-col items-center justify-center overflow-hidden" style="height: 100vh;">
      <div class="hero-bg absolute inset-0" style="background: linear-gradient(160deg, #f0f0ee 0%, #e8e8e4 50%, #f8f8f6 100%);"></div>

      <div ref="heroText" class="relative z-10 text-center px-6">
        <p
          v-motion
          :initial="{ opacity: 0, y: 20 }"
          :enter="{ opacity: 1, y: 0, transition: { delay: 200, duration: 800 } }"
          class="text-xs tracking-[0.5em] text-gray-400 uppercase mb-6"
        >攝影藝廊</p>

        <h1 class="overflow-hidden mb-8">
          <span
            v-motion
            :initial="{ opacity: 0, y: 80 }"
            :enter="{ opacity: 1, y: 0, transition: { delay: 400, duration: 1000, ease: [0.25, 0.46, 0.45, 0.94] } }"
            class="block font-light text-gray-900"
            style="font-size: clamp(3rem, 8vw, 7rem); letter-spacing: 0.15em; line-height: 1.1;"
          >LENS &amp;</span>
          <span
            v-motion
            :initial="{ opacity: 0, y: 80 }"
            :enter="{ opacity: 1, y: 0, transition: { delay: 550, duration: 1000, ease: [0.25, 0.46, 0.45, 0.94] } }"
            class="block font-light text-gray-400"
            style="font-size: clamp(3rem, 8vw, 7rem); letter-spacing: 0.15em; line-height: 1.1;"
          >LIGHT</span>
        </h1>

        <p
          v-motion
          :initial="{ opacity: 0 }"
          :enter="{ opacity: 1, transition: { delay: 900, duration: 800 } }"
          class="text-xs text-gray-400 tracking-[0.3em] mb-12"
        >每一張照片，都是一個故事</p>

        <div
          v-motion
          :initial="{ opacity: 0, y: 20 }"
          :enter="{ opacity: 1, y: 0, transition: { delay: 1100, duration: 600 } }"
        >
          <button @click="scrollToGallery" class="group relative text-xs tracking-[0.3em] uppercase text-gray-600 hover:text-gray-900 transition-colors">
            <span>進入藝廊</span>
            <span class="block mt-3 w-px h-12 bg-gray-300 mx-auto transition-all duration-700 group-hover:h-16 group-hover:bg-gray-900"></span>
          </button>
        </div>
      </div>

      <!-- Floating preview artworks -->
      <div class="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          v-for="(artwork, i) in previewArtworks"
          :key="artwork.id"
          class="absolute opacity-20"
          :style="floatStyle(i)"
        >
          <img :src="artwork.thumbnailUrl || artwork.imageUrl" class="object-cover rounded-sm artwork-frame" :style="`width: ${80 + i * 20}px; height: ${80 + i * 20}px;`" />
        </div>
      </div>
    </section>

    <!-- Gallery Wall -->
    <section ref="gallerySection" style="background: #f8f8f6; padding: 80px 0 120px;">

      <!-- Category Filter -->
      <div
        v-motion
        :initial="{ opacity: 0, y: 20 }"
        :visibleOnce="{ opacity: 1, y: 0, transition: { duration: 600 } }"
        class="flex gap-4 justify-center mb-20 flex-wrap px-6"
      >
        <button
          v-for="cat in categories"
          :key="cat"
          @click="selectCategory(cat)"
          :class="[
            'relative text-xs tracking-[0.25em] uppercase pb-1 transition-colors duration-300',
            selectedCategory === cat ? 'text-gray-900' : 'text-gray-400 hover:text-gray-700'
          ]"
        >
          {{ cat }}
          <span
            class="absolute bottom-0 left-0 h-px bg-gray-900 transition-all duration-400"
            :style="{ width: selectedCategory === cat ? '100%' : '0%' }"
          ></span>
        </button>
      </div>

      <!-- Loading -->
      <div v-if="store.loading" class="flex justify-center py-24">
        <div class="relative w-12 h-12">
          <div class="absolute inset-0 border border-gray-300 rounded-full animate-ping opacity-30"></div>
          <div class="absolute inset-2 border border-gray-600 rounded-full animate-spin border-t-transparent"></div>
        </div>
      </div>

      <!-- Empty -->
      <div v-else-if="filtered.length === 0" class="text-center py-24">
        <p class="text-gray-300 text-xs tracking-widest uppercase">目前尚無作品</p>
      </div>

      <!-- Gallery Wall Layout -->
      <div v-else class="gallery-wall px-6 lg:px-16">
        <!-- Row 1: large left, small right stack -->
        <div v-if="filtered.length >= 1" class="gallery-row gallery-row--a mb-16">
          <ArtworkCard :artwork="filtered[0]" size="large" :delay="0" />
          <div class="gallery-stack">
            <ArtworkCard v-if="filtered[1]" :artwork="filtered[1]" size="small" :delay="100" />
            <ArtworkCard v-if="filtered[2]" :artwork="filtered[2]" size="small" :delay="200" />
          </div>
        </div>

        <!-- Row 2: three equal -->
        <div v-if="filtered.length >= 4" class="gallery-row gallery-row--b mb-16">
          <ArtworkCard v-for="(a, i) in filtered.slice(3, 6)" :key="a.id" :artwork="a" size="medium" :delay="i * 100" />
        </div>

        <!-- Row 3: small left stack, large right -->
        <div v-if="filtered.length >= 7" class="gallery-row gallery-row--a mb-16">
          <div class="gallery-stack">
            <ArtworkCard v-if="filtered[6]" :artwork="filtered[6]" size="small" :delay="0" />
            <ArtworkCard v-if="filtered[7]" :artwork="filtered[7]" size="small" :delay="100" />
          </div>
          <ArtworkCard v-if="filtered[8]" :artwork="filtered[8]" size="large" :delay="150" />
        </div>

        <!-- Remaining: three equal grids -->
        <div v-if="filtered.length >= 9" class="gallery-row gallery-row--b">
          <ArtworkCard v-for="(a, i) in filtered.slice(9)" :key="a.id" :artwork="a" size="medium" :delay="i * 80" />
        </div>
      </div>
    </section>

    <!-- Footer -->
    <footer class="py-16 text-center border-t border-gray-100" style="background: #f8f8f6;">
      <p class="text-xs tracking-[0.4em] text-gray-300 uppercase">Gallery · 攝影藝廊</p>
    </footer>
  </main>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useArtworksStore } from '@/stores/artworks'
import ArtworkCard from '@/components/ArtworkCard.vue'

const store = useArtworksStore()
const gallerySection = ref(null)
const selectedCategory = ref('全部')

const categories = computed(() => {
  const cats = [...new Set(store.artworks.map((a) => a.category).filter(Boolean))]
  return ['全部', ...cats]
})

const filtered = computed(() =>
  selectedCategory.value === '全部'
    ? store.artworks.filter((a) => a.inStock)
    : store.artworks.filter((a) => a.inStock && a.category === selectedCategory.value)
)

const previewArtworks = computed(() => store.artworks.slice(0, 4))

function scrollToGallery() {
  gallerySection.value?.scrollIntoView({ behavior: 'smooth' })
}

function selectCategory(cat) {
  selectedCategory.value = cat
}

function floatStyle(i) {
  const positions = [
    { top: '15%', left: '5%', rotate: '-8deg' },
    { top: '60%', left: '8%', rotate: '5deg' },
    { top: '20%', right: '6%', rotate: '6deg' },
    { top: '65%', right: '5%', rotate: '-4deg' },
  ]
  const p = positions[i] || {}
  return { ...p, transform: `rotate(${p.rotate})`, transition: 'transform 0.5s ease' }
}

onMounted(() => store.fetchAll())
</script>

<style scoped>
.gallery-wall { max-width: 1400px; margin: 0 auto; }

.gallery-row { display: flex; gap: 2rem; align-items: center; }
.gallery-row--a { justify-content: space-between; }
.gallery-row--b { justify-content: center; flex-wrap: wrap; }

.gallery-stack { display: flex; flex-direction: column; gap: 1.5rem; flex: 1; }

@media (max-width: 768px) {
  .gallery-row { flex-direction: column; }
  .gallery-stack { flex-direction: row; }
}
</style>
