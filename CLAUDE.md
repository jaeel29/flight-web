# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

### Core Commands
```bash
# Install dependencies
yarn install

# Start development server (usually on port 3000, may auto-increment to 3001)
yarn dev

# Build for production
yarn build

# Preview production build
yarn preview
```

### No Test/Lint Commands
This project currently has no test suite or lint commands configured in package.json.

## Architecture Overview

This is a **Nuxt 3** travel booking platform with hotel and flight search capabilities, built with Vue 3 and TypeScript. The application integrates with the **liteAPI** for hotel data and booking functionality.

### Key Technologies
- **Nuxt 3** - Vue.js framework with SSR/SSG capabilities
- **Vue 3** with Composition API and TypeScript
- **Pinia** - State management
- **SCSS** - Styling with custom breakpoints
- **liteAPI** - Hotel booking API integration
- **Mapbox** - Maps integration
- **VueUse** - Utility composables

### Project Structure

#### Pages & Routing
- `/stays` - Hotel search and results
- `/stays/[id]` - Hotel details page
- `/stays/checkout` - Booking checkout flow
- `/flights` - Flight search functionality

#### API Integration (liteAPI)
The application uses a **two-step hotel booking process**:
1. **Hotel Search**: Get available hotels for a location
2. **Rate Fetching**: Get pricing and availability for specific hotels
3. **Booking Flow**: Prebook → Payment → Confirmation

**Server API Routes** (`/server/api/hotels/`):
- `search.post.ts` - Hotel search by country/city
- `rates.post.ts` - Get rates for specific hotels
- `[id].get.ts` - Get hotel details (with 10-minute cache)
- `prebook.post.ts` - Create booking prebook
- `book.post.ts` - Confirm final booking

#### Configuration

**Environment Variables Required:**
```env
LITEAPI_API_KEY=your_api_key_here
LITEAPI_BASE_URL=https://api.liteapi.travel/v3.0
MAPBOX_ACCESS_TOKEN=your_mapbox_token
```

**Key Nuxt Configuration:**
- Runtime config handles API keys securely (server-side only)
- Custom icon collections for airlines, illustrations, etc.
- SCSS breakpoints auto-imported globally
- Mapbox integration configured
- Pinia auto-imports enabled

#### Type Definitions
- `types/hotels.ts` - Comprehensive liteAPI response types
- `types/flights.ts` - Flight-related interfaces
- Hotel booking flow uses complex nested types for rates, pricing, and booking data

#### State Management
- **Pinia stores** for global state
- **Composables** for API interactions:
  - `useHotels.ts` - Hotel search logic
  - `useHotelDetails.ts` - Single hotel data with caching
  - `useHotelRates.ts` - Rate fetching for hotels
  - `useLiteAPI.ts` - Base API utilities

#### Styling Architecture
- **CSS Reset** applied globally
- **Custom color system** in `colors.css`
- **Responsive breakpoints** in SCSS
- **Component-scoped styles** with shared variables
- **Typography system** with Inter and Libre Baskerville fonts

### Important Implementation Details

#### Hotel Booking Flow
1. User searches for hotels by country/city and dates
2. Results show hotels with pricing from rates API
3. User selects room → navigates to `/stays/checkout`
4. Guest info form → Payment form → Booking confirmation
5. **Critical**: Room data passed via query params contains `offerId` and `sessionId` required for booking

#### API Caching Strategy
- Hotel details: 10-minute server-side cache
- Hotel rates: 5-minute client-side cache
- Search results: No caching (real-time availability)

#### Error Handling
- 504 Gateway Timeout: Increased timeouts for slow liteAPI responses
- Comprehensive error logging in server APIs
- User-friendly error messages on frontend

### Development Notes

#### Common Issues
- **Port conflicts**: Dev server auto-increments from 3000 to 3001
- **API timeouts**: liteAPI can be slow; server APIs have 30-second timeouts
- **Missing offerId**: Booking fails if room data lacks required liteAPI fields

#### Key Files for Understanding
- `nuxt.config.ts` - Complete app configuration
- `pages/stays/checkout.vue` - Complex booking flow implementation
- `server/api/hotels/[id].get.ts` - Hotel details with caching
- `types/hotels.ts` - All liteAPI type definitions

#### CSS/SCSS Setup
- Breakpoints SCSS file auto-imported globally
- Custom icon collections configured for airlines, UI elements
- Scoped styles with shared color variables