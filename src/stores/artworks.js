import { defineStore } from 'pinia'
import { ref } from 'vue'
import {
  collection,
  getDocs,
  getDoc,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  query,
  orderBy,
} from 'firebase/firestore'
import { ref as storageRef, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage'
import { db, storage } from '@/firebase/config'

export const useArtworksStore = defineStore('artworks', () => {
  const artworks = ref([])
  const loading = ref(false)

  async function fetchAll() {
    loading.value = true
    const q = query(collection(db, 'artworks'), orderBy('createdAt', 'desc'))
    const snap = await getDocs(q)
    artworks.value = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
    loading.value = false
  }

  async function fetchOne(id) {
    const snap = await getDoc(doc(db, 'artworks', id))
    if (!snap.exists()) return null
    return { id: snap.id, ...snap.data() }
  }

  async function uploadImage(file, artworkId) {
    const path = `artworks/${artworkId}/${file.name}`
    const ref = storageRef(storage, path)
    const task = uploadBytesResumable(ref, file)
    return new Promise((resolve, reject) => {
      task.on('state_changed', null, reject, async () => {
        const url = await getDownloadURL(task.snapshot.ref)
        resolve(url)
      })
    })
  }

  async function create(data, imageFile) {
    const docRef = await addDoc(collection(db, 'artworks'), {
      title: data.title,
      description: data.description,
      price: Number(data.price),
      category: data.category,
      inStock: true,
      imageUrl: '',
      thumbnailUrl: '',
      createdAt: serverTimestamp(),
    })
    if (imageFile) {
      const imageUrl = await uploadImage(imageFile, docRef.id)
      await updateDoc(docRef, { imageUrl, thumbnailUrl: imageUrl })
    }
    await fetchAll()
    return docRef.id
  }

  async function update(id, data, imageFile) {
    const updates = {
      title: data.title,
      description: data.description,
      price: Number(data.price),
      category: data.category,
      inStock: data.inStock,
    }
    if (imageFile) {
      const imageUrl = await uploadImage(imageFile, id)
      updates.imageUrl = imageUrl
      updates.thumbnailUrl = imageUrl
    }
    await updateDoc(doc(db, 'artworks', id), updates)
    await fetchAll()
  }

  async function remove(id) {
    await deleteDoc(doc(db, 'artworks', id))
    artworks.value = artworks.value.filter((a) => a.id !== id)
  }

  return { artworks, loading, fetchAll, fetchOne, create, update, remove }
})
