# Hotel Booking Data Fetching Flow

This document explains the complete data fetching flow from the homepage to hotel search results to hotel details pages, including performance monitoring and API interactions.

## 📊 Flow Overview

```
Index Page → Hotel Search → Hotel Details → Room Rates
     ↓            ↓             ↓            ↓
   Search       Hotel         Hotel       Rate
   Form         API           Details     API
                              API
```

## 🏠 1. Index Page (Home)

### Location: `pages/index.vue` (not shown but assumed)

**User Actions:**
- User enters search criteria (city, dates, guests)
- Submits search form

**Navigation:**
```javascript
// Form submission navigates to search page with query parameters
router.push({
  path: '/hotel/search',
  query: {
    city: 'Paris',
    checkin: '2024-01-15',
    checkout: '2024-01-20',
    adults: 2
  }
})
```

---

## 🔍 2. Hotel Search Page

### Location: `pages/hotel/search.vue`

### 2.1 Component Initialization

**On Mount (lines 470-489):**
```javascript
onMounted(() => {
  // Initialize search from query parameters
  initializeSearchFromQuery();
  
  // Setup view toggle indicators
  nextTick(() => {
    setTimeout(initializeViewToggleIndicator, 100);
  });
  
  // Event listeners for responsive design
  window.addEventListener('resize', updateViewToggleIndicator);
});
```

### 2.2 Search Parameter Extraction

**Query Parameter Processing (lines 402-446):**
```javascript
const initializeSearchFromQuery = () => {
  const query = route.query;
  
  // Extract search parameters from URL
  if (query.city) searchParams.cityName = query.city as string;
  if (query.checkin && query.checkout) {
    searchParams.checkin = query.checkin as string;
    searchParams.checkout = query.checkout as string;
  }
  if (query.adults) searchParams.adults = parseInt(query.adults as string) || 2;
  
  // Auto-search if minimum parameters are present
  if (searchParams.cityName && searchParams.checkin && searchParams.checkout) {
    console.log('✅ Search Page: Auto-searching with query parameters');
    performSearch();
  } else {
    console.log('❌ Search Page: Missing required parameters, redirecting to home');
    router.push('/');
  }
};
```

### 2.3 Hotel Search Execution

**Main Search Function (lines 245-296):**
```javascript
const performSearch = async () => {
  // Validation
  if (!searchParams.cityName || !searchParams.checkin || !searchParams.checkout) {
    error.value = 'Please enter required search criteria';
    return;
  }

  isLoading.value = true;
  searchCompleted.value = false;
  hiddenHotels.value.clear();

  try {
    // Use composable that handles city resolution + hotel search
    const searchData = {
      cityName: searchParams.cityName,
      checkin: searchParams.checkin,
      checkout: searchParams.checkout,
      adults: searchParams.adults,
    };

    const response = await searchHotelsComposable(searchData);
    
    // Handle response
    if (response && response.data && Array.isArray(response.data)) {
      hotels.value = { data: response.data };
    } else {
      hotels.value = { data: [] };
    }
  } catch (err) {
    error.value = err.message || 'Failed to search hotels';
  } finally {
    isLoading.value = false;
  }
};
```

### 2.4 Hotel Search Composable

**Location: `composables/liteapi/data/hotels/useHotelSearch.ts`**

**Two-Step Search Process (lines 26-75):**
```javascript
const searchHotels = async (params) => {
  // Step 1: Resolve city to country code
  console.log('🔍 Step 1: Resolving city to country code...');
  
  const placesResponse = await $fetch('/api/liteapi/data/places', {
    method: 'GET',
    query: { query: params.cityName }
  });

  // Extract country code from places response
  const countryCode = placesResponse.data?.[0]?.countryCode;
  
  // Step 2: Search hotels with resolved country code
  console.log('🔍 Step 2: Searching hotels...');
  
  const hotelSearchParams = {
    countryCode,
    cityName: params.cityName,
    checkin: params.checkin,
    checkout: params.checkout,
    currency: params.currency || 'USD',
    guestNationality: params.guestNationality || 'US',
    adults: params.adults || 2,
    limit: params.limit || 50
  };

  const hotelsResponse = await $fetch('/api/liteapi/data/hotels/search', {
    method: 'POST',
    body: hotelSearchParams
  });

  return hotelsResponse;
};
```

