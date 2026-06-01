<template>
  <main class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
    <h1 class="text-2xl font-light tracking-widest text-gray-900 mb-8">購物車</h1>

    <div v-if="cartStore.items.length === 0" class="text-center py-24">
      <p class="text-gray-400 mb-6">購物車是空的</p>
      <RouterLink to="/" class="inline-block px-6 py-2 border border-gray-900 text-sm text-gray-900 hover:bg-gray-900 hover:text-white transition-colors">
        前往藝廊
      </RouterLink>
    </div>

    <div v-else>
      <div class="divide-y divide-gray-100">
        <div v-for="item in cartStore.items" :key="item.id" class="flex gap-4 py-6">
          <img
            :src="item.thumbnailUrl || 'https://placehold.co/80x80/e5e7eb/9ca3af?text=Photo'"
            :alt="item.title"
            class="w-20 h-20 object-cover bg-gray-100 rounded-sm flex-shrink-0"
          />
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium text-gray-900">{{ item.title }}</p>
            <p class="text-sm text-gray-500 mt-1">NT$ {{ item.price.toLocaleString() }}</p>
            <div class="flex items-center gap-3 mt-3">
              <button @click="cartStore.updateQuantity(item.id, item.quantity - 1)" class="w-7 h-7 border border-gray-300 text-gray-600 hover:border-gray-600 rounded-sm text-sm">-</button>
              <span class="text-sm w-4 text-center">{{ item.quantity }}</span>
              <button @click="cartStore.updateQuantity(item.id, item.quantity + 1)" class="w-7 h-7 border border-gray-300 text-gray-600 hover:border-gray-600 rounded-sm text-sm">+</button>
            </div>
          </div>
          <div class="text-right">
            <p class="text-sm text-gray-900">NT$ {{ (item.price * item.quantity).toLocaleString() }}</p>
            <button @click="cartStore.removeItem(item.id)" class="mt-2 text-xs text-gray-400 hover:text-red-400">移除</button>
          </div>
        </div>
      </div>

      <div class="mt-8 border-t border-gray-200 pt-6">
        <div class="flex justify-between text-sm mb-2">
          <span class="text-gray-600">小計</span>
          <span class="text-gray-900">NT$ {{ cartStore.subtotal.toLocaleString() }}</span>
        </div>
        <div class="flex justify-between text-base font-medium mt-4">
          <span>總計</span>
          <span>NT$ {{ cartStore.subtotal.toLocaleString() }}</span>
        </div>
        <RouterLink to="/checkout" class="mt-6 w-full block text-center py-3 bg-gray-900 text-white text-sm tracking-widest hover:bg-gray-700 transition-colors rounded-sm">
          前往結帳
        </RouterLink>
        <button @click="cartStore.clear()" class="mt-3 w-full text-xs text-gray-400 hover:text-gray-600 py-2">
          清空購物車
        </button>
      </div>
    </div>
  </main>
</template>

<script setup>
import { useCartStore } from '@/stores/cart'
const cartStore = useCartStore()
</script>
