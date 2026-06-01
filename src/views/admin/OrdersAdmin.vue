<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
    <div class="flex justify-between items-center mb-8">
      <h1 class="text-2xl font-light tracking-widest text-gray-900">訂單管理</h1>
      <RouterLink to="/admin" class="text-sm text-gray-400 hover:text-gray-600">← 返回後台</RouterLink>
    </div>

    <!-- Filters -->
    <div class="flex gap-3 mb-6 flex-wrap">
      <button
        v-for="s in statusOptions"
        :key="s.value"
        @click="filterStatus = s.value"
        :class="['px-3 py-1.5 text-xs border rounded-full transition-colors', filterStatus === s.value ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-600 border-gray-300 hover:border-gray-600']"
      >{{ s.label }}</button>
    </div>

    <div v-if="loading" class="flex justify-center py-16">
      <div class="w-8 h-8 border-2 border-gray-900 border-t-transparent rounded-full animate-spin"></div>
    </div>

    <div v-else-if="filtered.length === 0" class="text-center py-16 text-gray-400 text-sm">無符合訂單</div>

    <div v-else class="space-y-4">
      <div v-for="order in filtered" :key="order.id" class="bg-white border border-gray-200 rounded-sm p-6">
        <div class="flex flex-wrap justify-between items-start gap-4 mb-4">
          <div>
            <p class="text-xs text-gray-400 mb-0.5">訂單編號</p>
            <p class="font-mono text-xs text-gray-700">{{ order.id }}</p>
          </div>
          <div class="text-center">
            <p class="text-xs text-gray-400 mb-0.5">買家</p>
            <p class="text-sm text-gray-700">{{ order.buyerName }}</p>
            <p class="text-xs text-gray-400">{{ order.buyerEmail }}</p>
          </div>
          <div class="text-center">
            <p class="text-xs text-gray-400 mb-0.5">金額</p>
            <p class="text-sm font-medium text-gray-900">NT$ {{ order.total.toLocaleString() }}</p>
          </div>
          <div class="text-center">
            <p class="text-xs text-gray-400 mb-1">狀態</p>
            <select
              :value="order.status"
              @change="updateStatus(order.id, $event.target.value)"
              class="text-xs border border-gray-300 rounded-sm px-2 py-1 focus:outline-none focus:border-gray-600"
            >
              <option v-for="s in statusOptions.filter(s => s.value !== '全部')" :key="s.value" :value="s.value">{{ s.label }}</option>
            </select>
          </div>
          <div class="text-right">
            <p class="text-xs text-gray-400 mb-0.5">日期</p>
            <p class="text-xs text-gray-600">{{ formatDate(order.createdAt) }}</p>
          </div>
        </div>

        <!-- Items -->
        <div class="border-t border-gray-100 pt-4">
          <p class="text-xs text-gray-400 mb-2">購買作品</p>
          <div class="space-y-1">
            <div v-for="item in order.items" :key="item.artworkId" class="flex justify-between text-xs text-gray-600">
              <span>{{ item.title }} × {{ item.quantity }}</span>
              <span>NT$ {{ (item.price * item.quantity).toLocaleString() }}</span>
            </div>
          </div>
        </div>

        <!-- Shipping -->
        <div v-if="order.shippingAddress" class="border-t border-gray-100 pt-4 mt-3">
          <p class="text-xs text-gray-400 mb-1">收件資訊</p>
          <p class="text-xs text-gray-600">{{ order.shippingAddress.name }}｜{{ order.shippingAddress.phone }}｜{{ order.shippingAddress.address }}</p>
        </div>

        <!-- Stripe ID -->
        <div class="border-t border-gray-100 pt-3 mt-3">
          <p class="text-xs text-gray-300 font-mono">Stripe: {{ order.stripePaymentIntentId }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { collection, getDocs, query, orderBy, doc, updateDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '@/firebase/config'

const loading = ref(true)
const orders = ref([])
const filterStatus = ref('全部')

const statusOptions = [
  { value: '全部', label: '全部' },
  { value: 'pending', label: '待確認' },
  { value: 'paid', label: '已付款' },
  { value: 'shipped', label: '已出貨' },
  { value: 'completed', label: '已完成' },
]

const filtered = computed(() =>
  filterStatus.value === '全部' ? orders.value : orders.value.filter((o) => o.status === filterStatus.value)
)

onMounted(async () => {
  const snap = await getDocs(query(collection(db, 'orders'), orderBy('createdAt', 'desc')))
  orders.value = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
  loading.value = false
})

async function updateStatus(orderId, newStatus) {
  await updateDoc(doc(db, 'orders', orderId), { status: newStatus, updatedAt: serverTimestamp() })
  const order = orders.value.find((o) => o.id === orderId)
  if (order) order.status = newStatus
}

function formatDate(ts) {
  if (!ts) return ''
  const d = ts.toDate ? ts.toDate() : new Date(ts)
  return d.toLocaleString('zh-TW')
}
</script>