### 2.5 Hotel Card Rendering

**Hotel Grid Display (lines 58-75):**
```vue
<div v-if="currentView === 'list'" class="hotels-grid">
  <HotelCard
    v-for="hotel in hotels?.data"
    :key="hotel.id"
    :hotel="hotel"
    :search-params="{
      checkin: searchParams.checkin,
      checkout: searchParams.checkout,
      adults: searchParams.adults,
      currency: 'USD',
      guestNationality: 'US',
      countryCode: resolvedCountryCode,
      city: searchParams.cityName
    }"
    @view-details="viewHotelDetails"
    @hotel-hidden="handleHotelHidden"
  />
</div>
```

### 2.6 Hotel Card Price Fetching

**Individual Price Loading (HotelCard component lines 148-222):**
```javascript
const fetchPrice = async () => {
  // Each hotel card fetches its own pricing data
  const ratesRequest = {
    hotelIds: [props.hotel.id], // Single hotel per request
    checkin: props.searchParams.checkin,
    checkout: props.searchParams.checkout,
    currency: props.searchParams.currency || 'USD',
    guestNationality: props.searchParams.guestNationality || 'US',
    countryCode: props.searchParams.countryCode || 'US',
    occupancies: [{ adults: props.searchParams.adults }]
  };

  const response = await fetchHotelRates(ratesRequest);
  
  // Extract minimum price for display
  const price = getMinimumPrice(props.hotel.id);
  hotelPrice.value = price;
};
```

### 2.7 Navigation to Hotel Details

**Hotel Card Click Handler (lines 298-328):**
```javascript
const viewHotelDetails = (hotelId: string) => {
  // Find hotel and create SEO-friendly URL
  const hotel = hotels.value?.data.find((h) => h.id === hotelId);
  const hotelName = hotel?.name
    ? hotel.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
    : hotelId;

  // Preserve search parameters for room rates
  const queryParams = new URLSearchParams({
    id: hotelId,
    checkin: searchParams.checkin,
    checkout: searchParams.checkout,
    adults: searchParams.adults.toString(),
    currency: 'USD',
    guestNationality: 'US',
    countryCode: resolvedCountryCode.value || '',
    city: searchParams.cityName || '',
  });

  const hotelUrl = `/hotel/${hotelName}?${queryParams.toString()}`;
  
  // Open in new tab (PERFORMANCE ISSUE: Full page navigation)
  window.open(hotelUrl, '_blank');
};
```

---

## 🏨 3. Hotel Details Page

### Location: `pages/hotel/[name].vue`

### 3.1 Component Initialization

**Route Parameter Extraction (lines 102-104):**
```javascript
const route = useRoute();
const router = useRouter();
const hotelId = route.query.id as string; // Hotel ID from query params
```

**Search Parameters Setup (lines 423-435):**
```javascript
onMounted(() => {
  loadHotelDetails();

  // Extract search parameters for room rates
  const query = route.query;
  if (query.checkin && query.checkout && query.countryCode) {
    searchParams.value = {
      checkin: query.checkin as string,
      checkout: query.checkout as string,
      adults: parseInt(query.adults as string) || 2,
      currency: (query.currency as string) || 'USD',
      guestNationality: (query.guestNationality as string) || 'US',
      countryCode: query.countryCode as string,
      city: (query.city as string) || '',
    };
  }
});
```

### 3.2 Hotel Details Fetching

