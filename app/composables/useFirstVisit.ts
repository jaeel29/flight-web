import { ref, readonly } from 'vue'

export const useFirstVisit = () => {
  const STORAGE_KEY = 'travel-website-visited'
  
  const isFirstVisit = ref(true)
  const showModal = ref(false)

  // Check if user has visited before
  const checkFirstVisit = () => {
    if (process.client) {
      const hasVisited = localStorage.getItem(STORAGE_KEY)
      isFirstVisit.value = !hasVisited
      
      // Show modal if first visit
      if (isFirstVisit.value) {
        // Delay to ensure page is fully mounted and loaded
        setTimeout(() => {
          showModal.value = true
        }, 1000)
      }
    }
  }

  // Mark as visited
  const markAsVisited = () => {
    if (process.client) {
      localStorage.setItem(STORAGE_KEY, 'true')
      isFirstVisit.value = false
      showModal.value = false
    }
  }

  // Force show modal (for testing)
  const forceShowModal = () => {
    showModal.value = true
  }

  // Reset visit status (for testing)
  const resetVisitStatus = () => {
    if (process.client) {
      localStorage.removeItem(STORAGE_KEY)
      isFirstVisit.value = true
    }
  }

  return {
    isFirstVisit: readonly(isFirstVisit),
    showModal,
    checkFirstVisit,
    markAsVisited,
    forceShowModal,
    resetVisitStatus
  }
}