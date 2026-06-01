<template>
  <main class="max-w-sm mx-auto px-4 py-16">
    <h1 class="text-2xl font-light tracking-widest text-gray-900 mb-8 text-center">
      {{ isRegister ? '建立帳號' : '登入' }}
    </h1>

    <form @submit.prevent="handleSubmit" class="space-y-4">
      <div v-if="isRegister">
        <label class="block text-xs text-gray-500 mb-1">姓名</label>
        <input v-model="form.displayName" type="text" required class="w-full border border-gray-300 rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-gray-600" placeholder="您的姓名" />
      </div>
      <div>
        <label class="block text-xs text-gray-500 mb-1">電子郵件</label>
        <input v-model="form.email" type="email" required class="w-full border border-gray-300 rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-gray-600" placeholder="email@example.com" />
      </div>
      <div>
        <label class="block text-xs text-gray-500 mb-1">密碼</label>
        <input v-model="form.password" type="password" required minlength="6" class="w-full border border-gray-300 rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-gray-600" placeholder="至少 6 個字元" />
      </div>

      <p v-if="error" class="text-xs text-red-500">{{ error }}</p>

      <button type="submit" :disabled="loading" class="w-full py-3 bg-gray-900 text-white text-sm tracking-widest hover:bg-gray-700 transition-colors rounded-sm disabled:opacity-50">
        {{ loading ? '處理中...' : (isRegister ? '建立帳號' : '登入') }}
      </button>
    </form>

    <p class="mt-6 text-center text-xs text-gray-400">
      {{ isRegister ? '已有帳號？' : '尚無帳號？' }}
      <button @click="isRegister = !isRegister; error = ''" class="text-gray-600 underline ml-1">
        {{ isRegister ? '前往登入' : '立即註冊' }}
      </button>
    </p>
  </main>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const isRegister = ref(false)
const loading = ref(false)
const error = ref('')
const form = ref({ email: '', password: '', displayName: '' })

async function handleSubmit() {
  loading.value = true
  error.value = ''
  try {
    if (isRegister.value) {
      await authStore.register(form.value.email, form.value.password, form.value.displayName)
    } else {
      await authStore.login(form.value.email, form.value.password)
    }
    const redirect = route.query.redirect || '/'
    router.push(redirect)
  } catch (e) {
    const messages = {
      'auth/email-already-in-use': '此電子郵件已被使用',
      'auth/wrong-password': '密碼錯誤',
      'auth/user-not-found': '找不到此帳號',
      'auth/invalid-credential': '帳號或密碼錯誤',
    }
    error.value = messages[e.code] || e.message
  } finally {
    loading.value = false
  }
}
</script>
