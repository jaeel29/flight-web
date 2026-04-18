#!/usr/bin/env node

// Main test runner for all Playwright tests
import { spawn } from 'child_process';
import { existsSync } from 'fs';
import path from 'path';

const tests = [
  {
    name: 'Demo Test',
    file: 'playwright-demo.js',
    description: 'Basic functionality and responsive testing'
  },
  {
    name: 'Hotel Search Test', 
    file: 'hotel-search-test.js',
    description: 'Hotel search flow and checkout testing'
  },
  {
    name: 'API Test',
    file: 'playwright-api-test.js', 
    description: 'API endpoint monitoring and testing'
  }
];

function runTest(testFile) {
  return new Promise((resolve, reject) => {
    console.log(`\n🚀 Starting ${testFile}...`);
    console.log('=' .repeat(50));
    
    const child = spawn('node', [testFile], {
      stdio: 'inherit',
      cwd: process.cwd()
    });
    
    child.on('close', (code) => {
      if (code === 0) {
        console.log(`✅ ${testFile} completed successfully`);
        resolve();
      } else {
        console.log(`❌ ${testFile} failed with code ${code}`);
        resolve(); // Continue with other tests even if one fails
      }
    });
    
    child.on('error', (err) => {
      console.error(`❌ Error running ${testFile}:`, err.message);
      resolve(); // Continue with other tests
    });
  });
}

async function runAllTests() {
  console.log('🎭 Playwright Test Suite Runner');
  console.log('================================');
  console.log(`Running ${tests.length} test suites...\n`);
  
  // Check if all test files exist
  const missingFiles = tests.filter(test => !existsSync(test.file));
  if (missingFiles.length > 0) {
    console.error('❌ Missing test files:');
    missingFiles.forEach(test => console.error(`   - ${test.file}`));
    process.exit(1);
  }
  
  const startTime = Date.now();
  
  // Run each test sequentially
  for (const test of tests) {
    console.log(`\n📋 ${test.name}`);
    console.log(`   ${test.description}`);
    await runTest(test.file);
  }
  
  const endTime = Date.now();
  const duration = Math.round((endTime - startTime) / 1000);
  
  console.log('\n' + '='.repeat(50));
  console.log('🏁 All tests completed!');
  console.log(`⏱️  Total runtime: ${duration} seconds`);
  console.log('\n📸 Screenshots saved in:');
  console.log('   - playwright-screenshots/demo/');
  console.log('   - playwright-screenshots/hotel-search/');
  console.log('   - playwright-screenshots/api-tests/');
  console.log('   - playwright-screenshots/responsive/');
  console.log('\n📖 See PLAYWRIGHT_TESTING.md for detailed documentation');
}

// Handle process termination
process.on('SIGINT', () => {
  console.log('\n\n🛑 Test suite interrupted by user');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n\n🛑 Test suite terminated');
  process.exit(0);
});

// Run the tests
runAllTests().catch(console.error);