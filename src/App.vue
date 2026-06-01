<template>
  <div class="min-h-screen" style="background: #f8f8f6;">

    <!-- Custom Cursor -->
    <div ref="cursorOuter" class="custom-cursor fixed w-8 h-8 border border-gray-900 rounded-full pointer-events-none transition-transform duration-300" style="top:-16px;left:-16px;"></div>
    <div ref="cursorInner" class="custom-cursor fixed w-1.5 h-1.5 bg-gray-900 rounded-full pointer-events-none" style="top:-3px;left:-3px;"></div>

    <!-- Navbar -->
    <nav
      ref="navbar"
      class="fixed top-0 left-0 right-0 z-50 transition-all duration-500"
      :class="scrolled ? 'bg-white/95 backdrop-blur-md border-b border-gray-100' : 'bg-transparent'"
    >
      <div class="max-w-7xl mx-auto px-6 lg:px-12">
        <div class="flex justify-between items-center h-16">
          <RouterLink to="/" class="font-light tracking-[0.3em] text-sm text-gray-900 nav-link">
            GALLERY
          </RouterLink>
          <div class="flex items-center gap-8">
            <RouterLink to="/" class="nav-link text-xs tracking-widest text-gray-500 hover:text-gray-900 transition-colors uppercase">作品</RouterLink>
            <RouterLink to="/cart" class="nav-link relative text-xs tracking-widest text-gray-500 hover:text-gray-900 transition-colors uppercase">
              購物車
              <span v-if="cartStore.itemCount > 0"
                class="absolute -top-2 -right-4 bg-gray-900 text-white text-[9px] rounded-full w-4 h-4 flex items-center justify-center">
                {{ cartStore.itemCount }}
              </span>
            </RouterLink>
            <template v-if="authStore.isLoggedIn">
              <RouterLink v-if="authStore.isAdmin" to="/admin" class="nav-link text-xs tracking-widest text-gray-500 hover:text-gray-900 transition-colors uppercase">後台</RouterLink>
              <RouterLink to="/profile" class="nav-link text-xs tracking-widest text-gray-500 hover:text-gray-900 transition-colors uppercase">訂單</RouterLink>
              <button @click="authStore.logout()" class="nav-link text-xs tracking-widest text-gray-300 hover:text-gray-600 transition-colors uppercase">登出</button>
            </template>
            <RouterLink v-else to="/login" class="nav-link text-xs tracking-widest text-gray-500 hover:text-gray-900 transition-colors uppercase">登入</RouterLink>
          </div>
        </div>
      </div>
    </nav>

    <!-- Page Content with transition -->
    <RouterView v-slot="{ Component, route }">
      <Transition name="page" mode="out-in">
        <component :is="Component" :key="route.path" />
      </Transition>
    </RouterView>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useCartStore } from '@/stores/cart'
import gsap from 'gsap'

const authStore = useAuthStore()
const cartStore = useCartStore()

const cursorOuter = ref(null)
const cursorInner = ref(null)
const scrolled = ref(false)
let mouseX = 0, mouseY = 0
let outerX = 0, outerY = 0
let raf = null

function onMouseMove(e) {
  mouseX = e.clientX
  mouseY = e.clientY
  gsap.to(cursorInner.value, { x: mouseX - 3, y: mouseY - 3, duration: 0 })
}

function animateCursor() {
  outerX += (mouseX - outerX) * 0.12
  outerY += (mouseY - outerY) * 0.12
  if (cursorOuter.value) {
    cursorOuter.value.style.transform = `translate(${outerX - 16}px, ${outerY - 16}px)`
  }
  raf = requestAnimationFrame(animateCursor)
}

function onScroll() {
  scrolled.value = window.scrollY > 20
}

// Cursor expand on hoverable elements
function onMouseEnterLink() {
  gsap.to(cursorOuter.value, { scale: 2.5, duration: 0.3, ease: 'power2.out' })
  gsap.to(cursorInner.value, { scale: 0, duration: 0.2 })
}
function onMouseLeaveLink() {
  gsap.to(cursorOuter.value, { scale: 1, duration: 0.3, ease: 'power2.out' })
  gsap.to(cursorInner.value, { scale: 1, duration: 0.2 })
}

onMounted(async () => {
  await authStore.init()
  window.addEventListener('mousemove', onMouseMove)
  window.addEventListener('scroll', onScroll)
  animateCursor()

  document.addEventListener('mouseover', (e) => {
    if (e.target.closest('a, button, [role="button"]')) onMouseEnterLink()
  })
  document.addEventListener('mouseout', (e) => {
    if (e.target.closest('a, button, [role="button"]')) onMouseLeaveLink()
  })
})

onUnmounted(() => {
  window.removeEventListener('mousemove', onMouseMove)
  window.removeEventListener('scroll', onScroll)
  cancelAnimationFrame(raf)
})
</script>

<style scoped>
.nav-link {
  position: relative;
}
.nav-link::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 0;
  height: 1px;
  background: #1a1a1a;
  transition: width 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}
.nav-link:hover::after {
  width: 100%;
}
</style>
