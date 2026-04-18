// Demo Playwright script for testing your travel website
import { chromium } from 'playwright';

async function testHotelSearch() {
  console.log('🚀 Starting hotel search test...');
  
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  try {
    // Navigate to your dev server
    await page.goto('http://localhost:3000');
    await page.waitForLoadState('networkidle');
    
    // Wait for images to load
    await page.waitForTimeout(3000);
    await page.waitForLoadState('domcontentloaded');
    
    console.log('✅ Navigated to homepage');
    
    // Take a screenshot of the homepage
    await page.screenshot({ path: 'playwright-screenshots/demo/homepage.png', fullPage: true });
    console.log('📸 Homepage screenshot saved');
    
    // Look for hotel search functionality
    await page.waitForSelector('input', { timeout: 10000 });
    
    // Try to navigate to hotel search page
    await page.goto('http://localhost:3000/hotel/search');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(3000); // Wait for images to load
    console.log('✅ Navigated to hotel search page');
    await page.screenshot({ path: 'playwright-screenshots/demo/hotel-search-page.png', fullPage: true });
    
    // Look for search form elements
    const searchInputs = await page.locator('input').count();
    console.log(`📝 Found ${searchInputs} input fields on the page`);
    
    // Check for date pickers
    const datePickers = await page.locator('input[type="date"], [data-testid*="date"], .date-picker').count();
    console.log(`📅 Found ${datePickers} date picker elements`);
    
    // Look for search button
    const searchButton = page.locator('button').filter({ hasText: /search|find|book/i }).first();
    if (await searchButton.isVisible()) {
      console.log('🔍 Found search button');
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  } finally {
    await browser.close();
    console.log('🏁 Test completed');
  }
}

async function testResponsiveDesign() {
  console.log('📱 Testing responsive design...');
  
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  
  try {
    // Test different viewport sizes
    const viewports = [
      { width: 1920, height: 1080, name: 'desktop' },
      { width: 768, height: 1024, name: 'tablet' },
      { width: 375, height: 667, name: 'mobile' }
    ];
    
    for (const viewport of viewports) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto('http://localhost:3000');
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(4000); // Wait for images and layout to stabilize
      
      // Wait for hero image specifically
      await page.waitForSelector('img[src*="hero-bg"]', { timeout: 10000 }).catch(() => {});
      
      await page.screenshot({ 
        path: `playwright-screenshots/responsive/responsive-${viewport.name}.png`, 
        fullPage: true 
      });
      console.log(`📸 ${viewport.name} screenshot saved (${viewport.width}x${viewport.height})`);
    }
    
  } catch (error) {
    console.error('❌ Responsive test failed:', error.message);
  } finally {
    await browser.close();
  }
}

// Run the tests
Promise.resolve()
  .then(() => testHotelSearch())
  .then(() => testResponsiveDesign())
  .catch(console.error);

export { testHotelSearch, testResponsiveDesign };