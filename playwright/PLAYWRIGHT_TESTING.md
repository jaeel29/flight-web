# Playwright Testing Guide

This project now includes comprehensive Playwright testing capabilities for your travel website. The tests are organized into different categories with separate directories for screenshots.

## Test Structure

### 📁 Test Files
- `playwright/playwright-demo.js` - Basic functionality and responsive testing
- `playwright/hotel-search-test.js` - Hotel search flow and checkout testing
- `playwright/playwright-api-test.js` - API endpoint monitoring and testing

### 📁 Screenshot Organization
All screenshots are saved in `playwright/playwright-screenshots/` with the following structure:
```
playwright/playwright-screenshots/
├── demo/                 # Basic demo screenshots
├── hotel-search/         # Hotel search and checkout screenshots
├── api-tests/           # API testing screenshots
└── responsive/          # Responsive design screenshots
```

## Available Tests

### 1. Demo Test (`playwright-demo.js`)
**Purpose**: Basic functionality and responsive testing
```bash
node playwright/playwright-demo.js
```

**Features**:
- Homepage navigation and screenshot
- Search for hotel/stays functionality
- Responsive design testing (desktop, tablet, mobile)
- Form element detection

**Screenshots**:
- `demo/homepage.png` - Homepage screenshot
- `demo/stays-page.png` - Stays page (if navigation works)
- `responsive/responsive-desktop.png` - Desktop view (1920x1080)
- `responsive/responsive-tablet.png` - Tablet view (768x1024)
- `responsive/responsive-mobile.png` - Mobile view (375x667)

### 2. Hotel Search Test (`hotel-search-test.js`)
**Purpose**: Comprehensive hotel search and booking flow testing
```bash
node playwright/hotel-search-test.js
```

**Features**:
- Hotel search page navigation
- Search form interaction (location, dates)
- Search button functionality
- Checkout page testing
- Form element validation

**Screenshots**:
- `hotel-search/hotel-search-page.png` - Hotel search page
- `hotel-search/before-search.png` - Before search submission
- `hotel-search/after-search-click.png` - After search click
- `hotel-search/checkout-page.png` - Checkout page
- `hotel-search/error-screenshot.png` - Error states

### 3. API Test (`playwright-api-test.js`)
**Purpose**: API endpoint monitoring and testing
```bash
node playwright/playwright-api-test.js
```

**Features**:
- API request/response monitoring
- Hotel API endpoint testing (`/api/hotels/*`)
- Route testing (`/stays`, `/hotel/search`, etc.)
- Network traffic analysis
- Real API call simulation

**Screenshots**:
- `api-tests/booking-flow-start.png` - Initial booking flow state

**API Coverage**:
- `/api/hotels/search` - Hotel search endpoint
- `/api/hotels/rates` - Rate fetching endpoint
- `/api/hotels/prebook` - Booking prebook endpoint
- `/api/hotels/book` - Final booking endpoint

## Test Results Summary

### Current Findings
1. **Homepage**: Successfully loads with search functionality
2. **Navigation**: Hotel/stays navigation works correctly
3. **API Endpoints**: All hotel API endpoints are accessible (responding with 200 status)
4. **Responsive Design**: All viewport sizes render correctly
5. **Forms**: Search forms and input elements detected and functional

### Browser Compatibility
Tests run in:
- ✅ Chromium (default)
- ✅ Firefox (available)
- ✅ WebKit/Safari (available)

## Running Tests

### Prerequisites
```bash
# Install Playwright (already installed)
npm install --save-dev playwright --legacy-peer-deps

# Install browsers (already done)
npx playwright install
```

### Run Individual Tests
```bash
# Basic demo test
node playwright-demo.js

# Hotel search test
node hotel-search-test.js

# API monitoring test
node playwright-api-test.js
```

### Run All Tests
```bash
# Run all tests sequentially
for test in playwright-demo.js hotel-search-test.js playwright-api-test.js; do
  echo "Running $test..."
  node "$test"
  echo "---"
done
```

## Integration with MCP Server

The project uses Microsoft's Playwright MCP server (`@playwright/mcp@latest`) which provides:
- Browser automation through Model Context Protocol
- Structured accessibility snapshots
- Integration with AI tools and Claude Code
- Real browser environment testing

### MCP Server Status
```bash
# Check MCP server status
claude mcp list
# Should show: playwright: npx @playwright/mcp@latest - ✓ Connected
```

## Development Workflow

### 1. Start Development Server
```bash
yarn dev  # Runs on http://localhost:3000
```

### 2. Run Tests
Choose appropriate test based on what you're testing:
- **UI Changes**: `playwright-demo.js`
- **Search/Booking**: `hotel-search-test.js`
- **API Integration**: `playwright-api-test.js`

### 3. Review Screenshots
Check the organized screenshots in `playwright-screenshots/` directories for visual validation.

## Customization

### Adding New Tests
1. Create new test file (e.g., `new-feature-test.js`)
2. Create corresponding screenshot directory: `playwright-screenshots/new-feature/`
3. Update screenshot paths in test file
4. Follow existing patterns for API monitoring and screenshot capture

### Modifying Existing Tests
- Update selectors based on your component structure
- Adjust viewport sizes for responsive testing
- Add new API endpoints to monitor
- Customize screenshot naming and organization

## Troubleshooting

### Common Issues
1. **Port conflicts**: Dev server auto-increments from 3000 to 3001
2. **API timeouts**: liteAPI can be slow; tests have appropriate timeouts
3. **Element not found**: Update selectors based on your component structure

### Debug Mode
Run tests with visible browser for debugging:
```javascript
const browser = await chromium.launch({ headless: false }); // Already set in tests
```