import type { PrebookResponse } from '~/types/liteAPI/booking/prebook'
import type { BookingData as CompletedBookingData } from '~/types/liteAPI/booking/book'
import { defineStore } from 'pinia'

export interface BookingSearchParams {
  checkin: string
  checkout: string
  adults: number
  currency: string
  guestNationality: string
  countryCode: string
  city: string
  hotelId: string
  placeId: string
}

export interface RoomData {
  rateId: string
  offerId: string
  hotelName: string
  name: string
  price: {
    amount: number
    currency: string
  }
  taxesAndFees: number
  cancellationPolicy: string
  sessionId: string
  boardType: string
  boardName: string
  maxOccupancy: number
  adultCount: number
  childCount: number
  address: string
  starRating: number
  imageUrl: string
  city: string
  country: string
  hotelId: string
  reviewScore: number | null
  reviewCount: number | null
}

export interface BookingData {
  prebookId?: string
  hotel: {
    id: string
    name: string
    starRating: number
    rating: number | null
    address: string
    imageUrl: string
  }
  room: {
    name: string
    adultCount: number
    boardName: string
    price: {
      amount: number
      currency: string
    }
    offerId: string
  }
  searchParams: {
    checkin: string
    checkout: string
    adults: number
    currency: string
    guestNationality: string
    countryCode: string
    city: string
  }
  sessionId?: string
  prebookData?: any
}

export interface BookingState {
  prebookData: PrebookResponse | null
  bookingData: BookingData | null
  completedBookingData: CompletedBookingData | null
  isLoading: boolean
  error: string | null
}

export const useBookingStore = defineStore('booking', {
  state: (): BookingState => ({
    prebookData: null,
    bookingData: null,
    completedBookingData: null,
    isLoading: false,
    error: null
  }),

  persist: {
    key: 'booking-store',
    storage: typeof window !== 'undefined' ? sessionStorage : undefined,
    pick: ['bookingData', 'completedBookingData'], // Only persist booking data, not loading states or errors
  },

  getters: {
    hasActivePrebook: (state) => !!state.prebookData,
    hasBookingData: (state) => !!state.bookingData,
    hasCompletedBooking: (state) => !!state.completedBookingData,
    prebookId: (state) => state.prebookData?.data?.prebookId || null,
    hotelId: (state) => state.prebookData?.data?.hotelId || state.bookingData?.hotel.id || null,
    offerId: (state) => state.bookingData?.room.offerId || null,
    
    // Get booking summary for checkout
    bookingSummary: (state) => {
      if (!state.bookingData) return null
      
      return {
        hotel: state.bookingData.hotel,
        room: state.bookingData.room,
        searchParams: state.bookingData.searchParams,
        sessionId: state.bookingData.sessionId
      }
    },

    // Get completed booking data
    completedBooking: (state) => state.completedBookingData
  },

  actions: {
    // Store booking data for checkout (without creating prebook yet)
    setBookingData(bookingData: BookingData) {
      console.log('📝 Storing booking data in Pinia store:', bookingData)
      this.bookingData = bookingData
      this.error = null
    },

    // Create prebook when needed (usually on checkout page)
    async createPrebook(offerId?: string) {
      if (!offerId && !this.bookingData?.room.offerId) {
        throw new Error('No offerId provided')
      }

      const targetOfferId = offerId || this.bookingData!.room.offerId
      
      this.isLoading = true
      this.error = null
      
      try {
        console.log('🔍 Creating prebook with offerId:', targetOfferId)
        
        const response = await $fetch<PrebookResponse>('/api/liteapi/booking/prebook', {
          method: 'POST',
          body: { offerId: targetOfferId }
        })
        
        this.prebookData = response
        
        console.log('✅ Prebook created successfully:', {
          prebookId: response.data?.prebookId,
          hotelId: response.data?.hotelId,
          price: response.data?.price
        })
        
        return response
      } catch (err: any) {
        console.error('❌ Error creating prebook:', err)
        this.error = err.message || 'Failed to create prebook'
        throw err
      } finally {
        this.isLoading = false
      }
    },

    getBookingData(): BookingData | null {
      return this.bookingData
    },

    clearBooking() {
      this.prebookData = null
      this.bookingData = null
      this.error = null
    },

    setBookingConfirmation(bookingResponse: CompletedBookingData) {
      // Store final booking confirmation data
      console.log('📝 Storing booking confirmation:', bookingResponse)
      this.completedBookingData = bookingResponse
    },

    getCompletedBookingData(): CompletedBookingData | null {
      return this.completedBookingData
    },

    clearCompletedBooking() {
      this.completedBookingData = null
    }
  }
})