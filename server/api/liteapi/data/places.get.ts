import type { PlacesResponse } from '~/types/liteAPI/hotel-data/places/places';

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  const query = getQuery(event);

  const { textQuery, type, language, clientIP } = query;

  if (!textQuery) {
    throw createError({
      statusCode: 400,
      statusMessage: 'textQuery parameter is required',
    });
  }

  // Validate API key
  if (!config.liteApiKey) {
    throw createError({
      statusCode: 500,
      statusMessage: 'liteAPI key not configured',
    });
  }

  try {
    // Build query parameters
    const queryParams: Record<string, string> = {
      textQuery: textQuery as string
    };

    if (type) queryParams.type = type as string;
    if (language) queryParams.language = language as string;
    if (clientIP) queryParams.clientIP = clientIP as string;

    const response = await $fetch<PlacesResponse>(`${config.liteApiBaseUrl}/data/places`, {
      method: 'GET',
      headers: {
        'X-API-Key': config.liteApiKey,
        'accept': 'application/json',
      },
      query: queryParams,
      timeout: 10000,
      retry: 2,
      retryDelay: 1000,
    });

    return response;

  } catch (error: any) {
    console.error('💥 Server: liteAPI places error:', {
      message: error.message,
      status: error.status,
      statusCode: error.statusCode,
      textQuery: textQuery
    });

    // Handle timeout errors
    if (error.name === 'TimeoutError' || error.message?.includes('timeout') || error.code === 'TIMEOUT') {
      throw createError({
        statusCode: 504,
        statusMessage: 'Places search is taking longer than expected to load. Please try again.',
      });
    }

    // Handle authentication errors
    if (error.status === 401 || error.statusCode === 401) {
      throw createError({
        statusCode: 401,
        statusMessage: 'Invalid API key. Please check your liteAPI key configuration.',
      });
    }

    // Handle bad requests
    if (error.status === 400 || error.statusCode === 400) {
      throw createError({
        statusCode: 400,
        statusMessage: `Invalid search query: ${textQuery}. Please check your search terms and try again.`,
      });
    }

    // Generic error fallback
    throw createError({
      statusCode: error.status || error.statusCode || 500,
      statusMessage: error.message || 'Failed to search places',
    });
  }
});