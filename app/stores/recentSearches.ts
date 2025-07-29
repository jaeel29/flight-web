import { defineStore } from 'pinia'

export interface RecentSearch {
  id: string
  title: string
  dates: string
  travelers: string
  rooms: string
  destination: string
  checkin: string
  checkout: string
  adults: number
  children: number
  placeId?: string
  timestamp: number
}

export interface RecentSearchesState {
  searches: RecentSearch[]
}

export const useRecentSearchesStore = defineStore('recentSearches', {
  state: (): RecentSearchesState => ({
    searches: []
  }),

  persist: {
    key: 'recent-searches-store',
    storage: typeof window !== 'undefined' ? localStorage : undefined,
  },

  getters: {
    // Get the last 4 searches, most recent first
    getRecentSearches: (state) => {
      return state.searches
        .sort((a, b) => b.timestamp - a.timestamp)
        .slice(0, 4)
    }
  },

  actions: {
    // Add a new search to the recent searches
    addSearch(searchData: {
      destination: string
      checkin: string
      checkout: string
      adults: number
      children: number
      placeId?: string
    }) {
      // Format dates for display
      const formatDate = (dateString: string) => {
        try {
          const date = new Date(dateString)
          return date.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric'
          })
        } catch {
          return dateString
        }
      }

      // Create travelers text
      const totalGuests = searchData.adults + searchData.children
      const travelersText = totalGuests === 1 
        ? '1 traveler' 
        : `${totalGuests} travelers`

      // Create new search object
      const newSearch: RecentSearch = {
        id: Date.now().toString(),
        title: `${searchData.destination}`,
        // title: `Stays in ${searchData.destination}`,
        dates: `${formatDate(searchData.checkin)} – ${formatDate(searchData.checkout)}`,
        travelers: travelersText,
        rooms: '1 room', // Assuming 1 room for now
        destination: searchData.destination,
        checkin: searchData.checkin,
        checkout: searchData.checkout,
        adults: searchData.adults,
        children: searchData.children,
        placeId: searchData.placeId,
        timestamp: Date.now()
      }

      // Check if this search already exists (same destination and similar dates)
      const existingIndex = this.searches.findIndex(search => 
        search.destination === searchData.destination &&
        search.checkin === searchData.checkin &&
        search.checkout === searchData.checkout
      )

      if (existingIndex !== -1) {
        // Update existing search timestamp
        this.searches[existingIndex] = { ...newSearch, id: this.searches[existingIndex].id }
      } else {
        // Add new search
        this.searches.push(newSearch)
      }

      // Keep only the last 10 searches in storage to avoid bloat
      if (this.searches.length > 10) {
        this.searches = this.searches
          .sort((a, b) => b.timestamp - a.timestamp)
          .slice(0, 10)
      }
    },

    // Get a search with updated dates (today and tomorrow) if dates are in the past
    getSearchWithUpdatedDates(search: RecentSearch): RecentSearch {
      const today = new Date()
      const searchCheckin = new Date(search.checkin)
      
      // If the search dates are in the past, replace with today and tomorrow
      if (searchCheckin < today) {
        const tomorrow = new Date(today)
        tomorrow.setDate(tomorrow.getDate() + 1)

        const newCheckin = today.toISOString().split('T')[0]
        const newCheckout = tomorrow.toISOString().split('T')[0]

        // Format dates for display
        const formatDate = (dateString: string) => {
          try {
            const date = new Date(dateString)
            return date.toLocaleDateString('en-US', {
              weekday: 'short',
              month: 'short',
              day: 'numeric'
            })
          } catch {
            return dateString
          }
        }

        return {
          ...search,
          checkin: newCheckin,
          checkout: newCheckout,
          dates: `${formatDate(newCheckin)} – ${formatDate(newCheckout)}`
        }
      }

      return search
    },

    // Clear all recent searches
    clearSearches() {
      this.searches = []
    }
  }
})