import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth'
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore'
import { auth, db } from '@/firebase/config'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const userProfile = ref(null)
  const loading = ref(true)

  const isAdmin = computed(() => userProfile.value?.role === 'admin')
  const isLoggedIn = computed(() => !!user.value)

  async function fetchUserProfile(uid) {
    const snap = await getDoc(doc(db, 'users', uid))
    if (snap.exists()) {
      userProfile.value = snap.data()
    }
  }

  function init() {
    return new Promise((resolve) => {
      onAuthStateChanged(auth, async (firebaseUser) => {
        user.value = firebaseUser
        if (firebaseUser) {
          await fetchUserProfile(firebaseUser.uid)
        } else {
          userProfile.value = null
        }
        loading.value = false
        resolve()
      })
    })
  }

  async function register(email, password, displayName) {
    const cred = await createUserWithEmailAndPassword(auth, email, password)
    await updateProfile(cred.user, { displayName })
    await setDoc(doc(db, 'users', cred.user.uid), {
      email,
      displayName,
      role: 'buyer',
      createdAt: serverTimestamp(),
    })
    userProfile.value = { email, displayName, role: 'buyer' }
  }

  async function login(email, password) {
    const cred = await signInWithEmailAndPassword(auth, email, password)
    await fetchUserProfile(cred.user.uid)
  }

  async function logout() {
    await signOut(auth)
    user.value = null
    userProfile.value = null
  }

  return { user, userProfile, loading, isAdmin, isLoggedIn, init, register, login, logout }
})