**Main Loading Function (lines 243-323):**
```javascript
const loadHotelDetails = async () => {
  if (!hotelId) {
    error.value = 'Hotel ID not provided';
    return;
  }

  // Performance monitoring
  const startTime = performance.now();
  console.log('⏱️ Starting hotel details fetch at:', new Date().toISOString());

  isLoading.value = true;
  error.value = '';

  try {
    const response = await fetchHotelDetails(hotelId);
    
    // Performance metrics
    const endTime = performance.now();
    const loadTime = endTime - startTime;
    console.log(`⚡ Hotel details loaded in ${loadTime.toFixed(2)}ms`);

    hotel.value = response;
    
    // Initialize other components
    initializeRoomImagesLoading();
    
    // Set page metadata
    if (response?.data) {
      useHead({
        title: `${response.data.name} - Hotel Details`,
        meta: [{
          name: 'description',
          content: `Book ${response.data.name} in ${response.data.city}, ${response.data.country}.`
        }]
      });
    }
  } catch (err) {
    // Comprehensive error handling for different scenarios
    if (err.statusCode === 504) {
      error.value = 'Hotel details are taking longer than expected to load. Please try again.';
    } else if (err.statusCode === 404) {
      error.value = `Hotel not found. The hotel with ID "${hotelId}" may have been removed.`;
    }
    // ... other error handling
  } finally {
    isLoading.value = false;
  }
};
```

### 3.3 Hotel Details Composable

**Location: `composables/liteapi/data/hotels/useHotelDetails.ts`**

**Fetch Implementation with Performance Monitoring (lines 14-90):**
```javascript
const fetchHotelDetails = async (hotelId: string) => {
  // Client-side cache check
  const cached = detailsCache.get(hotelId);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    console.log('⚡ CLIENT: Using cached hotel details for ID:', hotelId);
    return cached.data;
  }

  // Detailed performance monitoring
  const clientStartTime = performance.now();
  console.log('🚀 CLIENT: Starting hotel details fetch');

  try {
    // API call timing
    const apiStartTime = performance.now();
    const response = await $fetch(`/api/liteapi/data/hotels/${hotelId}`);
    const apiEndTime = performance.now();
    
    // Processing timing
    const processingStartTime = performance.now();
    
    // Cache the response
    detailsCache.set(hotelId, { data: response, timestamp: Date.now() });
    hotelDetails.value = response;
    
    const processingEndTime = performance.now();
    
    // Performance breakdown
    const apiDuration = apiEndTime - apiStartTime;
    const processingDuration = processingEndTime - processingStartTime;
    const totalDuration = processingEndTime - clientStartTime;
    
    console.log(`📊 CLIENT: Performance breakdown:
      - API call: ${apiDuration.toFixed(2)}ms (${((apiDuration/totalDuration)*100).toFixed(1)}%)
      - Data processing: ${processingDuration.toFixed(2)}ms`);

    return response;
  } catch (err) {
    console.error('❌ CLIENT: Error fetching hotel details:', err);
    throw err;
  }
};
```

### 3.4 Hotel Details Server API

**Location: `server/api/liteapi/data/hotels/[id].get.ts`**

**Server-Side Processing with Performance Monitoring:**
```javascript
export default defineEventHandler(async (event) => {
  const hotelId = getRouterParam(event, 'id');
  
  // Server-side cache check
  const cached = hotelCache.get(hotelId);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    console.log('⚡ SERVER: Using cached hotel details');
    return cached.data;
  }

  // Performance monitoring
  const serverStartTime = performance.now();
  console.log('🚀 SERVER: Starting liteAPI request');

  try {
    // liteAPI call timing
    const liteApiStartTime = performance.now();
    const response = await $fetch(`${config.liteApiBaseUrl}/data/hotel`, {
      method: 'GET',
      headers: { 'X-API-Key': config.liteApiKey },
      query: { hotelId: hotelId, timeout: 20 },
      timeout: 30000,
      retry: 2,
      retryDelay: 2000
    });
    const liteApiEndTime = performance.now();

    // Response processing timing
    const processingStartTime = performance.now();
    
    // Validate and cache response
    if (!response || !response.data) {
      throw createError({ statusCode: 500, statusMessage: 'Invalid response structure' });
    }
    
    hotelCache.set(hotelId, { data: response, timestamp: Date.now() });
    
    const processingEndTime = performance.now();
    
    // Performance breakdown
    const liteApiDuration = liteApiEndTime - liteApiStartTime;
    const processingDuration = processingEndTime - processingStartTime;
    const totalDuration = processingEndTime - serverStartTime;
    
    console.log(`📊 SERVER: Performance breakdown:
      - liteAPI call: ${liteApiDuration.toFixed(2)}ms (${((liteApiDuration/totalDuration)*100).toFixed(1)}%)
      - Response processing: ${processingDuration.toFixed(2)}ms`);

    return response;
  } catch (error) {
    // Comprehensive error handling for timeouts, network issues, etc.
    if (error.name === 'TimeoutError') {
      throw createError({ statusCode: 504, statusMessage: 'Request timeout' });
    }
    throw error;
  }
});
```

