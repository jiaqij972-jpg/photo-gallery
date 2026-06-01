<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
    <div class="flex justify-between items-center mb-8">
      <h1 class="text-2xl font-light tracking-widest text-gray-900">作品管理</h1>
      <button @click="openForm(null)" class="px-4 py-2 bg-gray-900 text-white text-sm hover:bg-gray-700 transition-colors rounded-sm">
        + 新增作品
      </button>
    </div>

    <div v-if="store.loading" class="flex justify-center py-16">
      <div class="w-8 h-8 border-2 border-gray-900 border-t-transparent rounded-full animate-spin"></div>
    </div>

    <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      <div v-for="artwork in store.artworks" :key="artwork.id" class="bg-white border border-gray-200 rounded-sm overflow-hidden">
        <div class="aspect-video bg-gray-100">
          <img :src="artwork.imageUrl || 'https://placehold.co/400x225/e5e7eb/9ca3af?text=Photo'" :alt="artwork.title" class="w-full h-full object-cover" />
        </div>
        <div class="p-4">
          <div class="flex justify-between items-start mb-1">
            <h3 class="text-sm font-medium text-gray-900 truncate">{{ artwork.title }}</h3>
            <span :class="artwork.inStock ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-500'" class="text-xs px-2 py-0.5 rounded-full ml-2 flex-shrink-0">
              {{ artwork.inStock ? '販售中' : '已下架' }}
            </span>
          </div>
          <p class="text-xs text-gray-400">{{ artwork.category }}</p>
          <p class="text-sm text-gray-700 mt-1">NT$ {{ artwork.price.toLocaleString() }}</p>
          <div class="flex gap-2 mt-3">
            <button @click="openForm(artwork)" class="flex-1 py-1.5 text-xs border border-gray-300 text-gray-600 hover:border-gray-600 rounded-sm">編輯</button>
            <button @click="confirmDelete(artwork)" class="flex-1 py-1.5 text-xs border border-red-200 text-red-400 hover:bg-red-50 rounded-sm">刪除</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div v-if="showForm" class="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" @click.self="showForm = false">
      <div class="bg-white rounded-sm w-full max-w-lg max-h-[90vh] overflow-y-auto p-8">
        <h2 class="text-lg font-light tracking-widest mb-6">{{ editing ? '編輯作品' : '新增作品' }}</h2>
        <form @submit.prevent="handleSave" class="space-y-4">
          <div>
            <label class="block text-xs text-gray-500 mb-1">標題 *</label>
            <input v-model="form.title" required class="w-full border border-gray-300 rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-gray-600" />
          </div>
          <div>
            <label class="block text-xs text-gray-500 mb-1">描述</label>
            <textarea v-model="form.description" rows="3" class="w-full border border-gray-300 rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-gray-600 resize-none"></textarea>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-xs text-gray-500 mb-1">價格 (NT$) *</label>
              <input v-model="form.price" type="number" min="0" required class="w-full border border-gray-300 rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-gray-600" />
            </div>
            <div>
              <label class="block text-xs text-gray-500 mb-1">分類</label>
              <input v-model="form.category" class="w-full border border-gray-300 rounded-sm px-3 py-2 text-sm focus:outline-none focus:border-gray-600" placeholder="風景、人像..." />
            </div>
          </div>
          <div v-if="editing">
            <label class="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
              <input type="checkbox" v-model="form.inStock" class="rounded" />
              販售中
            </label>
          </div>
          <div>
            <label class="block text-xs text-gray-500 mb-1">圖片</label>
            <input type="file" accept="image/*" @change="onFileChange" class="text-sm text-gray-600" />
            <div v-if="previewUrl" class="mt-2">
              <img :src="previewUrl" class="h-32 object-cover rounded-sm" />
            </div>
          </div>
          <div v-if="uploadProgress > 0 && uploadProgress < 100" class="w-full bg-gray-100 rounded-full h-1">
            <div class="bg-gray-900 h-1 rounded-full transition-all" :style="`width: ${uploadProgress}%`"></div>
          </div>
          <p v-if="saveError" class="text-xs text-red-500">{{ saveError }}</p>
          <div class="flex gap-3 pt-2">
            <button type="button" @click="showForm = false" class="flex-1 py-2 border border-gray-300 text-sm text-gray-600 hover:border-gray-600 rounded-sm">取消</button>
            <button type="submit" :disabled="saving" class="flex-1 py-2 bg-gray-900 text-white text-sm hover:bg-gray-700 rounded-sm disabled:opacity-50">
              {{ saving ? '儲存中...' : '儲存' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useArtworksStore } from '@/stores/artworks'

const store = useArtworksStore()
const showForm = ref(false)
const editing = ref(null)
const saving = ref(false)
const saveError = ref('')
const uploadProgress = ref(0)
const imageFile = ref(null)
const previewUrl = ref('')
const form = ref({ title: '', description: '', price: '', category: '', inStock: true })

onMounted(() => store.fetchAll())

function openForm(artwork) {
  if (artwork) {
    editing.value = artwork
    form.value = { title: artwork.title, description: artwork.description, price: artwork.price, category: artwork.category, inStock: artwork.inStock }
    previewUrl.value = artwork.imageUrl || ''
  } else {
    editing.value = null
    form.value = { title: '', description: '', price: '', category: '', inStock: true }
    previewUrl.value = ''
  }
  imageFile.value = null
  saveError.value = ''
  showForm.value = true
}

function onFileChange(e) {
  const file = e.target.files[0]
  if (!file) return
  imageFile.value = file
  previewUrl.value = URL.createObjectURL(file)
}

async function handleSave() {
  saving.value = true
  saveError.value = ''
  try {
    if (editing.value) {
      await store.update(editing.value.id, form.value, imageFile.value)
    } else {
      await store.create(form.value, imageFile.value)
    }
    showForm.value = false
  } catch (e) {
    saveError.value = e.message || '儲存失敗'
  } finally {
    saving.value = false
  }
}

async function confirmDelete(artwork) {
  if (!confirm(`確定要刪除「${artwork.title}」？`)) return
  await store.remove(artwork.id)
}
</script>
