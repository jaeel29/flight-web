import type { RetrieveBookingRequest, RetrieveBookingResponse } from '~/types/liteAPI/booking/retrieve-booking';
import { readonly, ref, computed } from 'vue';

/**
 * Composable for retrieving hotel booking details
 *
 * @example
 * ```ts
 * const { retrieveBooking, isLoading, error, data, bookingData } = useRetrieveBooking();
 *
 * try {
 *   const result = await retrieveBooking({
 *     bookingId: 'iPivK92nS'
 *   });
 *   console.log('Booking retrieved:', result);
 * } catch (err) {
 *   console.error('Booking retrieval failed:', err);
 * }
 * ```
 */
export const useRetrieveBooking = () => {
  // =========================== REACTIVE STATE ===========================
  const isLoading = ref(false);
  const error = ref<string | null>(null);
  const data = ref<RetrieveBookingResponse | null>(null);

  // =========================== COMPUTED PROPERTIES ===========================
  const isProcessing = computed(() => isLoading.value);
  const hasBookingData = computed(() => !!data.value?.data);
  const bookingData = computed(() => data.value?.data || null);
  const isSuccess = computed(() => !!data.value?.data);

  // =========================== HELPER FUNCTIONS ===========================
  /**
   * Reset all state to initial values
   */
  const resetState = () => {
    isLoading.value = false;
    error.value = null;
    data.value = null;
  };

  /**
   * Retrieve a booking from LiteAPI
   */
  const retrieveBooking = async (requestData: RetrieveBookingRequest): Promise<RetrieveBookingResponse> => {
    isLoading.value = true;
    error.value = null;
    data.value = null;

    try {
      console.log('🔄 Retrieving booking with composable...');
      console.log('📡 Retrieve booking request data:', requestData);
      console.log('🌐 API URL:', `/api/liteapi/booking/${requestData.bookingId}`);

      // Validate bookingId
      if (!requestData.bookingId) {
        throw new Error('Booking ID is required');
      }

      // Call retrieve booking API using useFetch with dynamic route
      const { data: bookingResponse, error: bookingError } = await useFetch<RetrieveBookingResponse>(
        `/api/liteapi/booking/${requestData.bookingId}`,
        {
          method: 'GET',
          server: false, // Client-side only for user actions
          key: `retrieve-booking-${requestData.bookingId}-${Date.now()}`, // Unique key to prevent caching
        }
      );

      console.log('📊 Raw API response:', { 
        data: bookingResponse.value, 
        error: bookingError.value,
        hasData: !!bookingResponse.value,
        hasError: !!bookingError.value
      });

      if (bookingError.value) {
        console.error('❌ Booking retrieval failed:', bookingError.value);
        const errorMsg = bookingError.value.data?.message || 
                        bookingError.value.statusMessage || 
                        bookingError.value.message || 
                        `API Error: ${bookingError.value.statusCode || 'Unknown'}`;
        throw new Error(errorMsg);
      }

      if (!bookingResponse.value) {
        console.error('❌ No response data received from API');
        throw new Error('No booking data received from server');
      }

      if (!bookingResponse.value.data) {
        console.error('❌ Response data structure invalid:', bookingResponse.value);
        throw new Error('Invalid booking data structure received');
      }

      console.log('✅ Booking retrieved successfully:', {
        bookingId: bookingResponse.value.data?.bookingId,
        status: bookingResponse.value.data?.status,
        hotelId: bookingResponse.value.data?.hotelId,
        price: bookingResponse.value.data?.price,
        currency: bookingResponse.value.data?.currency
      });

      data.value = bookingResponse.value;
      return bookingResponse.value;

    } catch (err: any) {
      console.error('❌ Error in retrieve booking composable:', err);
      error.value = err.message || 'An unexpected error occurred while retrieving the booking';
      throw err;
    } finally {
      isLoading.value = false;
    }
  };

  /**
   * Retrieve booking by ID (convenience method)
   */
  const getBookingById = async (bookingId: string): Promise<RetrieveBookingResponse> => {
    return retrieveBooking({ bookingId });
  };

  // =========================== RETURN INTERFACE ===========================
  return {
    // State (readonly)
    isLoading: readonly(isLoading),
    error: readonly(error),
    data: readonly(data),

    // Computed properties
    isProcessing,
    hasBookingData,
    bookingData,
    isSuccess,

    // Actions
    retrieveBooking,
    getBookingById,
    resetState,
  };
};