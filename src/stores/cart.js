import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

const STORAGE_KEY = 'photo_gallery_cart'

function loadCart() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

export const useCartStore = defineStore('cart', () => {
  const items = ref(loadCart())

  const itemCount = computed(() => items.value.reduce((sum, i) => sum + i.quantity, 0))
  const subtotal = computed(() => items.value.reduce((sum, i) => sum + i.price * i.quantity, 0))

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items.value))
  }

  function addItem(artwork) {
    const existing = items.value.find((i) => i.id === artwork.id)
    if (existing) {
      existing.quantity += 1
    } else {
      items.value.push({
        id: artwork.id,
        title: artwork.title,
        price: artwork.price,
        thumbnailUrl: artwork.thumbnailUrl || artwork.imageUrl,
        quantity: 1,
      })
    }
    save()
  }

  function removeItem(id) {
    items.value = items.value.filter((i) => i.id !== id)
    save()
  }

  function updateQuantity(id, quantity) {
    const item = items.value.find((i) => i.id === id)
    if (item) {
      if (quantity <= 0) {
        removeItem(id)
      } else {
        item.quantity = quantity
        save()
      }
    }
  }

  function clear() {
    items.value = []
    localStorage.removeItem(STORAGE_KEY)
  }

  return { items, itemCount, subtotal, addItem, removeItem, updateQuantity, clear }
})