---

## 🛏️ 4. Room Rates Fetching

### Location: `components/RoomRates.vue`

### 4.1 Component Integration

**Room Rates Component Usage (hotel details page line 60):**
```vue
<RoomRates :hotel="hotel" :hotel-id="hotelId" :search-params="searchParams" />
```

### 4.2 Room Rates Data Fetching

**Fetch Implementation with Performance Monitoring (lines 179-264):**
```javascript
const fetchRoomRates = async () => {
  // Validation
  if (!props.hotelId || !props.searchParams.checkin || !props.searchParams.checkout) {
    console.log('⚠️ ROOM_RATES: Missing required parameters');
    return;
  }

  // Performance monitoring
  const roomRatesStartTime = performance.now();
  console.log('🚀 ROOM_RATES: Starting room rates fetch');

  roomRatesLoading.value = true;
  roomRatesError.value = '';

  try {
    // API call timing
    const apiStartTime = performance.now();
    const response = await fetchHotelRates({
      checkin: props.searchParams.checkin,
      checkout: props.searchParams.checkout,
      countryCode: props.searchParams.countryCode,
      currency: props.searchParams.currency,
      guestNationality: props.searchParams.guestNationality,
      occupancies: [{ adults: props.searchParams.adults }],
    });
    const apiEndTime = performance.now();

    // Data processing timing
    const processingStartTime = performance.now();
    
    // Find hotel-specific rates
    const currentHotelRates = response.data?.find((data) => data.hotelId === props.hotelId);
    
    if (currentHotelRates) {
      roomRatesData.value = currentHotelRates;
      console.log('✅ ROOM_RATES: Room rates loaded successfully:', {
        roomTypesCount: currentHotelRates.roomTypes?.length || 0,
        totalRatesCount: currentHotelRates.roomTypes?.reduce((acc, rt) => acc + (rt.rates?.length || 0), 0) || 0
      });
    } else {
      console.log('⚠️ ROOM_RATES: No rates found for this hotel');
      roomRatesData.value = null;
    }

    const processingEndTime = performance.now();
    
    // Performance metrics
    const apiDuration = apiEndTime - apiStartTime;
    const processingDuration = processingEndTime - processingStartTime;
    const totalDuration = processingEndTime - roomRatesStartTime;
    
    console.log(`📊 ROOM_RATES: Performance breakdown:
      - API call: ${apiDuration.toFixed(2)}ms (${((apiDuration/totalDuration)*100).toFixed(1)}%)
      - Data processing: ${processingDuration.toFixed(2)}ms`);

  } catch (err) {
    console.error('❌ ROOM_RATES: Error fetching room rates:', err);
    roomRatesError.value = err.message || 'Failed to load room rates';
  } finally {
    roomRatesLoading.value = false;
  }
};
```

### 4.3 Rates Server API

**Location: `server/api/liteapi/rates/hotels.post.ts`**

**Server-Side Rates Processing with Performance Monitoring:**
```javascript
export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  // Performance monitoring
  const ratesStartTime = performance.now();
  console.log('🚀 RATES_API: Starting rates request');

  try {
    // liteAPI call timing
    const liteApiStartTime = performance.now();
    const response = await $fetch(`${config.liteApiBaseUrl}/hotels/rates`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': config.liteApiKey
      },
      body: payload,
      timeout: 30000,
      retry: 2,
      retryDelay: 1000
    });
    const liteApiEndTime = performance.now();

    // Response processing timing
    const processingStartTime = performance.now();
    
    // Ensure sessionId is propagated to each hotel data
    if (response.sessionId && response.data) {
      response.data.forEach(hotelData => {
        hotelData.sessionId = response.sessionId;
      });
    }
    
    const processingEndTime = performance.now();
    
    // Performance breakdown
    const liteApiDuration = liteApiEndTime - liteApiStartTime;
    const processingDuration = processingEndTime - processingStartTime;
    const totalDuration = processingEndTime - ratesStartTime;
    
    console.log(`📊 RATES_API: Performance breakdown:
      - liteAPI call: ${liteApiDuration.toFixed(2)}ms (${((liteApiDuration/totalDuration)*100).toFixed(1)}%)
      - Response processing: ${processingDuration.toFixed(2)}ms`);

    return response;
  } catch (error) {
    console.error('❌ RATES_API: Error in hotel rates endpoint:', error);
    throw error;
  }
});
```

