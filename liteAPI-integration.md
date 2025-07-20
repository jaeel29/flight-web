# LiteAPI Hotel Integration Documentation

## Overview

This document provides a comprehensive guide to how the flight-website project integrates with the **LiteAPI** for hotel booking functionality. The integration follows a complete hotel search, booking, and payment flow using LiteAPI's REST endpoints.

## API Endpoints Used

### Base Configuration
- **Base URL**: `https://api.liteapi.travel/v3.0`
- **Booking URL**: `https://book.liteapi.travel/v3.0`
- **Authentication**: API Key via `X-API-Key` header
- **Content Type**: `application/json`

### Core Endpoints

#### 1. Hotel Search & Data Endpoints

##### `/data/places` - Dynamic Location Resolution
- **Method**: GET
- **Purpose**: Dynamically resolve ANY city name to country codes for worldwide hotel search
- **Parameters**:
  - `textQuery`: City name to search for (supports cities worldwide)
- **Implementation**: `server/api/liteapi/data/hotels/search.post.ts:100`
- **Usage**: Automatically resolves country codes for any city, removing need for hardcoded mappings
- **Features**: 
  - Supports exact and partial city name matches
  - Prioritizes locality/political types for better accuracy
  - Handles common country name variations (UK→GB, USA→US, etc.)

##### `/data/hotels` - Hotel Listings
- **Method**: GET  
- **Purpose**: Get list of hotels in a specific location
- **Parameters**:
  - `countryCode`: ISO country code (automatically resolved from city name)
  - `cityName`: City name for hotel search (any city worldwide)
- **Implementation**: `server/api/liteapi/data/hotels/search.post.ts:228`
- **Response**: Array of hotel objects with basic information
- **Timeout**: 30 seconds with 2 retries
- **Enhancement**: Now works with dynamically resolved country codes instead of hardcoded mappings

##### `/data/hotel` - Hotel Details
- **Method**: GET
- **Purpose**: Get detailed information for a specific hotel
- **Parameters**:
  - `hotelId`: Unique hotel identifier
- **Implementation**: `server/api/liteapi/data/hotels/[id].get.ts:42`
- **Caching**: 10-minute server-side cache
- **Response**: Detailed hotel data including images, facilities, descriptions
- **Frontend Integration**: `components/hotelDetail/HotelHeader.vue` properly displays hotel details and images

#### 2. Rate & Pricing Endpoints

##### `/hotels/rates` - Hotel Rates
- **Method**: POST
- **Purpose**: Get pricing and availability for hotels
- **Implementation**: `server/api/hotels/rates.post.ts:64`
- **Request Body**:
  ```json
  {
    "currency": "USD",
    "guestNationality": "US",
    "checkin": "2024-12-01",
    "checkout": "2024-12-03",
    "countryCode": "US",
    "occupancies": [
      {
        "adults": 2,
        "children": 0
      }
    ]
  }
  ```
- **Response**: Hotel rates with room types, pricing, and session data
- **Session Management**: Returns `sessionId` for booking flow

#### 3. Booking Endpoints

##### `/rates/prebook` - Create Booking Reservation
- **Method**: POST
- **Purpose**: Create a temporary booking reservation
- **Implementation**: `server/api/hotels/prebook.post.ts:74`
- **Request Body**:
  ```json
  {
    "offerId": "offer_id_from_rates",
    "sessionId": "session_from_rates_response",
    "guestInfo": {
      "firstName": "John",
      "lastName": "Doe",
      "email": "john.doe@example.com",
      "phone": "+1234567890"
    },
    "specialRequests": "Optional special requests"
  }
  ```
- **Response**: Prebook ID and booking details with expiration time

##### `/rates/book` - Confirm Final Booking
- **Method**: POST
- **Purpose**: Confirm and finalize the booking with payment
- **Implementation**: `server/api/hotels/book.post.ts:53`
- **Request Body**:
  ```json
  {
    "prebookId": "prebook_id_from_prebook_response",
    "paymentMethod": "TRANSACTION",
    "transactionId": "payment_transaction_id"
  }
  ```
- **Response**: Final booking confirmation with booking ID

## Integration Architecture

### Server-Side API Routes (`/server/api/hotels/`)

#### Search Flow (`search.post.ts`)
1. **Dynamic Country Resolution**: Auto-resolves country codes for ANY city using `/data/places` endpoint
2. **Universal City Support**: No longer limited to hardcoded city lists - supports worldwide search
3. **Hotel Fetching**: Retrieves hotels using `/data/hotels` with resolved country code
4. **Response Transformation**: Converts liteAPI format to internal format
5. **Error Handling**: Comprehensive error handling with timeout management

#### Hotel Details (`[id].get.ts`)
1. **Caching Layer**: 10-minute in-memory cache for performance
2. **Detail Fetching**: Uses `/data/hotel` endpoint
3. **Error Recovery**: Handles timeouts and API failures gracefully

