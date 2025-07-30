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

### Testing & Quality
- **Playwright**: E2E testing framework configured with test files in `/playwright/`
- **ESLint/Prettier**: Dependencies installed but no configuration files present yet
- No lint/test commands in package.json scripts currently

## Architecture Overview

This is a **Nuxt 4** travel booking platform with hotel search and booking capabilities, built with Vue 3 and TypeScript. The application integrates with **liteAPI** for hotel data and booking functionality, **Supabase** for authentication and database, and **Stripe** for payment processing.

### Key Technologies
- **Nuxt 4** - Vue.js framework with SSR/SSG capabilities
- **Vue 3** with Composition API and TypeScript
- **Pinia** - State management with persistence
- **Supabase** - Authentication, database, and user management
- **Stripe** - Payment processing integration
- **liteAPI** - Hotel booking API integration
- **Mapbox** - Maps and location services
- **Playwright** - E2E testing and browser automation
- **SCSS** - Styling with custom breakpoints
- **VueUse** - Utility composables

### Project Structure

#### Pages & Routing
- `/` - Homepage with search functionality
- `/hotel/search` - Hotel search results
- `/hotel/[name]` - Hotel details page
- `/checkout` - Booking checkout flow
- `/me/*` - User profile, bookings, and wishlist
- Authentication: `/login`, `/signup`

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
# LiteAPI (Hotel booking)
LITEAPI_API_KEY=your_api_key_here
LITEAPI_BASE_URL=https://api.liteapi.travel/v3.0

# Mapbox (Maps)
MAPBOX_ACCESS_TOKEN=your_mapbox_token

# Supabase (Auth & Database)
SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_supabase_anon_key

# Stripe (Payments)
STRIPE_SECRET_KEY=your_stripe_secret_key
NUXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
```

**Key Nuxt Configuration:**
- **Source Directory**: `app/` (configured with `srcDir`)
- Runtime config handles API keys securely (server-side only)
- Custom icon collections for airlines, illustrations, etc.
- SCSS breakpoints auto-imported globally
- Mapbox integration configured
- Pinia auto-imports enabled
- Supabase module with authentication routes configured

#### Type Definitions
- `types/liteAPI/` - Comprehensive liteAPI response types organized by feature
  - `hotel-data/` - Hotel details, reviews, facilities
  - `booking/` - Prebook and booking types
  - `rates/` - Hotel rates and pricing types
- `types/search.ts` - Search-related interfaces
- Complex nested types for rates, pricing, and booking data flow

#### State Management
- **Pinia stores** with persistence:
  - `booking.ts` - Booking flow state
  - `recentSearches.ts` - User search history
- **Composables** organized by feature:
  - `liteapi/` - LiteAPI integrations (hotels, rates, booking)
  - `useAuth.ts` - Supabase authentication
  - `useStripe.ts` - Payment processing
  - `useTheme.ts` - Theme management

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

### Testing

#### Playwright E2E Testing
- **Test files**: Located in `/playwright/` directory
- **Test categories**:
  - `hotel-search-test.js` - Hotel search functionality
  - `playwright-api-test.js` - API integration tests
  - `run-all-tests.js` - Test suite runner
- **Screenshots**: Automated test evidence stored in `/playwright/playwright-screenshots/`
- **API Testing**: Includes booking flow and responsive design validation

### Development Notes

#### Common Issues
- **Port conflicts**: Dev server auto-increments from 3000 to 3001
- **API timeouts**: liteAPI can be slow; server APIs have 30-second timeouts
- **Missing offerId**: Booking fails if room data lacks required liteAPI fields
- **Authentication**: Supabase redirects configured to exclude most public routes

#### Key Files for Understanding
- `nuxt.config.ts` - Complete app configuration with Supabase/Stripe setup
- `app/pages/checkout.vue` - Complex booking flow implementation
- `server/api/liteapi/` - All LiteAPI integrations organized by feature
- `types/liteAPI/` - All liteAPI type definitions organized by feature
- `app/composables/liteapi/` - API integration composables
- `playwright/` - E2E test suite with comprehensive coverage

#### CSS/SCSS Setup
- Breakpoints SCSS file auto-imported globally
- Custom icon collections configured for airlines, UI elements
- Scoped styles with shared color variables