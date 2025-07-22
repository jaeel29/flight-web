import { readonly, ref } from 'vue';

import type { BookResponse } from '~/types/liteAPI/booking/make/book';

export interface BookingRequest {
  prebookId: string;
  holder: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  guests: Array<{
    firstName: string;
    lastName: string;
    email?: string;
    phone?: string;
    occupancyNumber?: number;
    remarks?: string;
  }>;
  paymentMethod?: string;
  transactionId?: string;
  remarks?: string;
  clientReference?: string;
}

export const useBooking = () => {
  const bookingData = ref<BookResponse | null>(null);
  const isLoading = ref(false);
  const error = ref<string | null>(null);
  const bookingId = ref<string | null>(null);
  const confirmationNumber = ref<string | null>(null);

  const confirmBooking = async (request: BookingRequest): Promise<BookResponse | null> => {
    isLoading.value = true;
    error.value = null;

    try {
      console.log('🔍 Confirming booking with request:', {
        prebookId: request.prebookId,
        holder: `${request.holder.firstName} ${request.holder.lastName}`,
        guestsCount: request.guests.length,
        paymentMethod: request.paymentMethod,
        hasTransactionId: !!request.transactionId
      });

      const response = await $fetch<BookResponse>('/api/liteapi/booking/book', {
        method: 'POST',
        body: request,
      });

      console.log('✅ Booking confirmed successfully:', {
        bookingId: response.data?.bookingId,
        status: response.data?.status,
        hotelConfirmationCode: response.data?.hotelConfirmationCode
      });

      bookingData.value = response;
      bookingId.value = response.data?.bookingId || null;
      confirmationNumber.value = response.data?.hotelConfirmationCode ||
                                 `CONF-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
      return response;

    } catch (err: any) {
      console.error('❌ Error confirming booking:', err);

      // Handle specific booking errors
      if (err.statusCode === 400 && err.message?.includes('expired')) {
        error.value = 'Your booking session has expired. Please start over.';
      } else if (err.statusCode === 409) {
        error.value = 'This room is no longer available. Please select a different room.';
      } else if (err.statusCode === 402) {
        error.value = 'Payment processing failed. Please check your payment details.';
      } else {
        error.value = err.message || 'Failed to confirm booking';
      }

      bookingData.value = null;
      bookingId.value = null;
      confirmationNumber.value = null;
      return null;
    } finally {
      isLoading.value = false;
    }
  };

  const getBookingDetails = () => {
    return bookingData.value?.data || null;
  };

  const getHotelInfo = () => {
    return bookingData.value?.data?.hotel || null;
  };

  const getBookedRooms = () => {
    return bookingData.value?.data?.bookedRooms || [];
  };

  const getGuestInfo = () => {
    return bookingData.value?.data?.holder || null;
  };

  const getPricingInfo = () => {
    if (!bookingData.value?.data) return null;

    const data = bookingData.value.data;
    return {
      price: data.price,
      commission: data.commission,
      currency: data.currency,
      sellingPrice: data.sellingPrice,
      exchangeRate: data.exchangeRate,
      exchangeRateUsd: data.exchangeRateUsd,
      addonsTotalAmount: data.addonsTotalAmount
    };
  };

  const getBookingDates = () => {
    if (!bookingData.value?.data) return null;

    const data = bookingData.value.data;
    return {
      checkin: data.checkin,
      checkout: data.checkout,
      lastFreeCancellationDate: data.lastFreeCancellationDate
    };
  };

  const getCancellationPolicies = () => {
    return bookingData.value?.data?.cancellationPolicies || null;
  };

  const getAddons = () => {
    return bookingData.value?.data?.addons || [];
  };

  const getSupplierInfo = () => {
    if (!bookingData.value?.data) return null;

    const data = bookingData.value.data;
    return {
      supplier: data.supplier,
      supplierId: data.supplierId,
      supplierBookingId: data.supplierBookingId,
      supplierBookingName: data.supplierBookingName
    };
  };

  const getBookingStatus = () => {
    return bookingData.value?.data?.status || null;
  };

  const getTrackingInfo = () => {
    if (!bookingData.value?.data) return null;

    const data = bookingData.value.data;
    return {
      trackingId: data.trackingId,
      prebookId: data.prebookId,
      clientReference: data.clientReference,
      guestId: data.guestId,
      userId: data.userId
    };
  };

  const getBookingTimestamps = () => {
    if (!bookingData.value?.data) return null;

    const data = bookingData.value.data;
    return {
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
      cancelledAt: data.cancelledAt,
      refundedAt: data.refundedAt,
      cancelledBy: data.cancelledBy
    };
  };

  const isActive = (): boolean => {
    const status = getBookingStatus();
    return status === 'confirmed' || status === 'active';
  };

  const isCancelled = (): boolean => {
    const data = bookingData.value?.data;
    return !!data?.cancelledAt;
  };

  const isRefunded = (): boolean => {
    const data = bookingData.value?.data;
    return !!data?.refundedAt;
  };

  const clearBooking = () => {
    bookingData.value = null;
    bookingId.value = null;
    confirmationNumber.value = null;
    error.value = null;
  };

  return {
    bookingData: readonly(bookingData),
    isLoading: readonly(isLoading),
    error: readonly(error),
    bookingId: readonly(bookingId),
    confirmationNumber: readonly(confirmationNumber),
    confirmBooking,
    getBookingDetails,
    getHotelInfo,
    getBookedRooms,
    getGuestInfo,
    getPricingInfo,
    getBookingDates,
    getCancellationPolicies,
    getAddons,
    getSupplierInfo,
    getBookingStatus,
    getTrackingInfo,
    getBookingTimestamps,
    isActive,
    isCancelled,
    isRefunded,
    clearBooking
  };
};