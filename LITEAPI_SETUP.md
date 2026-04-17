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

The integration uses a two-step process:

1. **Get Hotels**: First fetch hotels for a country/city
2. **Get Rates**: Then fetch rates for those hotels

This follows the liteAPI documentation pattern for hotel search and booking.

## Next Steps

Once the search is working, you can:

- Implement the hotel details page
- Add booking functionality
- Customize the UI components
- Add more search filters

For more information, check the [liteAPI documentation](https://docs.liteapi.travel/).
