import { useHotelDetails } from './useHotelDetails';
// composables/useLiteAPI.ts
import { useHotels } from './useHotels';

// Re-export types for backward compatibility
export type {
  HotelSearchParams,
  Hotel,
  HotelSearchResponse
} from './useHotels';

export type {
  LiteAPIError,
  LiteAPIHotelDetailsResponse
} from './useHotelDetails';

/**
 * @deprecated Use useHotels() and useHotelDetails() instead
 * This composable is kept for backward compatibility but will be removed in future versions
 */
export const useLiteAPI = () => {
  const { searchHotels, getCountries, getCities } = useHotels();
  const { getHotelDetails } = useHotelDetails();

  return {
    searchHotels,
    getHotelDetails,
    getCountries,
    getCities,
  };
};