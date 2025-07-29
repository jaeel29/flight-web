import { chromium } from 'playwright';

async function testHotelSearchFlow() {
  console.log('🏨 Testing hotel search flow...');
  
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  try {
    // Navigate to homepage
    await page.goto('http://localhost:3000');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000); // Wait for images to load
    console.log('✅ Homepage loaded');
    
    // Navigate directly to hotel search page
    await page.goto('http://localhost:3000/hotel/search');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(4000); // Wait for images and components to load
    console.log('✅ Navigated to hotel search page');
    
    // Wait for page to be fully loaded with images
    await page.waitForSelector('img', { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(2000);
    
    // Take screenshot of hotel search page
    await page.screenshot({ path: 'playwright-screenshots/hotel-search/hotel-search-page.png', fullPage: true });
    console.log('📸 Hotel search page screenshot saved');
    
    // Look for search form elements
    const searchInputs = await page.locator('input').all();
    console.log(`📝 Found ${searchInputs.length} input fields`);
    
    // Try to identify specific search fields
    const locationInput = page.locator('input[placeholder*="destination"], input[placeholder*="location"], input[placeholder*="city"], input[placeholder*="where"]').first();
    const checkinInput = page.locator('input[type="date"], input[placeholder*="check"], input[placeholder*="arrival"]').first();
    const checkoutInput = page.locator('input[type="date"], input[placeholder*="check"], input[placeholder*="departure"]').nth(1);
    
    if (await locationInput.isVisible()) {
      console.log('🌍 Found location input field');
      await locationInput.fill('Paris');
      console.log('✅ Filled location: Paris');
    }
    
    if (await checkinInput.isVisible()) {
      console.log('📅 Found check-in date field');
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      await checkinInput.fill(tomorrow.toISOString().split('T')[0]);
      console.log('✅ Filled check-in date');
    }
    
    if (await checkoutInput.isVisible()) {
      console.log('📅 Found check-out date field');
      const dayAfter = new Date();
      dayAfter.setDate(dayAfter.getDate() + 3);
      await checkoutInput.fill(dayAfter.toISOString().split('T')[0]);
      console.log('✅ Filled check-out date');
    }
    
    // Look for search button
    const searchButton = page.locator('button:has-text("Search"), button:has-text("Find"), button[type="submit"]').first();
    
    if (await searchButton.isVisible()) {
      console.log('🔍 Found search button');
      await page.screenshot({ path: 'playwright-screenshots/hotel-search/before-search.png', fullPage: true });
      
      // Click search (but don't wait for results since API might be slow)
      await searchButton.click();
      console.log('✅ Clicked search button');
      
      // Wait longer for search results and any loading states
      await page.waitForTimeout(8000);
      
      // Wait for any loading indicators to disappear
      await page.waitForSelector('[class*="loading"], [class*="skeleton"]', { state: 'detached', timeout: 15000 }).catch(() => {});
      
      await page.screenshot({ path: 'playwright-screenshots/hotel-search/after-search-click.png', fullPage: true });
      console.log('📸 Post-search screenshot saved');
    }
    
    // Check if there are any hotel results or loading states
    const hotelCards = await page.locator('[class*="hotel"], [class*="card"], [data-testid*="hotel"]').count();
    console.log(`🏨 Found ${hotelCards} potential hotel elements`);
    
    // Look for map integration
    const mapContainer = page.locator('[class*="map"], [id*="map"], .mapbox').first();
    if (await mapContainer.isVisible()) {
      console.log('🗺️ Found map container - Mapbox integration detected');
    }
    
  } catch (error) {
    console.error('❌ Hotel search test failed:', error.message);
    await page.screenshot({ path: 'playwright-screenshots/hotel-search/error-screenshot.png', fullPage: true });
  } finally {
    await browser.close();
    console.log('🏁 Hotel search test completed');
  }
}

async function testCheckoutFlow() {
  console.log('💳 Testing checkout flow...');
  
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  try {
    // Try to navigate directly to checkout to see the form structure
    await page.goto('http://localhost:3000/checkout');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(4000); // Wait for checkout form to load
    console.log('✅ Navigated to checkout page');
    
    await page.screenshot({ path: 'playwright-screenshots/hotel-search/checkout-page.png', fullPage: true });
    console.log('📸 Checkout page screenshot saved');
    
    // Check for form elements
    const formInputs = await page.locator('input').count();
    const formSelects = await page.locator('select').count();
    const formButtons = await page.locator('button').count();
    
    console.log(`📋 Found ${formInputs} inputs, ${formSelects} selects, ${formButtons} buttons`);
    
    // Look for specific checkout elements
    const guestInfo = page.locator('input[name*="name"], input[placeholder*="name"]').first();
    const emailInput = page.locator('input[type="email"], input[name*="email"]').first();
    const phoneInput = page.locator('input[type="tel"], input[name*="phone"]').first();
    
    if (await guestInfo.isVisible()) {
      console.log('👤 Found guest name input');
    }
    if (await emailInput.isVisible()) {
      console.log('📧 Found email input');
    }
    if (await phoneInput.isVisible()) {
      console.log('📱 Found phone input');
    }
    
    // Look for payment form
    const paymentForm = page.locator('[class*="payment"], [id*="payment"]').first();
    if (await paymentForm.isVisible()) {
      console.log('💳 Found payment form section');
    }
    
  } catch (error) {
    console.error('❌ Checkout test failed:', error.message);
    await page.screenshot({ path: 'playwright-screenshots/hotel-search/checkout-error.png', fullPage: true });
  } finally {
    await browser.close();
    console.log('🏁 Checkout test completed');
  }
}

// Run both tests
Promise.resolve()
  .then(() => testHotelSearchFlow())
  .then(() => testCheckoutFlow())
  .catch(console.error);

export { testHotelSearchFlow, testCheckoutFlow };