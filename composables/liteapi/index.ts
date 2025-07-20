// LiteAPI Composables Index
// Export all liteAPI composables for easy importing

// Data composables
export { useCountries } from './data/useCountries';
export { useCities } from './data/useCities';
export { useCurrencies } from './data/useCurrencies';
export { useFacilities } from './data/useFacilities';
export { usePlaces } from './data/usePlaces';

// Hotel data composables
export { useHotelsSearch } from './data/hotels/useHotelsSearch';
export { useHotelDetails } from './data/hotels/useHotelDetails';
export { useHotelReviews } from './data/hotels/useHotelReviews';

// Rates composables
export { useHotelRates } from './rates/useHotelRates';
export { useMinimumRates } from './rates/useMinimumRates';

// Booking composables
export { usePrebook } from './booking/usePrebook';
export { useBooking } from './booking/useBooking';

// Export types for external use
export type { HotelRatesRequest } from './rates/useHotelRates';
export type { MinimumRatesRequest } from './rates/useMinimumRates';
export type { PrebookRequest } from './booking/usePrebook';
export type { BookingRequest } from './booking/useBooking';