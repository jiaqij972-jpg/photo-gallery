<template>
  <main class="max-w-lg mx-auto px-4 py-24 text-center">
    <div class="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
      <svg class="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M5 13l4 4L19 7" />
      </svg>
    </div>
    <h1 class="text-2xl font-light tracking-widest text-gray-900 mb-3">訂單成立</h1>
    <p class="text-gray-500 text-sm mb-2">感謝您的購買，我們將盡快為您出貨。</p>
    <p v-if="orderId" class="text-xs text-gray-400 mb-8">訂單編號：{{ orderId }}</p>
    <div class="flex gap-4 justify-center">
      <RouterLink to="/profile" class="px-6 py-2 border border-gray-900 text-sm text-gray-900 hover:bg-gray-900 hover:text-white transition-colors rounded-sm">
        查看訂單
      </RouterLink>
      <RouterLink to="/" class="px-6 py-2 bg-gray-900 text-white text-sm hover:bg-gray-700 transition-colors rounded-sm">
        繼續購物
      </RouterLink>
    </div>
  </main>
</template>

<script setup>
import { useRoute } from 'vue-router'
const route = useRoute()
const orderId = route.query.orderId
</script>
