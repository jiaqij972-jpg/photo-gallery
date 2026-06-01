<template>
  <main class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
    <h1 class="text-2xl font-light tracking-widest text-gray-900 mb-2">我的訂單</h1>
    <p class="text-sm text-gray-400 mb-8">{{ authStore.user?.email }}</p>

    <div v-if="loading" class="flex justify-center py-16">
      <div class="w-8 h-8 border-2 border-gray-900 border-t-transparent rounded-full animate-spin"></div>
    </div>

    <div v-else-if="orders.length === 0" class="text-center py-16 text-gray-400">
      <p>尚無訂單記錄</p>
      <RouterLink to="/" class="mt-4 inline-block text-sm underline text-gray-600">前往藝廊</RouterLink>
    </div>

    <div v-else class="space-y-6">
      <div v-for="order in orders" :key="order.id" class="border border-gray-200 rounded-sm p-6">
        <div class="flex justify-between items-start mb-4">
          <div>
            <p class="text-xs text-gray-400">訂單編號</p>
            <p class="text-sm font-mono text-gray-700 mt-0.5">{{ order.id }}</p>
          </div>
          <div class="text-right">
            <span :class="statusClass(order.status)" class="text-xs px-2 py-1 rounded-full">
              {{ statusLabel(order.status) }}
            </span>
            <p class="text-xs text-gray-400 mt-1">{{ formatDate(order.createdAt) }}</p>
          </div>
        </div>

        <div class="divide-y divide-gray-100">
          <div v-for="item in order.items" :key="item.artworkId" class="flex justify-between py-2 text-sm">
            <span class="text-gray-600">{{ item.title }} × {{ item.quantity }}</span>
            <span>NT$ {{ (item.price * item.quantity).toLocaleString() }}</span>
          </div>
        </div>

        <div class="flex justify-between mt-4 pt-4 border-t border-gray-100 text-sm font-medium">
          <span>總計</span>
          <span>NT$ {{ order.total.toLocaleString() }}</span>
        </div>

        <div v-if="order.shippingAddress" class="mt-3 text-xs text-gray-400">
          收件人：{{ order.shippingAddress.name }}，{{ order.shippingAddress.address }}
        </div>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { collection, query, where, orderBy, getDocs } from 'firebase/firestore'
import { db } from '@/firebase/config'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const orders = ref([])
const loading = ref(true)

onMounted(async () => {
  const q = query(
    collection(db, 'orders'),
    where('buyerUid', '==', authStore.user.uid),
    orderBy('createdAt', 'desc')
  )
  const snap = await getDocs(q)
  orders.value = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
  loading.value = false
})

function formatDate(ts) {
  if (!ts) return ''
  const d = ts.toDate ? ts.toDate() : new Date(ts)
  return d.toLocaleDateString('zh-TW', { year: 'numeric', month: 'long', day: 'numeric' })
}

function statusLabel(s) {
  return { pending: '待確認', paid: '已付款', shipped: '已出貨', completed: '已完成' }[s] || s
}

function statusClass(s) {
  return {
    pending: 'bg-yellow-50 text-yellow-700',
    paid: 'bg-blue-50 text-blue-700',
    shipped: 'bg-purple-50 text-purple-700',
    completed: 'bg-green-50 text-green-700',
  }[s] || 'bg-gray-50 text-gray-600'
}
</script>