---

## 🚨 Performance Issues Identified

### 1. **Full Page Navigation** (Major Issue)
- **Problem**: Using `window.open()` and `window.location.href` instead of SPA navigation
- **Location**: Hotel search page lines 327, 369
- **Impact**: Loses SPA benefits, slower navigation, full page reloads

### 2. **N+1 API Problem** (Major Issue)
- **Problem**: Each hotel card makes individual API calls for pricing
- **Location**: HotelCard component lines 148-222
- **Impact**: 20 hotels = 20+ concurrent API requests, potential rate limiting

### 3. **liteAPI Response Time** (External Issue)
- **Problem**: liteAPI takes 20-30 seconds to respond
- **Evidence**: 30-second timeouts, multiple retries configured
- **Impact**: Poor user experience, perceived application slowness

### 4. **Sequential Data Dependencies**
- **Problem**: Hotel details → Room rates → Pricing (waterfall loading)
- **Impact**: Cumulative loading time, no parallel processing

---

## 📈 Performance Monitoring Implementation

### Console Log Patterns

The performance monitoring logs follow this pattern:

```
🚀 [COMPONENT]: Starting [operation] at: [timestamp]
📡 [COMPONENT]: Making API request...
⚡ [COMPONENT]: API call completed in [time]ms
🔧 [COMPONENT]: Data processing took [time]ms
⏱️ [COMPONENT]: Total time: [time]ms
📊 [COMPONENT]: Performance breakdown:
  - API call: [time]ms ([percentage]%)
  - Data processing: [time]ms ([percentage]%)
✅ [COMPONENT]: [Operation] successfully completed
```

**Component Prefixes:**
- `CLIENT:` - Frontend/browser operations
- `SERVER:` - Backend API operations  
- `RATES_API:` - Room rates specific operations
- `ROOM_RATES:` - Component-level room rates operations

---

## 🔧 Recommended Optimizations

### 1. **Implement SPA Navigation**
```javascript
// Replace window.open() with Vue Router
await router.push({
  path: `/hotel/${hotelName}`,
  query: queryParams
});
```

### 2. **Batch Price Requests**
```javascript
// Fetch rates for multiple hotels in single request
const ratesRequest = {
  hotelIds: hotels.map(h => h.id), // Batch request
  // ... other params
};
```

### 3. **Parallel Data Loading**
```javascript
// Load hotel details and room rates in parallel
const [hotelDetails, roomRates] = await Promise.all([
  fetchHotelDetails(hotelId),
  fetchHotelRates(ratesParams)
]);
```

### 4. **Implement Progressive Loading**
- Show hotel details immediately
- Load room rates in background
- Add skeleton states for better UX

### 5. **Reduce API Timeouts**
- Change from 30 seconds to 10-15 seconds max
- Implement fallback strategies for slow responses

---

## 📊 Data Flow Summary

1. **Index → Search**: User submits form, navigates with query params
2. **Search Initialization**: Extract params, auto-search if valid
3. **City Resolution**: Convert city name to country code via places API
4. **Hotel Search**: Fetch hotels using resolved country code
5. **Price Fetching**: Each hotel card fetches individual pricing (N+1 issue)
6. **Hotel Selection**: Navigate to details with preserved search context
7. **Hotel Details**: Fetch complete hotel information with performance monitoring
8. **Room Rates**: Fetch available rooms and pricing for selected dates
9. **Booking Flow**: Navigate to checkout with room selection

This flow demonstrates a functional but performance-challenged implementation that would benefit from the optimizations outlined above.