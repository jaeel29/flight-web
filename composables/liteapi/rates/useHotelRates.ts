import type { HotelData, HotelRatesResponse, PriceAmount, RoomType } from '~/types/liteAPI/rates/hotels-rates';
import { readonly, ref } from 'vue';

export interface HotelRatesRequest {
  hotelIds?: string[];
  currency?: string;
  guestNationality?: string;
  checkin: string; // YYYY-MM-DD
  checkout: string; // YYYY-MM-DD
  countryCode?: string;
  occupancies: Array<{
    adults: number;
    children?: number;
  }>;
}

export const useHotelRates = () => {
  const rates = ref<HotelRatesResponse | null>(null);
  const isLoading = ref(false);
  const error = ref<string | null>(null);
  const sessionId = ref<string | null>(null);

  const fetchHotelRates = async (params: HotelRatesRequest): Promise<HotelRatesResponse | null> => {
    isLoading.value = true;
    error.value = null;

    try {
      console.log('🔍 Fetching hotel rates with params:', JSON.stringify(params, null, 2));

      const response = await $fetch<HotelRatesResponse>('/api/liteapi/rates/hotels', {
        method: 'POST',
        body: params,
      });

      console.log('✅ Hotel rates fetched successfully:', {
        hotelsCount: response.data?.length || 0,
        hasSessionId: !!response.sessionId,
        hasWeather: !!response.weather
      });

      rates.value = response;
      sessionId.value = response.sessionId || null;
      return response;

    } catch (err: any) {
      console.error('❌ Error fetching hotel rates:', err);
      error.value = err.message || 'Failed to fetch hotel rates';
      rates.value = null;
      sessionId.value = null;
      return null;
    } finally {
      isLoading.value = false;
    }
  };

  const getHotelRatesById = (hotelId: string): HotelData | null => {
    console.log('🔍 getHotelRatesById called for:', hotelId);
    
    if (!rates.value?.data) {
      console.log('❌ No rates data available');
      return null;
    }
    
    console.log('🏨 Available hotel IDs in rates:', rates.value.data.map(h => h.hotelId));
    console.log('🔍 Looking for hotel ID:', hotelId);
    console.log('📊 Total hotels in rates:', rates.value.data.length);
    
    const foundHotel = rates.value.data.find((hotel: HotelData) => hotel.hotelId === hotelId);
    console.log('✅ Hotel found:', !!foundHotel);
    
    if (foundHotel) {
      console.log('🏨 Found hotel data:', {
        hotelId: foundHotel.hotelId,
        roomTypesCount: foundHotel.roomTypes?.length || 0
      });
    }
    
    return foundHotel || null;
  };

  const getMinimumPrice = (hotelId: string): PriceAmount | null => {
    console.log('🔍 getMinimumPrice called for hotelId:', hotelId);
    console.log('📊 Current rates data:', rates.value?.data?.length || 0, 'hotels');
    
    const hotelRates = getHotelRatesById(hotelId);
    console.log('🏨 Hotel rates found:', !!hotelRates);
    
    if (!hotelRates?.roomTypes || hotelRates.roomTypes.length === 0) {
      console.log('❌ No room types found for hotel:', hotelId);
      return null;
    }

    console.log('🏠 Room types count:', hotelRates.roomTypes.length);

    let minPrice: PriceAmount | null = null;
    let priceSource = '';

    hotelRates.roomTypes.forEach((roomType: RoomType, roomIndex) => {
      console.log(`🏠 Processing room type ${roomIndex + 1}:`, roomType.roomTypeId);
      
      // Check room-level prices first (highest priority)
      const roomLevelPrices = [
        { price: roomType.offerInitialPrice, source: 'offerInitialPrice' },
        { price: roomType.offerRetailRate, source: 'offerRetailRate' },
        { price: roomType.suggestedSellingPrice, source: 'suggestedSellingPrice' }
      ];

      roomLevelPrices.forEach(({ price, source }) => {
        if (price && price.amount > 0) {
          console.log(`💰 Found ${source}:`, price);
          if (!minPrice || price.amount < minPrice.amount) {
            console.log(`✅ New minimum price from ${source}:`, price);
            minPrice = price;
            priceSource = source;
          }
        }
      });
      
      // Fallback to rate-level prices if no room-level prices found
      console.log(`📈 Rates count for room:`, roomType.rates.length);
      
      roomType.rates.forEach((rate, rateIndex) => {
        console.log(`💰 Processing rate ${rateIndex + 1}:`, {
          rateId: rate.rateId,
          hasRetailRate: !!rate.retailRate,
          hasInitialPrice: !!rate.retailRate?.initialPrice,
          initialPriceLength: rate.retailRate?.initialPrice?.length || 0
        });
        
        // Try rate-level prices in order of preference
        const rateLevelPrices = [
          { prices: rate.retailRate?.initialPrice, source: 'retailRate.initialPrice' },
          { prices: rate.retailRate?.total, source: 'retailRate.total' },
          { prices: rate.retailRate?.suggestedSellingPrice, source: 'retailRate.suggestedSellingPrice' }
        ];

        rateLevelPrices.forEach(({ prices, source }) => {
          if (prices && Array.isArray(prices) && prices.length > 0) {
            const price = prices[0];
            console.log(`💵 Found ${source}:`, price);
            
            if (price && price.amount > 0 && (!minPrice || price.amount < minPrice.amount)) {
              console.log(`✅ New minimum price from ${source}:`, price);
              minPrice = price;
              priceSource = source;
            }
          }
        });
      });
    });

    console.log('🎯 Final minimum price:', minPrice, 'from source:', priceSource);
    return minPrice;
  };

  const getRoomTypesForHotel = (hotelId: string): RoomType[] => {
    const hotelRates = getHotelRatesById(hotelId);
    if (!hotelRates?.roomTypes) return [];

    return hotelRates.roomTypes;
  };

  const getAvailableRatesForRoom = (hotelId: string, roomTypeId: string) => {
    const roomTypes = getRoomTypesForHotel(hotelId);
    const roomType = roomTypes.find((rt: RoomType) => rt.roomTypeId === roomTypeId);
    return roomType?.rates || [];
  };

  const getWeatherData = () => {
    return rates.value?.weather || [];
  };

  const sortRatesByPrice = (hotelId: string, ascending: boolean = true): RoomType[] => {
    const roomTypes = getRoomTypesForHotel(hotelId);
    return roomTypes.sort((a: RoomType, b: RoomType) => {
      const priceA = a.offerInitialPrice?.amount || a.offerRetailRate?.amount || 0;
      const priceB = b.offerInitialPrice?.amount || b.offerRetailRate?.amount || 0;
      return ascending ? priceA - priceB : priceB - priceA;
    });
  };

  const clearRates = () => {
    rates.value = null;
    sessionId.value = null;
    error.value = null;
  };

  /**
   * Fetch rate for a specific hotel from location-based search
   */
  const fetchSingleHotelRate = async (
    hotelId: string,
    searchParams: HotelRatesRequest
  ): Promise<PriceAmount | null> => {
    try {
      const response = await fetchHotelRates(searchParams);
      if (!response?.data) return null;

      const hotelData = response.data.find((hotel: HotelData) => hotel.hotelId === hotelId);
      if (!hotelData?.roomTypes || hotelData.roomTypes.length === 0) return null;

      // Get the minimum price from available room types
      let minPrice: PriceAmount | null = null;
      hotelData.roomTypes.forEach((roomType: RoomType) => {
        roomType.rates.forEach(rate => {
          if (rate.retailRate.initialPrice && rate.retailRate.initialPrice.length > 0) {
            const initialPrice = rate.retailRate.initialPrice[0];
            if (!minPrice || initialPrice.amount < minPrice.amount) {
              minPrice = initialPrice;
            }
          }
        });
      });

      return minPrice;
    } catch (error) {
      console.error('Error fetching single hotel rate:', error);
      return null;
    }
  };

  return {
    rates: readonly(rates),
    isLoading: readonly(isLoading),
    error: readonly(error),
    sessionId: readonly(sessionId),
    fetchHotelRates,
    getHotelRatesById,
    getMinimumPrice,
    getRoomTypesForHotel,
    getAvailableRatesForRoom,
    getWeatherData,
    sortRatesByPrice,
    fetchSingleHotelRate,
    clearRates
  };
};