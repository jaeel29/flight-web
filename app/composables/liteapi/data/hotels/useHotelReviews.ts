import type { HotelReviewsResponse } from '~/types/liteAPI/hotel-data/hotels/hotel-reviews';
import { ref, readonly } from 'vue';

export const useHotelReviews = () => {
  const reviews = ref<HotelReviewsResponse | null>(null);
  const isLoading = ref(false);
  const error = ref<string | null>(null);
  
  // Client-side cache for reviews
  const reviewsCache = new Map<string, { data: HotelReviewsResponse; timestamp: number }>();
  const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  const fetchHotelReviews = async (hotelId: string): Promise<HotelReviewsResponse | null> => {
    if (!hotelId) {
      error.value = 'Hotel ID is required';
      return null;
    }

    // Check cache first
    const cached = reviewsCache.get(hotelId);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      console.log('⚡ Using cached hotel reviews for ID:', hotelId);
      reviews.value = cached.data;
      return cached.data;
    }

    isLoading.value = true;
    error.value = null;

    try {
      console.log('🔍 Fetching hotel reviews for ID:', hotelId);

      const response = await $fetch<HotelReviewsResponse>(`/api/liteapi/data/hotels/reviews/${hotelId}`, {
        timeout: 30000,
      });

      console.log('✅ Hotel reviews fetched successfully:', {
        hotelId,
        reviewsCount: response.data?.length || 0,
        total: response.total
      });

      // Cache the response
      reviewsCache.set(hotelId, {
        data: response,
        timestamp: Date.now()
      });

      reviews.value = response;
      return response;

    } catch (err: any) {
      console.error('❌ Error fetching hotel reviews:', err);
      
      // Handle different error types
      if (err.statusCode === 404) {
        error.value = 'Reviews not found for this hotel';
      } else if (err.statusCode === 504) {
        error.value = 'Reviews are taking longer than expected to load';
      } else if (err.statusCode === 503) {
        error.value = 'Unable to connect to review service';
      } else {
        error.value = err.message || 'Failed to fetch hotel reviews';
      }

      reviews.value = null;
      return null;
    } finally {
      isLoading.value = false;
    }
  };

  const getAverageRating = (): number => {
    if (!reviews.value?.data || reviews.value.data.length === 0) return 4.8; // Default fallback

    const totalRating = reviews.value.data.reduce((sum, review) => sum + (review.averageScore || 5), 0);
    return Math.round((totalRating / reviews.value.data.length) * 10) / 10; // Round to 1 decimal
  };

  const getReviewsByLanguage = (language: string) => {
    if (!reviews.value?.data) return [];
    return reviews.value.data.filter(review => review.language === language);
  };

  const getReviewsByCountry = (country: string) => {
    if (!reviews.value?.data) return [];
    return reviews.value.data.filter(review => review.country === country);
  };

  const getRecentReviews = (limit: number = 5) => {
    if (!reviews.value?.data) return [];
    
    // Sort by date (most recent first) and limit results
    return [...reviews.value.data]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, limit);
  };

  const transformReviewForDisplay = (review: any, index: number) => {
    const name = review.name || `Guest ${index + 1}`;
    const initials = name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) || 'G';

    // Combine headline, pros, and cons into a single comment
    const commentParts = [];
    if (review.headline) commentParts.push(review.headline);
    if (review.pros) commentParts.push(`Pros: ${review.pros}`);
    if (review.cons) commentParts.push(`Cons: ${review.cons}`);
    const comment = commentParts.join('. ') || 'No comment provided';

    return {
      id: index,
      name,
      initials,
      country: review.country || 'Unknown',
      rating: Math.min(Math.max(review.averageScore || 5, 1), 5), // Ensure rating is between 1-5
      date: formatReviewDate(review.date),
      comment,
      source: review.source,
      language: review.language,
      type: review.type
    };
  };

  const formatReviewDate = (dateString: string): string => {
    if (!dateString) return 'Recent';

    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffTime = Math.abs(now.getTime() - date.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays < 30) {
        return 'Recent';
      } else if (diffDays < 365) {
        return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      } else {
        return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      }
    } catch {
      return 'Recent';
    }
  };

  const clearCache = (hotelId?: string) => {
    if (hotelId) {
      reviewsCache.delete(hotelId);
    } else {
      reviewsCache.clear();
    }
  };

  const clearReviews = () => {
    reviews.value = null;
    error.value = null;
  };

  return {
    reviews: readonly(reviews),
    isLoading: readonly(isLoading),
    error: readonly(error),
    fetchHotelReviews,
    getAverageRating,
    getReviewsByLanguage,
    getReviewsByCountry,
    getRecentReviews,
    transformReviewForDisplay,
    clearCache,
    clearReviews
  };
};