#### Rate Management (`rates.post.ts`)
1. **Request Validation**: Validates occupancy and date parameters
2. **Session Propagation**: Ensures sessionId is included in responses
3. **Rate Processing**: Handles complex liteAPI rate structures

#### Booking Flow (`prebook.post.ts`, `book.post.ts`)
1. **Two-Step Process**: Prebook → Payment → Final Booking
2. **Guest Validation**: Validates required guest information
3. **Payment Integration**: Handles different payment methods

### Frontend Composables (`/composables/liteapi/`)

#### `useHotelDetails.ts` - Hotel Information (Updated)
- **Path**: `composables/liteapi/data/hotels/useHotelDetails.ts`
- **Detail Fetching**: `fetchHotelDetails(hotelId: string)` 
- **Client Caching**: 5-minute frontend cache
- **Data Structure**: Works with liteAPI's `HotelDetailResponse` format
- **Type Safety**: Uses `types/liteAPI/hotel-data/hotels/hotel-details.ts`
- **Image Processing**: Handles `hotelImages` array with `url`, `urlHd`, and `defaultImage` properties
- **Integration**: Properly integrated with `components/hotelDetail/HotelHeader.vue`

#### Hotel Search (Simplified)
- **Frontend Pages**: No longer maintain hardcoded city mappings
- **Search Logic**: `pages/index.vue` and `pages/hotel/search.vue` delegate country resolution to backend
- **Universal Support**: Any city worldwide can be searched without frontend limitations

#### `useHotelRates.ts` - Pricing & Rates
- **Rate Fetching**: `fetchHotelRates(params: HotelRatesRequest)`
- **Price Calculation**: `getMinInitialPrice()` for price comparisons
- **Location Rates**: `fetchLocationHotelRates()` for multiple hotels
- **Single Hotel Rates**: `fetchSingleHotelRate()` for specific properties

### Data Flow

#### 1. Hotel Search Process (Updated - Dynamic Resolution)
```
User Input (ANY city worldwide) → Frontend (/pages/index.vue)
→ /api/liteapi/data/hotels/search (no countryCode required)
→ resolveCountryCode() → /data/places (automatic resolution)
→ /data/hotels (with resolved countryCode) → Transform Response 
→ Frontend Display
```

**Key Changes:**
- Removed hardcoded city-to-country mappings from frontend
- Backend automatically resolves country codes for any city
- Supports worldwide hotel search without predefined limitations

#### 2. Hotel Details Process
```
Hotel Selection → useHotelDetails.getHotelDetails() → /api/hotels/[id]
→ Check Cache → /data/hotel → Transform & Cache → Display Details
```

#### 3. Rate Fetching Process
```
Search Dates → useHotelRates.fetchHotelRates() → /api/hotels/rates
→ /hotels/rates → Session Management → Rate Display
```

#### 4. Booking Process
```
Room Selection → Prebook API → /rates/prebook
→ Guest Info Form → Payment Processing → Book API → /rates/book
→ Confirmation Display
```

## Type Definitions

### Key TypeScript Interfaces

#### Hotel Search Types (`types/hotels.ts`)
- `HotelRatesRequest`: Rate fetching parameters
- `HotelRatesResponse`: Rate API response structure
- `PriceAmount`: Currency and amount structure
- `RoomType`: Room type with rates and offers
- `RetailRate`: Detailed pricing breakdown

#### LiteAPI Response Types (`types/liteAPI/`)
- `HotelDetailResponse`: Complete hotel detail structure
- `HotelRatesResponse`: Rate response with weather data
- `HotelImage`: Image metadata and URLs
- `CancellationPolicies`: Booking cancellation rules

### Data Transformation

The application transforms liteAPI responses to match internal interfaces:

#### Hotel Details Data Structure (Updated)
The application now works directly with liteAPI's native response format:

```typescript
// liteAPI HotelDetailResponse Structure (No Transformation)
interface HotelDetailResponse {
  data: {
    id: string;
    name: string;
    hotelDescription: string;
    starRating: number;
    rating: number;
    reviewCount: number;
    main_photo: string;
    hotelImages: Array<{
      url: string;
      urlHd: string;
      caption: string;
      defaultImage: boolean;
    }>;
    hotelFacilities: string[];
    address: string;
    city: string;
    country: string;
    // ... other properties
  }
}
```

**Frontend Integration:**
- `HotelHeader.vue` accesses data via `hotel.data.name`, `hotel.data.hotelImages`, etc.
- No data transformation layer needed - direct liteAPI format usage
- Type safety ensured through `types/liteAPI/hotel-data/hotels/hotel-details.ts`

## Error Handling & Resilience

### Timeout Management
- **Search API**: 30-second timeout with 2 retries
- **Details API**: 30-second timeout with 2 retries  
- **Rates API**: 30-second timeout with 2 retries
- **Booking APIs**: Standard timeout with immediate failure

