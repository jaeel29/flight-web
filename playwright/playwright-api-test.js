import { chromium } from 'playwright';

async function testAPIEndpoints() {
  console.log('🔌 Testing API endpoints...');
  
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  try {
    // Set up request/response monitoring
    const requests = [];
    const responses = [];
    
    page.on('request', request => {
      if (request.url().includes('/api/')) {
        requests.push({
          url: request.url(),
          method: request.method(),
          headers: request.headers(),
          postData: request.postData()
        });
        console.log(`📤 API Request: ${request.method()} ${request.url()}`);
      }
    });
    
    page.on('response', response => {
      if (response.url().includes('/api/')) {
        responses.push({
          url: response.url(),
          status: response.status(),
          headers: response.headers()
        });
        console.log(`📥 API Response: ${response.status()} ${response.url()}`);
      }
    });
    
    // Navigate to the app
    await page.goto('http://localhost:3000');
    await page.waitForLoadState('networkidle');
    console.log('✅ App loaded, monitoring API calls');
    
    // Try to trigger hotel search API calls by navigating to search
    await page.goto('http://localhost:3000/hotel/search');
    await page.waitForLoadState('networkidle');
    console.log('✅ Navigated to hotel search page');
    
    // Wait for any API calls to complete
    await page.waitForTimeout(2000);
    
    // Try different search route variations
    const searchRoutes = [
      '/stays',
      '/hotel/search',
      '/stays/search'
    ];
    
    for (const route of searchRoutes) {
      try {
        await page.goto(`http://localhost:3000${route}`);
        await page.waitForLoadState('networkidle');
        console.log(`✅ Tested route: ${route}`);
        await page.waitForTimeout(1000);
      } catch (error) {
        console.log(`⚠️ Route ${route} not found or error: ${error.message}`);
      }
    }
    
    // Test API endpoints directly using page.evaluate
    const apiTests = [
      '/api/liteapi/data/hotels/hotels-list',
      '/api/liteapi/rates/hotels',
      '/api/liteapi/booking/prebook',
      '/api/liteapi/booking/book'
    ];
    
    console.log('🧪 Testing API endpoints directly...');
    
    for (const endpoint of apiTests) {
      try {
        const response = await page.evaluate(async (url) => {
          const response = await fetch(url, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              // Test payload - would need real data for actual testing
              countryCode: 'FR',
              cityName: 'Paris',
              checkinDate: '2025-08-01',
              checkoutDate: '2025-08-03',
              currency: 'USD',
              guestNationality: 'US',
              adults: 2
            })
          });
          return {
            status: response.status,
            ok: response.ok,
            url: response.url
          };
        }, endpoint);
        
        console.log(`🔍 ${endpoint}: Status ${response.status} (${response.ok ? 'OK' : 'Error'})`);
      } catch (error) {
        console.log(`❌ ${endpoint}: ${error.message}`);
      }
    }
    
    // Summary
    console.log(`\n📊 API Test Summary:`);
    console.log(`   Requests captured: ${requests.length}`);
    console.log(`   Responses captured: ${responses.length}`);
    
    if (requests.length > 0) {
      console.log(`\n📋 Captured API Requests:`);
      requests.forEach((req, i) => {
        console.log(`   ${i + 1}. ${req.method} ${req.url}`);
      });
    }
    
    if (responses.length > 0) {
      console.log(`\n📋 Captured API Responses:`);
      responses.forEach((res, i) => {
        console.log(`   ${i + 1}. ${res.status} ${res.url}`);
      });
    }
    
  } catch (error) {
    console.error('❌ API test failed:', error.message);
  } finally {
    await browser.close();
    console.log('🏁 API testing completed');
  }
}

async function testHotelBookingFlow() {
  console.log('🏨 Testing complete hotel booking flow...');
  
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  try {
    // Navigate to homepage
    await page.goto('http://localhost:3000');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(4000); // Wait for images and content to load
    
    // Take screenshot of current state
    await page.screenshot({ path: 'playwright-screenshots/api-tests/booking-flow-start.png', fullPage: true });
    console.log('📸 Booking flow start screenshot saved');
    
    // Check page content and structure
    const pageContent = await page.content();
    console.log(`📄 Page title: ${await page.title()}`);
    
    // Look for any form elements or interactive components
    const allButtons = await page.locator('button').count();
    const allInputs = await page.locator('input').count();
    const allLinks = await page.locator('a').count();
    
    console.log(`🔘 Found ${allButtons} buttons, ${allInputs} inputs, ${allLinks} links`);
    
    // Get text content of buttons to understand functionality
    const buttonTexts = await page.locator('button').allTextContents();
    if (buttonTexts.length > 0) {
      console.log(`🔘 Button texts: ${buttonTexts.join(', ')}`);
    }
    
    // Look for search-related elements with more flexible selectors
    const searchElements = await page.locator('[class*="search"], [id*="search"], [placeholder*="search"]').count();
    console.log(`🔍 Found ${searchElements} search-related elements`);
    
    // Check for navigation elements
    const navElements = await page.locator('nav, [class*="nav"], [class*="menu"]').count();
    console.log(`🧭 Found ${navElements} navigation elements`);
    
    console.log('✅ Hotel booking flow analysis completed');
    
  } catch (error) {
    console.error('❌ Booking flow test failed:', error.message);
  } finally {
    await browser.close();
  }
}

// Run all tests
Promise.resolve()
  .then(() => testAPIEndpoints())
  .then(() => testHotelBookingFlow())
  .catch(console.error);

export { testAPIEndpoints, testHotelBookingFlow };