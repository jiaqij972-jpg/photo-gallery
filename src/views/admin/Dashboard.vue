<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
    <div class="flex justify-between items-center mb-8">
      <h1 class="text-2xl font-light tracking-widest text-gray-900">管理後台</h1>
      <div class="flex gap-4 text-sm">
        <RouterLink to="/admin/artworks" class="text-gray-600 hover:text-gray-900">作品管理</RouterLink>
        <RouterLink to="/admin/orders" class="text-gray-600 hover:text-gray-900">訂單管理</RouterLink>
        <RouterLink to="/admin/reports" class="text-gray-600 hover:text-gray-900">月報表</RouterLink>
      </div>
    </div>

    <div v-if="loading" class="flex justify-center py-16">
      <div class="w-8 h-8 border-2 border-gray-900 border-t-transparent rounded-full animate-spin"></div>
    </div>

    <div v-else>
      <!-- KPI Cards -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <div class="bg-white border border-gray-200 rounded-sm p-5">
          <p class="text-xs text-gray-400 tracking-wide mb-1">本月收入</p>
          <p class="text-2xl font-light text-gray-900">NT$ {{ stats.monthRevenue.toLocaleString() }}</p>
        </div>
        <div class="bg-white border border-gray-200 rounded-sm p-5">
          <p class="text-xs text-gray-400 tracking-wide mb-1">本月訂單</p>
          <p class="text-2xl font-light text-gray-900">{{ stats.monthOrders }}</p>
        </div>
        <div class="bg-white border border-gray-200 rounded-sm p-5">
          <p class="text-xs text-gray-400 tracking-wide mb-1">總收入</p>
          <p class="text-2xl font-light text-gray-900">NT$ {{ stats.totalRevenue.toLocaleString() }}</p>
        </div>
        <div class="bg-white border border-gray-200 rounded-sm p-5">
          <p class="text-xs text-gray-400 tracking-wide mb-1">作品數量</p>
          <p class="text-2xl font-light text-gray-900">{{ stats.totalArtworks }}</p>
        </div>
      </div>

      <!-- Recent Orders -->
      <div class="bg-white border border-gray-200 rounded-sm">
        <div class="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
          <h2 class="text-sm font-medium text-gray-900">最近訂單</h2>
          <RouterLink to="/admin/orders" class="text-xs text-gray-400 hover:text-gray-600">查看全部</RouterLink>
        </div>
        <div v-if="recentOrders.length === 0" class="px-6 py-8 text-center text-gray-400 text-sm">尚無訂單</div>
        <table v-else class="w-full text-sm">
          <thead>
            <tr class="border-b border-gray-100">
              <th class="text-left px-6 py-3 text-xs text-gray-400 font-normal">訂單編號</th>
              <th class="text-left px-6 py-3 text-xs text-gray-400 font-normal">買家</th>
              <th class="text-left px-6 py-3 text-xs text-gray-400 font-normal">金額</th>
              <th class="text-left px-6 py-3 text-xs text-gray-400 font-normal">狀態</th>
              <th class="text-left px-6 py-3 text-xs text-gray-400 font-normal">日期</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-50">
            <tr v-for="order in recentOrders" :key="order.id">
              <td class="px-6 py-3 font-mono text-xs text-gray-500">{{ order.id.slice(0, 12) }}...</td>
              <td class="px-6 py-3 text-gray-700">{{ order.buyerName }}</td>
              <td class="px-6 py-3 text-gray-700">NT$ {{ order.total.toLocaleString() }}</td>
              <td class="px-6 py-3">
                <span :class="statusClass(order.status)" class="text-xs px-2 py-0.5 rounded-full">{{ statusLabel(order.status) }}</span>
              </td>
              <td class="px-6 py-3 text-gray-400 text-xs">{{ formatDate(order.createdAt) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { collection, getDocs, query, orderBy, limit, where, Timestamp } from 'firebase/firestore'
import { db } from '@/firebase/config'
import { useArtworksStore } from '@/stores/artworks'

const artworksStore = useArtworksStore()
const loading = ref(true)
const recentOrders = ref([])
const stats = ref({ monthRevenue: 0, monthOrders: 0, totalRevenue: 0, totalArtworks: 0 })

onMounted(async () => {
  await artworksStore.fetchAll()
  stats.value.totalArtworks = artworksStore.artworks.length

  const now = new Date()
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)

  const allOrdersSnap = await getDocs(query(collection(db, 'orders'), orderBy('createdAt', 'desc')))
  const allOrders = allOrdersSnap.docs.map((d) => ({ id: d.id, ...d.data() }))

  stats.value.totalRevenue = allOrders.reduce((s, o) => s + (o.total || 0), 0)
  const monthOrders = allOrders.filter((o) => {
    const d = o.createdAt?.toDate ? o.createdAt.toDate() : new Date(o.createdAt)
    return d >= monthStart
  })
  stats.value.monthOrders = monthOrders.length
  stats.value.monthRevenue = monthOrders.reduce((s, o) => s + (o.total || 0), 0)
  recentOrders.value = allOrders.slice(0, 5)
  loading.value = false
})

function formatDate(ts) {
  if (!ts) return ''
  const d = ts.toDate ? ts.toDate() : new Date(ts)
  return d.toLocaleDateString('zh-TW')
}
function statusLabel(s) {
  return { pending: '待確認', paid: '已付款', shipped: '已出貨', completed: '已完成' }[s] || s
}
function statusClass(s) {
  return { pending: 'bg-yellow-50 text-yellow-700', paid: 'bg-blue-50 text-blue-700', shipped: 'bg-purple-50 text-purple-700', completed: 'bg-green-50 text-green-700' }[s] || 'bg-gray-50 text-gray-600'
}
</script>
