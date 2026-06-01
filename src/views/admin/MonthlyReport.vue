<template>
  <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
    <div class="flex justify-between items-center mb-8">
      <h1 class="text-2xl font-light tracking-widest text-gray-900">月報表</h1>
      <RouterLink to="/admin" class="text-sm text-gray-400 hover:text-gray-600">← 返回後台</RouterLink>
    </div>

    <!-- Month Picker -->
    <div class="flex gap-3 items-center mb-8">
      <select v-model="selectedMonth" class="border border-gray-300 rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-gray-600">
        <option v-for="m in availableMonths" :key="m" :value="m">{{ m }}</option>
      </select>
      <button @click="generateReport" :disabled="generating" class="px-4 py-2 text-sm border border-gray-300 text-gray-600 hover:border-gray-600 rounded-sm disabled:opacity-50">
        {{ generating ? '生成中...' : '手動生成報表' }}
      </button>
    </div>

    <div v-if="loading" class="flex justify-center py-16">
      <div class="w-8 h-8 border-2 border-gray-900 border-t-transparent rounded-full animate-spin"></div>
    </div>

    <div v-else-if="!report" class="text-center py-16 text-gray-400 text-sm">
      <p>此月份尚無報表</p>
      <p class="mt-1 text-xs">可點擊「手動生成報表」立即產生</p>
    </div>

    <div v-else>
      <!-- Summary Cards -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div class="bg-white border border-gray-200 rounded-sm p-5">
          <p class="text-xs text-gray-400 mb-1">總收入</p>
          <p class="text-xl font-light text-gray-900">NT$ {{ report.totalRevenue.toLocaleString() }}</p>
        </div>
        <div class="bg-white border border-gray-200 rounded-sm p-5">
          <p class="text-xs text-gray-400 mb-1">訂單數</p>
          <p class="text-xl font-light text-gray-900">{{ report.totalOrders }}</p>
        </div>
        <div class="bg-white border border-gray-200 rounded-sm p-5">
          <p class="text-xs text-gray-400 mb-1">銷售件數</p>
          <p class="text-xl font-light text-gray-900">{{ report.totalItems }}</p>
        </div>
        <div class="bg-white border border-gray-200 rounded-sm p-5">
          <p class="text-xs text-gray-400 mb-1">平均客單價</p>
          <p class="text-xl font-light text-gray-900">NT$ {{ report.totalOrders > 0 ? Math.round(report.totalRevenue / report.totalOrders).toLocaleString() : 0 }}</p>
        </div>
      </div>

      <!-- Top Artworks -->
      <div class="bg-white border border-gray-200 rounded-sm mb-6">
        <div class="px-6 py-4 border-b border-gray-100">
          <h2 class="text-sm font-medium text-gray-900">熱銷作品</h2>
        </div>
        <div v-if="!report.topArtworks || report.topArtworks.length === 0" class="px-6 py-8 text-center text-gray-400 text-sm">無銷售記錄</div>
        <table v-else class="w-full text-sm">
          <thead>
            <tr class="border-b border-gray-50">
              <th class="text-left px-6 py-3 text-xs text-gray-400 font-normal">作品名稱</th>
              <th class="text-right px-6 py-3 text-xs text-gray-400 font-normal">銷售件數</th>
              <th class="text-right px-6 py-3 text-xs text-gray-400 font-normal">收入</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-50">
            <tr v-for="a in report.topArtworks" :key="a.artworkId">
              <td class="px-6 py-3 text-gray-700">{{ a.title }}</td>
              <td class="px-6 py-3 text-right text-gray-600">{{ a.count }}</td>
              <td class="px-6 py-3 text-right text-gray-700">NT$ {{ a.revenue.toLocaleString() }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Order List -->
      <div class="bg-white border border-gray-200 rounded-sm">
        <div class="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
          <h2 class="text-sm font-medium text-gray-900">本月訂單明細</h2>
          <span class="text-xs text-gray-400">報表生成時間：{{ formatDate(report.generatedAt) }}</span>
        </div>
        <div v-if="!report.orderDetails || report.orderDetails.length === 0" class="px-6 py-8 text-center text-gray-400 text-sm">無訂單</div>
        <table v-else class="w-full text-sm">
          <thead>
            <tr class="border-b border-gray-50">
              <th class="text-left px-6 py-3 text-xs text-gray-400 font-normal">訂單編號</th>
              <th class="text-left px-6 py-3 text-xs text-gray-400 font-normal">買家</th>
              <th class="text-right px-6 py-3 text-xs text-gray-400 font-normal">金額</th>
              <th class="text-left px-6 py-3 text-xs text-gray-400 font-normal">狀態</th>
              <th class="text-left px-6 py-3 text-xs text-gray-400 font-normal">日期</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-50">
            <tr v-for="order in report.orderDetails" :key="order.orderId">
              <td class="px-6 py-3 font-mono text-xs text-gray-500">{{ order.orderId.slice(0, 10) }}...</td>
              <td class="px-6 py-3 text-gray-700">{{ order.buyerName }}</td>
              <td class="px-6 py-3 text-right text-gray-700">NT$ {{ order.total.toLocaleString() }}</td>
              <td class="px-6 py-3 text-xs text-gray-500">{{ statusLabel(order.status) }}</td>
              <td class="px-6 py-3 text-xs text-gray-400">{{ order.date }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, computed } from 'vue'
import { doc, getDoc, collection, getDocs, query, orderBy, setDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '@/firebase/config'

const loading = ref(true)
const generating = ref(false)
const report = ref(null)

const now = new Date()
const availableMonths = computed(() => {
  const months = []
  for (let i = 0; i < 12; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`)
  }
  return months
})
const selectedMonth = ref(availableMonths.value[0])

async function loadReport() {
  loading.value = true
  report.value = null
  const snap = await getDoc(doc(db, 'monthlyReports', selectedMonth.value))
  if (snap.exists()) {
    report.value = snap.data()
  }
  loading.value = false
}

async function generateReport() {
  generating.value = true
  const [year, month] = selectedMonth.value.split('-').map(Number)
  const start = new Date(year, month - 1, 1)
  const end = new Date(year, month, 1)

  const snap = await getDocs(query(collection(db, 'orders'), orderBy('createdAt', 'asc')))
  const allOrders = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
  const monthOrders = allOrders.filter((o) => {
    const d = o.createdAt?.toDate ? o.createdAt.toDate() : new Date(o.createdAt)
    return d >= start && d < end
  })

  const totalRevenue = monthOrders.reduce((s, o) => s + (o.total || 0), 0)
  const totalOrders = monthOrders.length
  const totalItems = monthOrders.reduce((s, o) => s + o.items.reduce((ss, i) => ss + i.quantity, 0), 0)

  const artworkMap = {}
  monthOrders.forEach((o) => {
    o.items.forEach((item) => {
      if (!artworkMap[item.artworkId]) {
        artworkMap[item.artworkId] = { artworkId: item.artworkId, title: item.title, revenue: 0, count: 0 }
      }
      artworkMap[item.artworkId].revenue += item.price * item.quantity
      artworkMap[item.artworkId].count += item.quantity
    })
  })
  const topArtworks = Object.values(artworkMap).sort((a, b) => b.revenue - a.revenue).slice(0, 10)

  const orderDetails = monthOrders.map((o) => ({
    orderId: o.id,
    buyerName: o.buyerName,
    buyerEmail: o.buyerEmail,
    total: o.total,
    status: o.status,
    date: (o.createdAt?.toDate ? o.createdAt.toDate() : new Date(o.createdAt)).toLocaleDateString('zh-TW'),
    items: o.items,
  }))

  const reportData = { totalRevenue, totalOrders, totalItems, topArtworks, orderDetails, generatedAt: serverTimestamp() }
  await setDoc(doc(db, 'monthlyReports', selectedMonth.value), reportData)
  report.value = { ...reportData, generatedAt: new Date() }
  generating.value = false
}

function formatDate(ts) {
  if (!ts) return ''
  const d = ts.toDate ? ts.toDate() : new Date(ts)
  return d.toLocaleString('zh-TW')
}
function statusLabel(s) {
  return { pending: '待確認', paid: '已付款', shipped: '已出貨', completed: '已完成' }[s] || s
}

watch(selectedMonth, loadReport)
onMounted(loadReport)
</script>
