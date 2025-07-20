import type { PrebookResponse } from '~/types/liteAPI/booking/make/prebook';
import { ref, readonly } from 'vue';

export interface PrebookRequest {
  offerId: string;
  guestInfo: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  sessionId?: string;
  specialRequests?: string;
}

export const usePrebook = () => {
  const prebookData = ref<PrebookResponse | null>(null);
  const isLoading = ref(false);
  const error = ref<string | null>(null);
  const prebookId = ref<string | null>(null);

  const createPrebook = async (request: PrebookRequest): Promise<PrebookResponse | null> => {
    isLoading.value = true;
    error.value = null;

    try {
      console.log('🔍 Creating prebook with request:', {
        offerId: request.offerId,
        sessionId: request.sessionId || 'not provided',
        guestName: `${request.guestInfo.firstName} ${request.guestInfo.lastName}`,
        email: request.guestInfo.email
      });

      const response = await $fetch<PrebookResponse>('/api/liteapi/booking/prebook', {
        method: 'POST',
        body: request,
      });

      console.log('✅ Prebook created successfully:', {
        prebookId: response.data?.prebookId,
        hotelId: response.data?.hotelId,
        price: response.data?.price,
        currency: response.data?.currency
      });

      prebookData.value = response;
      prebookId.value = response.data?.prebookId || null;
      return response;

    } catch (err: any) {
      console.error('❌ Error creating prebook:', err);
      error.value = err.message || 'Failed to create prebook';
      prebookData.value = null;
      prebookId.value = null;
      return null;
    } finally {
      isLoading.value = false;
    }
  };

  const getPrebookDetails = () => {
    return prebookData.value?.data || null;
  };

  const getRoomTypes = () => {
    return prebookData.value?.data?.roomTypes || [];
  };

  const getPricing = () => {
    if (!prebookData.value?.data) return null;

    const data = prebookData.value.data;
    return {
      price: data.price,
      suggestedSellingPrice: data.suggestedSellingPrice,
      commission: data.commission,
      currency: data.currency,
      priceType: data.priceType,
      priceDifferencePercent: data.priceDifferencePercent,
      addonsTotalAmount: data.addonsTotalAmount,
      voucherTotalAmount: data.voucherTotalAmount,
      voucherCode: data.voucherCode
    };
  };

  const getCancellationPolicies = () => {
    const roomTypes = getRoomTypes();
    if (roomTypes.length === 0) return [];

    // Get cancellation policies from first room type's first rate
    const firstRate = roomTypes[0]?.rates?.[0];
    return firstRate?.cancellationPolicies || null;
  };

  const getTermsAndConditions = () => {
    return prebookData.value?.data?.termsAndConditions || null;
  };

  const getAddons = () => {
    return prebookData.value?.data?.addonsRequest || [];
  };

  const getSupplierInfo = () => {
    if (!prebookData.value?.data) return null;

    const data = prebookData.value.data;
    return {
      supplier: data.supplier,
      supplierId: data.supplierId,
      transactionId: data.transactionId,
      secretKey: data.secretKey
    };
  };

  const getBookingFlags = () => {
    if (!prebookData.value?.data) return null;

    const data = prebookData.value.data;
    return {
      isPackageRate: data.isPackageRate,
      cancellationChanged: data.cancellationChanged,
      boardChanged: data.boardChanged
    };
  };

  const isExpired = (): boolean => {
    // Note: LiteAPI doesn't provide expiration time in response
    // This would need to be tracked separately or configured
    return false;
  };

  const clearPrebook = () => {
    prebookData.value = null;
    prebookId.value = null;
    error.value = null;
  };

  return {
    prebookData: readonly(prebookData),
    isLoading: readonly(isLoading),
    error: readonly(error),
    prebookId: readonly(prebookId),
    createPrebook,
    getPrebookDetails,
    getRoomTypes,
    getPricing,
    getCancellationPolicies,
    getTermsAndConditions,
    getAddons,
    getSupplierInfo,
    getBookingFlags,
    isExpired,
    clearPrebook
  };
};