### Error Recovery Strategies
1. **504 Gateway Timeout**: User-friendly timeout messages
2. **401 Unauthorized**: API key validation errors
3. **400 Bad Request**: Parameter validation feedback
4. **404 Not Found**: Hotel/endpoint not found handling
5. **Network Errors**: Connection failure recovery

### Caching Strategy
- **Server-Side**: 10-minute cache for hotel details
- **Client-Side**: 5-minute cache for transformed hotel data
- **Rate Data**: No caching (real-time availability required)
- **Search Results**: No caching (dynamic content)

## Environment Configuration

### Required Environment Variables
```env
LITEAPI_API_KEY=your_api_key_here
LITEAPI_BASE_URL=https://api.liteapi.travel/v3.0
```

### Nuxt Runtime Config
```typescript
// nuxt.config.ts
runtimeConfig: {
  liteApiKey: process.env.LITEAPI_API_KEY,
  liteApiBaseUrl: process.env.LITEAPI_BASE_URL
}
```

## API Response Examples

### Hotel Search Response
```json
{
  "data": [
    {
      "id": "hotel_12345",
      "name": "Grand Hotel Example",
      "latitude": 40.7128,
      "longitude": -74.0060,
      "star_rating": 4,
      "address": "123 Main St",
      "city": "New York",
      "country": "US",
      "main_photo_url": "https://example.com/image.jpg"
    }
  ],
  "total": 1
}
```

### Hotel Rates Response
```json
{
  "data": [
    {
      "hotelId": "hotel_12345",
      "roomTypes": [
        {
          "roomTypeId": "room_456",
          "offerId": "offer_789",
          "rates": [
            {
              "rateId": "rate_101",
              "name": "Standard Room",
              "retailRate": {
                "total": [{"amount": 150.00, "currency": "USD"}],
                "initialPrice": [{"amount": 135.00, "currency": "USD"}]
              }
            }
          ]
        }
      ]
    }
  ],
  "sessionId": "session_abc123"
}
```

## Implementation Notes

### Critical Booking Flow Requirements
1. **Session Management**: `sessionId` from rates response must be preserved
2. **Offer ID Handling**: `offerId` from rates is required for prebook
3. **Expiration Handling**: Prebook responses have time limits
4. **Payment Integration**: Transaction IDs required for final booking

### Performance Optimizations
1. **Parallel API Calls**: Multiple endpoint calls batched where possible
2. **Intelligent Caching**: Different cache strategies for different data types
3. **Request Timeout Tuning**: Balanced timeouts for reliability vs. performance
4. **Error Recovery**: Graceful degradation when APIs are slow/unavailable

### Security Considerations
1. **API Key Protection**: Server-side only, never exposed to client
2. **Input Validation**: All user inputs validated before API calls
3. **Error Information**: Sanitized error messages to prevent information leakage
4. **Rate Limiting**: Implemented via liteAPI's built-in rate limiting

## Recent Improvements (Dynamic Search Implementation)

### Worldwide City Search Support
The application has been enhanced to support **any city worldwide** without requiring predefined mappings:

#### Before (Limited):
- Frontend maintained hardcoded `cityToCountry` mappings for ~30 cities
- Users could only search for predefined cities (Paris, London, New York, etc.)
- Adding new cities required code changes and deployments

#### After (Universal):
- **Zero hardcoded city limitations** - users can search for any city globally
- **Dynamic country resolution** via liteAPI's `/data/places` endpoint
- **Automatic fallback handling** for ambiguous or misspelled city names
- **Real-time geographic intelligence** without manual maintenance

### Implementation Details

#### Backend Enhancement (`server/api/liteapi/data/hotels/search.post.ts`)
```typescript
// Dynamic country resolution function
async function resolveCountryCode(cityName: string, apiKey: string): Promise<string | null> {
  const placesResponse = await $fetch('/data/places', {
    query: { textQuery: cityName.trim() }
  });
  
  // Intelligent matching prioritizing cities/localities
  const cityPlace = places.find(place => {
    const types = place.types || [];
    return types.includes('locality') || types.includes('political');
  });
  
  return extractCountryCode(cityPlace.formattedAddress);
}
```

#### Frontend Simplification
- **`pages/index.vue`**: Removed hardcoded city mappings, passes city name only
- **`pages/hotel/search.vue`**: Commented out static mappings, relies on backend resolution
- **Universal UX**: Users can type any city name naturally

### Error Handling Improvements
- **Invalid Cities**: Clear messaging when cities cannot be resolved
- **Ambiguous Results**: Intelligent ranking of place results
- **Network Issues**: Graceful fallback with helpful error messages
- **Timeout Handling**: 10-second timeout for place resolution with retry logic

### Performance Considerations
- **Caching Strategy**: Place resolution results could be cached for frequently searched cities
- **Minimal Overhead**: Places API call only when country code not already known
- **Parallel Processing**: City resolution doesn't block other search operations

This enhancement transforms the application from a limited-city search tool to a truly global hotel discovery platform, capable of handling search requests for any populated location worldwide without manual intervention or code updates.