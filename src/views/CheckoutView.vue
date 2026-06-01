<template>
  <main class="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
    <h1 class="text-2xl font-light tracking-widest text-gray-900 mb-8">結帳</h1>

    <div class="grid grid-cols-1 gap-8">
      <!-- Order Summary -->
      <div class="bg-gray-50 rounded-sm p-6">
        <h2 class="text-sm font-medium text-gray-900 mb-4 tracking-wide">訂單摘要</h2>
        <div class="space-y-2">
          <div v-for="item in cartStore.items" :key="item.id" class="flex justify-between text-sm">
            <span class="text-gray-600">{{ item.title }} × {{ item.quantity }}</span>
            <span>NT$ {{ (item.price * item.quantity).toLocaleString() }}</span>
          </div>
        </div>
        <div class="border-t border-gray-200 mt-4 pt-4 flex justify-between font-medium">
          <span>總計</span>
          <span>NT$ {{ cartStore.subtotal.toLocaleString() }}</span>
        </div>
      </div>

      <!-- Shipping Form -->
      <div>
        <h2 class="text-sm font-medium text-gray-900 mb-4 tracking-wide">收件資訊</h2>
        <div class="space-y-4">
          <div>
            <label class="block text-xs text-gray-500 mb-1">姓名</label>
            <input v-model="form.name" type="text" class="w-full border border-gray-300 rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-gray-600" placeholder="請輸入姓名" />
          </div>
          <div>
            <label class="block text-xs text-gray-500 mb-1">電話</label>
            <input v-model="form.phone" type="tel" class="w-full border border-gray-300 rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-gray-600" placeholder="請輸入電話" />
          </div>
          <div>
            <label class="block text-xs text-gray-500 mb-1">收件地址</label>
            <input v-model="form.address" type="text" class="w-full border border-gray-300 rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-gray-600" placeholder="請輸入地址" />
          </div>
        </div>
      </div>

      <!-- Payment -->
      <div>
        <h2 class="text-sm font-medium text-gray-900 mb-4 tracking-wide">付款資訊</h2>
        <div id="stripe-card-element" class="border border-gray-300 rounded-sm px-3 py-3 bg-white min-h-10"></div>
        <p v-if="cardError" class="mt-2 text-xs text-red-500">{{ cardError }}</p>
      </div>

      <p v-if="error" class="text-sm text-red-500">{{ error }}</p>

      <button
        @click="handleCheckout"
        :disabled="processing || cartStore.items.length === 0"
        class="w-full py-3 bg-gray-900 text-white text-sm tracking-widest hover:bg-gray-700 transition-colors rounded-sm disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {{ processing ? '處理中...' : `付款 NT$ ${cartStore.subtotal.toLocaleString()}` }}
      </button>
    </div>
  </main>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { loadStripe } from '@stripe/stripe-js'
import { getFunctions, httpsCallable } from 'firebase/functions'
import { useCartStore } from '@/stores/cart'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const cartStore = useCartStore()
const authStore = useAuthStore()

const form = ref({ name: '', phone: '', address: '' })
const processing = ref(false)
const error = ref('')
const cardError = ref('')

let stripe = null
let cardElement = null

onMounted(async () => {
  stripe = await loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY)
  const elements = stripe.elements()
  cardElement = elements.create('card', {
    style: {
      base: { fontSize: '14px', color: '#1a1a1a', fontFamily: 'Helvetica Neue, Arial, sans-serif' },
    },
  })
  cardElement.mount('#stripe-card-element')
  cardElement.on('change', (e) => {
    cardError.value = e.error ? e.error.message : ''
  })
})

onUnmounted(() => {
  if (cardElement) cardElement.destroy()
})

async function handleCheckout() {
  if (!form.value.name || !form.value.address) {
    error.value = '請填寫收件姓名和地址'
    return
  }
  processing.value = true
  error.value = ''
  try {
    const functions = getFunctions()
    const createIntent = httpsCallable(functions, 'createPaymentIntent')
    const { data } = await createIntent({
      items: cartStore.items,
      shippingAddress: form.value,
      buyerEmail: authStore.user.email,
      buyerName: form.value.name,
    })

    const { error: stripeError } = await stripe.confirmCardPayment(data.clientSecret, {
      payment_method: { card: cardElement },
    })

    if (stripeError) {
      error.value = stripeError.message
    } else {
      cartStore.clear()
      router.push({ name: 'order-success', query: { orderId: data.orderId } })
    }
  } catch (e) {
    error.value = e.message || '付款失敗，請稍後再試'
  } finally {
    processing.value = false
  }
}
</script>
