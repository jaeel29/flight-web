# LiteAPI Hotel Integration Guide

Complete setup and integration documentation for the LiteAPI hotel booking system in the Nuxt 4 travel platform.

---

## 🚀 Quick Setup

### Step 1: Get Your API Key

1. Go to [liteAPI Dashboard](https://dashboard.liteapi.travel/)
2. Sign up for an account if you don't have one
3. Get your API key from the dashboard

### Step 2: Configure Environment Variables

Create a `.env` file in your project root:

```env
# liteAPI Configuration
LITEAPI_API_KEY=your_actual_api_key_here
LITEAPI_BASE_URL=https://api.liteapi.travel/v3.0

# Optional: Environment setting
NODE_ENV=development
```

**Important**: Replace `your_actual_api_key_here` with your real API key from the liteAPI dashboard.

### Step 3: Test the Integration

1. Start your development server: `yarn dev`
2. Navigate to `/hotel/search` in your browser
3. Try searching for hotels by entering any city name and dates

---

## 🏗️ Integration Architecture

### Base Configuration
- **Base URL**: `https://api.liteapi.travel/v3.0`
- **Booking URL**: `https://book.liteapi.travel/v3.0`
- **Authentication**: API Key via `X-API-Key` header
- **Content Type**: `application/json`

### Server-Side API Routes (`/server/api/liteapi/`)

#### Search Flow (`data/hotels/search.post.ts`)
1. **Dynamic Country Resolution**: Auto-resolves country codes for ANY city using `/data/places` endpoint
2. **Universal City Support**: No longer limited to hardcoded city lists - supports worldwide search
3. **Hotel Fetching**: Retrieves hotels using `/data/hotels` with resolved country code
4. **Response Transformation**: Converts liteAPI format to internal format
5. **Error Handling**: Comprehensive error handling with timeout management

#### Hotel Details (`data/hotels/[id].get.ts`)
1. **Caching Layer**: 10-minute in-memory cache for performance
2. **Detail Fetching**: Uses `/data/hotel` endpoint
3. **Error Recovery**: Handles timeouts and API failures gracefully

#### Rate Management (`rates/hotels.post.ts`)
1. **Request Validation**: Validates occupancy and date parameters
2. **Session Propagation**: Ensures sessionId is included in responses
3. **Rate Processing**: Handles complex liteAPI rate structures

#### Booking Flow (`booking/prebook.post.ts`, `booking/book.post.ts`)
1. **Two-Step Process**: Prebook → Payment → Final Booking
2. **Guest Validation**: Validates required guest information
3. **Payment Integration**: Handles different payment methods

---

## 🔧 API Endpoints Used

### 1. Hotel Search & Data Endpoints

#### `/data/places` - Dynamic Location Resolution
- **Method**: GET
- **Purpose**: Dynamically resolve ANY city name to country codes for worldwide hotel search
- **Parameters**: `textQuery` - City name to search for (supports cities worldwide)
- **Implementation**: `server/api/liteapi/data/hotels/search.post.ts:100`
- **Features**: 
  - Supports exact and partial city name matches
  - Prioritizes locality/political types for better accuracy
  - Handles common country name variations (UK→GB, USA→US, etc.)

#### `/data/hotels` - Hotel Listings
- **Method**: GET  
- **Purpose**: Get list of hotels in a specific location
- **Parameters**:
  - `countryCode`: ISO country code (automatically resolved from city name)
  - `cityName`: City name for hotel search (any city worldwide)
- **Implementation**: `server/api/liteapi/data/hotels/search.post.ts:228`
- **Timeout**: 30 seconds with 2 retries

#### `/data/hotel` - Hotel Details
- **Method**: GET
- **Purpose**: Get detailed information for a specific hotel
- **Parameters**: `hotelId` - Unique hotel identifier
- **Implementation**: `server/api/liteapi/data/hotels/[id].get.ts:42`
- **Caching**: 10-minute server-side cache

### 2. Rate & Pricing Endpoints

#### `/hotels/rates` - Hotel Rates
- **Method**: POST
- **Purpose**: Get pricing and availability for hotels
- **Implementation**: `server/api/liteapi/rates/hotels.post.ts:64`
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

### 3. Booking Endpoints

#### `/rates/prebook` - Create Booking Reservation
- **Method**: POST
- **Purpose**: Create a temporary booking reservation
- **Implementation**: `server/api/liteapi/booking/prebook.post.ts:74`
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

#### `/rates/book` - Confirm Final Booking
- **Method**: POST
- **Purpose**: Confirm and finalize the booking with payment
- **Implementation**: `server/api/liteapi/booking/book.post.ts:53`
- **Request Body**:
  ```json
  {
    "prebookId": "prebook_id_from_prebook_response",
    "paymentMethod": "TRANSACTION",
    "transactionId": "payment_transaction_id"
  }
  ```

---

## 📱 Frontend Integration

### Composables (`/app/composables/liteapi/`)

#### `useHotelDetails.ts` - Hotel Information
- **Path**: `composables/liteapi/data/hotels/useHotelDetails.ts`
- **Detail Fetching**: `fetchHotelDetails(hotelId: string)` 
- **Client Caching**: 5-minute frontend cache
- **Data Structure**: Works with liteAPI's `HotelDetailResponse` format
- **Type Safety**: Uses `types/liteAPI/hotel-data/hotels/hotel-details.ts`
- **Image Processing**: Handles `hotelImages` array with `url`, `urlHd`, and `defaultImage` properties

#### `useHotelRates.ts` - Pricing & Rates
- **Rate Fetching**: `fetchHotelRates(params: HotelRatesRequest)`
- **Price Calculation**: `getMinInitialPrice()` for price comparisons
- **Location Rates**: `fetchLocationHotelRates()` for multiple hotels
- **Single Hotel Rates**: `fetchSingleHotelRate()` for specific properties

### Data Flow

#### 1. Hotel Search Process (Dynamic Resolution)
```
User Input (ANY city worldwide) → Frontend (/pages/index.vue)
→ /api/liteapi/data/hotels/search (no countryCode required)
→ resolveCountryCode() → /data/places (automatic resolution)
→ /data/hotels (with resolved countryCode) → Transform Response 
→ Frontend Display
```

#### 2. Hotel Details Process
```
Hotel Selection → useHotelDetails.getHotelDetails() → /api/liteapi/data/hotels/[id]
→ Check Cache → /data/hotel → Transform & Cache → Display Details
```

#### 3. Rate Fetching Process
```
Search Dates → useHotelRates.fetchHotelRates() → /api/liteapi/rates/hotels
→ /hotels/rates → Session Management → Rate Display
```

#### 4. Booking Process
```
Room Selection → Prebook API → /rates/prebook
→ Guest Info Form → Payment Processing → Book API → /rates/book
→ Confirmation Display
```

---

## 🎯 Key Features & Improvements

### Worldwide City Search Support
The application supports **any city worldwide** without requiring predefined mappings:

#### Before (Limited):
- Frontend maintained hardcoded `cityToCountry` mappings for ~30 cities
- Users could only search for predefined cities (Paris, London, New York, etc.)
- Adding new cities required code changes and deployments

#### After (Universal):
- **Zero hardcoded city limitations** - users can search for any city globally
- **Dynamic country resolution** via liteAPI's `/data/places` endpoint
- **Automatic fallback handling** for ambiguous or misspelled city names
- **Real-time geographic intelligence** without manual maintenance

### Enhanced Pricing Strategy
The pricing system uses a **multi-source fallback strategy** to maximize price availability:

**Room-level prices (highest priority):**
1. `offerInitialPrice` - Best available offer price
2. `offerRetailRate` - Standard retail rate
3. `suggestedSellingPrice` - Recommended selling price

**Rate-level prices (fallback):**
1. `retailRate.initialPrice` - Initial retail price
2. `retailRate.total` - Total rate price
3. `retailRate.suggestedSellingPrice` - Suggested rate price

### Hotel Search Optimization
- **Removed Hotel Limit**: The hotel search now returns ALL available hotels instead of limiting to 20
- **Better Coverage**: More hotels available for rate requests, improving pricing success rate
- **Smart Visibility**: Hotels are only hidden from the DOM if ALL pricing sources fail
- **Improved Success Rate**: Pricing success rate improved from ~18% (37/200) to much higher rates

---

## 🔒 Security & Performance

### Error Handling & Resilience

#### Timeout Management
- **Search API**: 30-second timeout with 2 retries
- **Details API**: 30-second timeout with 2 retries  
- **Rates API**: 30-second timeout with 2 retries
- **Booking APIs**: Standard timeout with immediate failure

#### Error Recovery Strategies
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

### Security Considerations
1. **API Key Protection**: Server-side only, never exposed to client
2. **Input Validation**: All user inputs validated before API calls
3. **Error Information**: Sanitized error messages to prevent information leakage
4. **Rate Limiting**: Implemented via liteAPI's built-in rate limiting

---

## 🛠️ Troubleshooting

### Common Issues

#### 401 Unauthorized Error
This means your API key is not configured correctly:
- Check that your `.env` file exists in the project root
- Verify the API key is correct and not expired
- Restart your development server after creating/modifying the `.env` file

#### No Hotels Found
This could mean:
- The API key is working but no hotels available for your search criteria
- Try different countries or cities
- Check the liteAPI documentation for supported locations

#### API Key Not Found Error
- Make sure the `.env` file is not in your `.gitignore` (for local development)
- For production, set the environment variable in your hosting platform

### Debugging Tips

#### Pricing Issues
If hotels are not showing prices, check the browser console for detailed logs:
- **Hotel ID Matching**: Look for logs showing whether hotel IDs match between search and rates
- **Price Source Detection**: Check which price sources are being found/used
- **API Response Structure**: Verify the rates API is returning expected data structure

#### Performance Monitoring
- **Rate Success**: Monitor the pricing success rate in console logs
- **API Response Times**: Check for timeout issues with rate requests
- **Error Patterns**: Identify common pricing failure patterns

---

## 📊 Type Definitions

### Key TypeScript Interfaces

#### Hotel Search Types (`types/liteAPI/`)
- `HotelRatesRequest`: Rate fetching parameters
- `HotelRatesResponse`: Rate API response structure
- `PriceAmount`: Currency and amount structure
- `RoomType`: Room type with rates and offers
- `RetailRate`: Detailed pricing breakdown

#### LiteAPI Response Types
- `HotelDetailResponse`: Complete hotel detail structure
- `HotelRatesResponse`: Rate response with weather data
- `HotelImage`: Image metadata and URLs
- `CancellationPolicies`: Booking cancellation rules

### Hotel Details Data Structure
The application works directly with liteAPI's native response format:

```typescript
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

---

## 🚦 Implementation Notes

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

---

## 📚 Next Steps

Once the integration is working, you can:

- Implement additional hotel filters
- Add booking functionality enhancements
- Customize the UI components further
- Add more search filters
- Optimize rate fetching strategies
- Implement user reviews and ratings

For more information, check the [liteAPI documentation](https://docs.liteapi.travel/).

---

*This guide covers the complete LiteAPI integration from setup to advanced implementation details. The integration demonstrates a production-ready hotel booking system with worldwide search capabilities.*