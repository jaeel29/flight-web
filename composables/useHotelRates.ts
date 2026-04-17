import type {
  HotelRatesData,
  HotelRatesRequest,
  HotelRatesResponse,
  PriceAmount
} from '~/types/hotels';

export const useHotelRates = () => {
  /**
   * Fetch hotel rates from LiteAPI
   * @param params - Hotel rates request parameters
   * @returns Promise with hotel rates response
   */
  const fetchHotelRates = async (params: HotelRatesRequest): Promise<HotelRatesResponse> => {
    try {
      console.log('🔍 Fetching hotel rates with params:', JSON.stringify(params, null, 2));

      const response = await $fetch<HotelRatesResponse>('/api/hotels/rates', {
        method: 'POST',
        body: params,
      });

      console.log('📦 Hotel rates response received:', response);
      return response;

    } catch (error: any) {
      console.error('❌ Error fetching hotel rates:', error);
      throw new Error(error.data?.message || error.message || 'Failed to fetch hotel rates');
    }
  };

  /**
   * Get the minimum initial price for a hotel from its rates
   * @param hotelRatesData - Hotel rates data for a specific hotel
   * @returns The minimum initial price or null if no rates found
   */
  const getMinInitialPrice = (hotelRatesData: HotelRatesData): PriceAmount | null => {
    if (!hotelRatesData.roomTypes || hotelRatesData.roomTypes.length === 0) {
      return null;
    }

    let minPrice: PriceAmount | null = null;

    hotelRatesData.roomTypes.forEach(roomType => {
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
  };

    /**
   * Get rates for hotels in a specific location
   * @param searchParams - Search parameters (checkin, checkout, location, occupancies, etc.)
   * @returns Promise with rates for all hotels in the location
   */
  const fetchLocationHotelRates = async (
    searchParams: HotelRatesRequest
  ): Promise<Map<string, PriceAmount | null>> => {
    try {
      const response = await fetchHotelRates(searchParams);

      const ratesMap = new Map<string, PriceAmount | null>();

      response.data.forEach(hotelData => {
        const minPrice = getMinInitialPrice(hotelData);
        ratesMap.set(hotelData.hotelId, minPrice);
      });

      return ratesMap;

    } catch (error) {
      console.error('Error fetching location hotel rates:', error);
      // Return empty map instead of throwing to prevent UI breaking
      return new Map();
    }
  };

  /**
   * Get rate for a specific hotel from location-based search
   * @param hotelId - Specific hotel ID to get rate for
   * @param searchParams - Search parameters (checkin, checkout, location, occupancies, etc.)
   * @returns Promise with rate for the specific hotel
   */
  const fetchSingleHotelRate = async (
    hotelId: string,
    searchParams: HotelRatesRequest
  ): Promise<PriceAmount | null> => {
    try {
      const ratesMap = await fetchLocationHotelRates(searchParams);
      return ratesMap.get(hotelId) || null;
    } catch (error) {
      console.error('Error fetching single hotel rate:', error);
      return null;
    }
  };

  return {
    fetchHotelRates,
    getMinInitialPrice,
    fetchLocationHotelRates,
    fetchSingleHotelRate,
  };
};