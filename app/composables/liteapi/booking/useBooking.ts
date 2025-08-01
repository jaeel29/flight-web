import type { BookRequest, BookResponse } from '~/types/liteAPI/booking/book'
import { computed, readonly, ref } from 'vue'

export const useBooking = () => {
  // =========================== REACTIVE STATE ===========================
  const isLoading = ref(false)
  const error = ref<string | null>(null)
  const data = ref<BookResponse | null>(null)
  const bookingId = ref<string>('')
  const confirmationNumber = ref<string>('')

  // =========================== COMPUTED PROPERTIES ===========================
  const isProcessing = computed(() => isLoading.value)
  const hasBookingData = computed(() => !!data.value?.data)
  const bookingData = computed(() => data.value?.data || null)
  const isSuccess = computed(() => !!data.value?.data && !!bookingId.value)

  // =========================== HELPER FUNCTIONS ===========================
  /**
   * Reset all booking state to initial values
   */
  const resetState = () => {
    isLoading.value = false
    error.value = null
    data.value = null
    bookingId.value = ''
    confirmationNumber.value = ''
  }

    /**
   * Process payment with Stripe (simplified for booking completion)
   * Note: Actual Stripe payment processing is now handled in the checkout page
   */
  const processStripePayment = async (
    transactionId: string
  ): Promise<{ success: boolean; transactionId: string; error?: string }> => {
    // Since Stripe payment is already processed in checkout page,
    // we just validate the transaction ID
    if (!transactionId) {
      return {
        success: false,
        transactionId: '',
        error: 'No transaction ID provided'
      }
    }

    return {
      success: true,
      transactionId
    }
  }

  // =========================== MAIN BOOKING FUNCTIONS ===========================
  /**
   * Confirm booking directly with liteAPI using ACC_CREDIT_CARD (no Stripe processing)
   */
  const confirmBookingDirect = async (
    prebookId: string,
    holder: {
      firstName: string
      lastName: string
      email: string
      phone?: string
    }
  ) => {
    isLoading.value = true
    error.value = null

    try {
      const bookingRequest = {
        prebookId,
        holder,
        paymentMethod: 'ACC_CREDIT_CARD'
      }

      console.log('🔄 Confirming booking directly with liteAPI (ACC_CREDIT_CARD):', bookingRequest)

      // Call the booking API endpoint with direct payment method
      const { data: bookingResponse, error: bookingApiError } = await useFetch<BookResponse>(
        `/api/liteapi/booking/book`,
        {
          method: 'POST',
          body: bookingRequest,
          server: false, // Client-side only for user actions
          key: `booking-direct-${prebookId}-${Date.now()}`, // Unique key to prevent caching
        }
      )

      if (bookingApiError.value) {
        // Safely extract error message from Nuxt error object
        let errorMessage = 'Failed to confirm booking';

        if (typeof bookingApiError.value === 'string') {
          errorMessage = bookingApiError.value;
        } else if (bookingApiError.value.data?.message && typeof bookingApiError.value.data.message === 'string') {
          errorMessage = bookingApiError.value.data.message;
        } else if (bookingApiError.value.data?.statusMessage && typeof bookingApiError.value.data.statusMessage === 'string') {
          errorMessage = bookingApiError.value.data.statusMessage;
        } else if (bookingApiError.value.statusMessage && typeof bookingApiError.value.statusMessage === 'string') {
          errorMessage = bookingApiError.value.statusMessage;
        } else if (bookingApiError.value.message && typeof bookingApiError.value.message === 'string') {
          errorMessage = bookingApiError.value.message;
        }

        throw new Error(errorMessage)
      }

      if (!bookingResponse.value) {
        throw new Error('No response from booking API')
      }

      // Update state with booking response
      data.value = bookingResponse.value
      bookingId.value = bookingResponse.value.data.bookingId || ''
      confirmationNumber.value = bookingResponse.value.data.hotelConfirmationCode || bookingResponse.value.data.clientReference || ''

      console.log('✅ Booking confirmed successfully with direct payment:', {
        bookingId: bookingId.value,
        confirmationNumber: confirmationNumber.value
      })

      return bookingResponse.value

    } catch (err: any) {
      // Safely extract error message from different error formats
      let errorMessage = 'An error occurred during direct booking confirmation';

      if (typeof err === 'string') {
        errorMessage = err;
      } else if (err?.message && typeof err.message === 'string') {
        errorMessage = err.message;
      } else if (err?.data?.message && typeof err.data.message === 'string') {
        errorMessage = err.data.message;
      } else if (err?.statusMessage && typeof err.statusMessage === 'string') {
        errorMessage = err.statusMessage;
      } else if (err?.data?.statusMessage && typeof err.data.statusMessage === 'string') {
        errorMessage = err.data.statusMessage;
      }

      error.value = errorMessage
      console.error('❌ Direct booking confirmation failed:', err)

      throw new Error(errorMessage)
    } finally {
      isLoading.value = false
    }
  }

  /**
   * Confirm booking with LiteAPI using the official BookRequest format (with Stripe)
   */
  const confirmBooking = async (
    prebookId: string,
    holder: {
      firstName: string
      lastName: string
      email: string
      phone?: string
    },
    transactionId: string,
    paymentMethod: string = 'TRANSACTION'
  ) => {
    isLoading.value = true
    error.value = null

    try {
      const bookingRequest = {
        prebookId,
        holder,
        transactionId,
        paymentMethod
      }

      console.log('🔄 Confirming booking with LiteAPI request:', bookingRequest)

      // Call the booking API endpoint using useFetch with prebookId in URL
      const { data: bookingResponse, error: bookingApiError } = await useFetch<BookResponse>(
        `/api/liteapi/booking/${prebookId}/book`,
        {
          method: 'POST',
          body: {
            holder,
            transactionId,
            paymentMethod
          },
          server: false, // Client-side only for user actions
          key: `booking-${prebookId}-${Date.now()}`, // Unique key to prevent caching
        }
      )

      if (bookingApiError.value) {
        // Safely extract error message from Nuxt error object
        let errorMessage = 'Failed to confirm booking';

        if (typeof bookingApiError.value === 'string') {
          errorMessage = bookingApiError.value;
        } else if (bookingApiError.value.data?.message && typeof bookingApiError.value.data.message === 'string') {
          errorMessage = bookingApiError.value.data.message;
        } else if (bookingApiError.value.data?.statusMessage && typeof bookingApiError.value.data.statusMessage === 'string') {
          errorMessage = bookingApiError.value.data.statusMessage;
        } else if (bookingApiError.value.statusMessage && typeof bookingApiError.value.statusMessage === 'string') {
          errorMessage = bookingApiError.value.statusMessage;
        } else if (bookingApiError.value.message && typeof bookingApiError.value.message === 'string') {
          errorMessage = bookingApiError.value.message;
        }

        throw new Error(errorMessage)
      }

      if (!bookingResponse.value) {
        throw new Error('No response from booking API')
      }

      // Update state with booking response
      data.value = bookingResponse.value
      bookingId.value = bookingResponse.value.data.bookingId || ''
      confirmationNumber.value = bookingResponse.value.data.hotelConfirmationCode || bookingResponse.value.data.clientReference || ''

      console.log('✅ Booking confirmed successfully:', {
        bookingId: bookingId.value,
        confirmationNumber: confirmationNumber.value
      })

      return bookingResponse.value

        } catch (err: any) {
      // Safely extract error message from different error formats
      let errorMessage = 'An error occurred during booking confirmation';

      if (typeof err === 'string') {
        errorMessage = err;
      } else if (err?.message && typeof err.message === 'string') {
        errorMessage = err.message;
      } else if (err?.data?.message && typeof err.data.message === 'string') {
        errorMessage = err.data.message;
      } else if (err?.statusMessage && typeof err.statusMessage === 'string') {
        errorMessage = err.statusMessage;
      } else if (err?.data?.statusMessage && typeof err.data.statusMessage === 'string') {
        errorMessage = err.data.statusMessage;
      }

      error.value = errorMessage
      console.error('❌ Booking confirmation failed:', err)

      throw new Error(errorMessage)
    } finally {
      isLoading.value = false
    }
  }


  /**
   * Complete booking process with direct liteAPI payment (no Stripe)
   */
  const completeBookingDirect = async (
    prebookId: string,
    guestInfo: {
      firstName: string
      lastName: string
      email: string
      phone: string
      specialRequests?: string
    }
  ) => {
    isLoading.value = true
    error.value = null

    try {
      if (!prebookId) {
        throw new Error('No prebook ID available. Please try again.')
      }

      // Confirm booking directly with liteAPI using ACC_CREDIT_CARD
      const result = await confirmBookingDirect(
        prebookId,
        {
          firstName: guestInfo.firstName,
          lastName: guestInfo.lastName,
          email: guestInfo.email,
          phone: guestInfo.phone
        }
      )

      return result

    } catch (err: any) {
      // Safely extract error message from different error formats
      let errorMessage = 'An error occurred during direct booking process';

      if (typeof err === 'string') {
        errorMessage = err;
      } else if (err?.message && typeof err.message === 'string') {
        errorMessage = err.message;
      } else if (err?.data?.message && typeof err.data.message === 'string') {
        errorMessage = err.data.message;
      } else if (err?.statusMessage && typeof err.statusMessage === 'string') {
        errorMessage = err.statusMessage;
      } else if (err?.data?.statusMessage && typeof err.data.statusMessage === 'string') {
        errorMessage = err.data.statusMessage;
      }

      error.value = errorMessage
      throw new Error(errorMessage)
    } finally {
      isLoading.value = false
    }
  }

  /**
   * Complete booking process including payment and confirmation (with Stripe)
   */
  const completeBooking = async (
    prebookId: string,
    guestInfo: {
      firstName: string
      lastName: string
      email: string
      phone: string
      specialRequests?: string
    },
    _amount: number, // Amount is handled by Stripe, kept for backward compatibility
    metadata: Record<string, string> = {}
  ) => {
    isLoading.value = true
    error.value = null

    try {
      if (!prebookId) {
        throw new Error('No prebook ID available. Please try again.')
      }

      // Step 1: Payment is already processed in checkout page via Stripe
      // We expect to receive the transaction ID in metadata
      const transactionId = metadata.transactionId || metadata.paymentIntentId || ''
      const paymentResult = await processStripePayment(transactionId)
      if (!paymentResult.success) {
        throw new Error(paymentResult.error || 'Payment validation failed')
      }

      // Step 2: Confirm booking with LiteAPI using new API
      const result = await confirmBooking(
        prebookId,
        {
          firstName: guestInfo.firstName,
          lastName: guestInfo.lastName,
          email: guestInfo.email,
          phone: guestInfo.phone
        },
        transactionId,
        'TRANSACTION'
      )

      return result

    } catch (err: any) {
      // Safely extract error message from different error formats
      let errorMessage = 'An error occurred during booking process';

      if (typeof err === 'string') {
        errorMessage = err;
      } else if (err?.message && typeof err.message === 'string') {
        errorMessage = err.message;
      } else if (err?.data?.message && typeof err.data.message === 'string') {
        errorMessage = err.data.message;
      } else if (err?.statusMessage && typeof err.statusMessage === 'string') {
        errorMessage = err.statusMessage;
      } else if (err?.data?.statusMessage && typeof err.data.statusMessage === 'string') {
        errorMessage = err.data.statusMessage;
      }

      error.value = errorMessage
      throw new Error(errorMessage)
    } finally {
      isLoading.value = false
    }
  }

  /**
   * Get booking details by booking ID (for future use)
   */
  const getBookingDetails = async (bookingId: string) => {
    isLoading.value = true
    error.value = null

    try {
      // TODO: Implement API call to get booking details
      // const response = await $fetch(`/api/liteapi/booking/${bookingId}`)
      // return response.data

      console.log('Getting booking details for:', bookingId)
      return null
    } catch (err: any) {
      error.value = err.message || 'Failed to get booking details'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  // =========================== RETURN COMPOSABLE ===========================
  return {
    // State (using official LiteAPI types)
    isLoading: readonly(isLoading),
    error: readonly(error),
    data: readonly(data),
    bookingData,
    bookingId: readonly(bookingId),
    confirmationNumber: readonly(confirmationNumber),

    // Computed
    isProcessing,
    hasBookingData,
    isSuccess,

    // Methods
    confirmBooking,
    confirmBookingDirect,
    completeBooking,
    completeBookingDirect,
    getBookingDetails,
    resetState
  }
}
