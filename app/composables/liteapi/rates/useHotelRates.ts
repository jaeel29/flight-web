import type { HotelRatesParams, HotelRatesResponse } from '~/types/liteAPI/rates/hotels-rates';
// ~/composables/useHotelRates.ts
import { computed, isRef, readonly, ref, unref, watch } from 'vue'
import { useDocumentVisibility, useIntervalFn } from '@vueuse/core'

import type { Ref } from 'vue'

export interface UseHotelRatesOptions {
  // Control when the request should execute
  immediate?: boolean;
  // Watch for changes in search parameters
  watch?: boolean;
  // Server-side rendering
  server?: boolean;
  // Client-side fetching
  client?: boolean;
  // Cache duration in milliseconds
  cacheTtl?: number;
  // Transform response data
  transform?: (data: HotelRatesResponse) => any;
  // Default value while loading
  default?: () => any;
}

export const useHotelRates = (
  searchParams: Ref<HotelRatesParams> | HotelRatesParams,
  options: UseHotelRatesOptions = {}
) => {
  const {
    immediate = true,
    watch: watchParams = true,
    server = true,
    client = true,
    cacheTtl = 5 * 60 * 1000, // 5 minutes default cache
    transform,
    default: defaultFn
  } = options;

  // Ensure searchParams is reactive
  const reactiveParams = isRef(searchParams) ? searchParams : ref(searchParams);

  // Generate unique cache key based on search parameters
  const getCacheKey = () => {
    const params = unref(reactiveParams);
    return `hotel-rates-${JSON.stringify(params)}`;
  };

  // Main data fetching using useFetch
  const {
    data,
    pending,
    error,
    refresh,
    execute,
    status
  } = useFetch<HotelRatesResponse>(
    '/api/liteapi/rates/hotels',
    {
      method: 'POST',
      body: computed(() => unref(reactiveParams)),
      key: getCacheKey(),
      server,
      default: defaultFn || (() => ({
        data: [],
        sessionId: undefined,
        guestLevel: 0,
        sandbox: false,
        weather: []
      }) as HotelRatesResponse),
      watch: watchParams ? [reactiveParams] : undefined,
      immediate,
      transform: transform || ((data: HotelRatesResponse) => data),
      onRequest({ request, options }) {
        const params = unref(reactiveParams);

        // Validate required parameters before making request
        if (!params.checkin || !params.checkout) {
          throw new Error('Check-in and check-out dates are required');
        }

        if (!params.occupancies || params.occupancies.length === 0) {
          throw new Error('At least one occupancy is required');
        }

        console.log('🔍 Composable: Fetching hotel rates with params:', params);
      }
    }
  );

  // Computed properties for easier access
  const hotels = computed(() => data.value?.data || []);
  const sessionId = computed(() => data.value?.sessionId);
  const totalHotels = computed(() => hotels.value.length);
  const hasResults = computed(() => totalHotels.value > 0);

  // Helper methods
  const updateSearchParams = (newParams: Partial<HotelRatesParams>) => {
    reactiveParams.value = { ...reactiveParams.value, ...newParams };
  };

  const searchHotels = async (newParams?: Partial<HotelRatesParams>) => {
    if (newParams) {
      updateSearchParams(newParams);
    }
    await refresh();
  };

  const clearResults = () => {
    data.value = {
      data: [],
      sessionId: undefined,
      guestLevel: 0,
      sandbox: false,
      weather: []
    } as HotelRatesResponse;
  };

  // Format helpers
  const formatPrice = (price: number, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(price);
  };

  const getDaysBetween = () => {
    const params = unref(reactiveParams);
    if (!params.checkin || !params.checkout) return 0;

    const checkin = new Date(params.checkin);
    const checkout = new Date(params.checkout);
    const diffTime = Math.abs(checkout.getTime() - checkin.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  // Price extraction helpers
  const getOfferRetailRate = (hotelData: any) => {
    return hotelData?.roomTypes?.[0]?.offerRetailRate || null;
  };

  const getSuggestedSellingPrice = (hotelData: any) => {
    return hotelData?.roomTypes?.[0]?.suggestedSellingPrice || null;
  };

  const getOfferInitialPrice = (hotelData: any) => {
    return hotelData?.roomTypes?.[0]?.offerInitialPrice || null;
  };

  // Get cheapest prices across all room types for a hotel
  const getCheapestPrices = (hotelData: any) => {
    if (!hotelData?.roomTypes?.length) return null;

    const prices = hotelData.roomTypes.map((roomType: any) => ({
      offerRetailRate: roomType.offerRetailRate,
      suggestedSellingPrice: roomType.suggestedSellingPrice,
      offerInitialPrice: roomType.offerInitialPrice
    }));

    // Find cheapest based on offerRetailRate
    const cheapest = prices.reduce((min: any, current: any) => {
      const minPrice = min?.offerRetailRate?.amount || Infinity;
      const currentPrice = current?.offerRetailRate?.amount || Infinity;
      return currentPrice < minPrice ? current : min;
    }, prices[0]);

    return cheapest;
  };

  // Get all price options for a hotel (useful for comparison)
  const getAllPriceOptions = (hotelData: any) => {
    if (!hotelData?.roomTypes?.length) return [];

    return hotelData.roomTypes.map((roomType: any, index: number) => ({
      roomTypeIndex: index,
      roomTypeId: roomType.roomTypeId,
      offerRetailRate: roomType.offerRetailRate,
      suggestedSellingPrice: roomType.suggestedSellingPrice,
      offerInitialPrice: roomType.offerInitialPrice,
      priceType: roomType.priceType,
      rateType: roomType.rateType
    }));
  };

  // Helper to get formatted price strings
  const getFormattedPrices = (hotelData: any) => {
    const retailRate = getOfferRetailRate(hotelData);
    const suggestedPrice = getSuggestedSellingPrice(hotelData);
    const initialPrice = getOfferInitialPrice(hotelData);

    return {
      offerRetailRate: retailRate ? formatPrice(retailRate.amount, retailRate.currency) : null,
      suggestedSellingPrice: suggestedPrice ? formatPrice(suggestedPrice.amount, suggestedPrice.currency) : null,
      offerInitialPrice: initialPrice ? formatPrice(initialPrice.amount, initialPrice.currency) : null,
      raw: {
        offerRetailRate: retailRate,
        suggestedSellingPrice: suggestedPrice,
        offerInitialPrice: initialPrice
      }
    };
  };

  return {
    // Data
    data,
    hotels,
    sessionId,
    totalHotels,
    hasResults,

    // State
    pending,
    error,
    status,

    // Actions
    refresh,
    execute,
    searchHotels,
    updateSearchParams,
    clearResults,

    // Helpers
    formatPrice,
    getDaysBetween,

    // Price extraction helpers
    getOfferRetailRate,
    getSuggestedSellingPrice,
    getOfferInitialPrice,
    getCheapestPrices,
    getAllPriceOptions,
    getFormattedPrices,

    // Raw search params for template access
    searchParams: readonly(reactiveParams)
  };
};

// Specialized composables for common use cases
export const useManualHotelRates = (initialParams?: Partial<HotelRatesParams>) => {
  const searchParams = ref<HotelRatesParams>({
    checkin: '',
    checkout: '',
    occupancies: [{ adults: 2 }],
    currency: 'USD',
    guestNationality: 'US',
    hotelIds: [], // Provide default to satisfy the union type requirement
    ...initialParams
  });

  return useHotelRates(searchParams, {
    immediate: false, // Don't fetch until user initiates search
    watch: false, // Manual control over when to fetch
    transform: (data: HotelRatesResponse) => ({
      ...data,
      // Add any search-specific transformations
      sortedByPrice: data.data?.sort((a, b) => {
        // Access price from roomTypes -> rates -> retailRate -> total
        const priceA = a.roomTypes?.[0]?.rates?.[0]?.retailRate?.total?.[0]?.amount || 0;
        const priceB = b.roomTypes?.[0]?.rates?.[0]?.retailRate?.total?.[0]?.amount || 0;
        return priceA - priceB;
      }) || []
    })
  });
};

export const useAutoRefreshHotelRates = (
  searchParams: Ref<HotelRatesParams>,
  refreshInterval = 30000 // 30 seconds
) => {
  const hotelRates = useHotelRates(searchParams, {
    watch: true,
    client: true,
    server: false // Only fetch on client for live updates
  });

  // Auto-refresh interval
  const { pause, resume } = useIntervalFn(() => {
    if (!hotelRates.pending.value) {
      hotelRates.refresh();
    }
  }, refreshInterval);

      // Use document visibility for pause/resume functionality
  const visibility = useDocumentVisibility();

  // Watch document visibility to pause/resume based on page visibility
  watch(visibility, (visible: string) => {
    if (visible === 'visible') {
      resume();
    } else {
      pause();
    }
  });

  return {
    ...hotelRates,
    pauseLiveUpdates: pause,
    resumeLiveUpdates: resume
  };
};