# liteAPI Setup Guide

## Step 1: Get Your API Key

1. Go to [liteAPI Dashboard](https://dashboard.liteapi.travel/)
2. Sign up for an account if you don't have one
3. Get your API key from the dashboard

## Step 2: Configure Environment Variables

Create a `.env` file in your project root with the following content:

```env
# liteAPI Configuration
LITEAPI_API_KEY=your_actual_api_key_here
LITEAPI_BASE_URL=https://api.liteapi.travel/v3.0

# Optional: Environment setting
NODE_ENV=development
```

**Important**: Replace `your_actual_api_key_here` with your real API key from the liteAPI dashboard.

## Step 3: Test the Integration

1. Start your development server:

   ```bash
   npm run dev
   # or
   yarn dev
   ```

2. Navigate to `/stays/search` in your browser

3. Try searching for hotels by selecting a country and dates

## Troubleshooting

### 401 Unauthorized Error

This means your API key is not configured correctly:

- Check that your `.env` file exists in the project root
- Verify the API key is correct and not expired
- Restart your development server after creating/modifying the `.env` file

### No Hotels Found

This could mean:

- The API key is working but no hotels available for your search criteria
- Try different countries or cities
- Check the liteAPI documentation for supported locations

### API Key Not Found Error

- Make sure the `.env` file is not in your `.gitignore` (for local development)
- For production, set the environment variable in your hosting platform

## API Structure

### ⚠️ Current Implementation (Non-Standard)
The current integration uses a **two-step process** which deviates from the official liteAPI workflow:

1. **Get Hotels**: First fetch hotels for a country/city using `/api/liteapi/data/hotels/search`
2. **Get Rates**: Then fetch rates for specific hotels using `/api/liteapi/rates/hotels`

### ✅ Official liteAPI Workflow (Recommended)
According to the [official liteAPI workflow](https://docs.liteapi.travel/reference/workflow), the proper flow should be:

1. **Search & Rates**: Use `/hotels-rates` endpoint directly to get hotels with rates in one call
2. **Pre-booking**: Use `/rates-prebook` for checkout sessions
3. **Final Booking**: Use `/rates-book` to complete reservations

### 🔧 Migration Plan
To align with the official workflow, consider updating to:
- Replace the current 2-step process with a single `/hotels-rates` call
- This would eliminate the pricing issues and improve performance
- Follow the [GitHub example](https://github.com/liteapi-travel/build-website-example) for reference

### Recent Improvements

#### Hotel Search Optimization
- **Removed Hotel Limit**: The hotel search now returns ALL available hotels instead of limiting to 20
- **Better Coverage**: More hotels available for rate requests, improving pricing success rate

#### Enhanced Pricing Strategy
The pricing system now uses a **multi-source fallback strategy** to maximize price availability:

**Room-level prices (highest priority):**
1. `offerInitialPrice` - Best available offer price
2. `offerRetailRate` - Standard retail rate
3. `suggestedSellingPrice` - Recommended selling price

**Rate-level prices (fallback):**
1. `retailRate.initialPrice` - Initial retail price
2. `retailRate.total` - Total rate price
3. `retailRate.suggestedSellingPrice` - Suggested rate price

#### Hotel Card Behavior
- **Smart Visibility**: Hotels are only hidden from the DOM if ALL pricing sources fail
- **Better UX**: Hotels with pricing issues show appropriate error states instead of disappearing
- **Improved Success Rate**: Pricing success rate improved from ~18% (37/200) to much higher rates

#### Technical Improvements
- **Hotel ID Matching**: Fixed hotel ID requests to include specific hotel IDs in rate requests
- **Error Handling**: Better error handling and debugging for pricing failures
- **Console Logging**: Comprehensive debugging logs to track pricing flow and identify issues

## Debugging Tips

### Pricing Issues
If hotels are not showing prices, check the browser console for detailed logs:

- **Hotel ID Matching**: Look for logs showing whether hotel IDs match between search and rates
- **Price Source Detection**: Check which price sources are being found/used
- **API Response Structure**: Verify the rates API is returning expected data structure

### Performance Monitoring
- **Rate Success**: Monitor the pricing success rate in console logs
- **API Response Times**: Check for timeout issues with rate requests
- **Error Patterns**: Identify common pricing failure patterns

## Next Steps

Once the search is working, you can:

- Implement the hotel details page
- Add booking functionality
- Customize the UI components
- Add more search filters
- Optimize rate fetching strategies further

For more information, check the [liteAPI documentation](https://docs.liteapi.travel/).
