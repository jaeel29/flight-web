import { useFetch } from 'nuxt/app';
import { computed, readonly, type Ref } from 'vue';

import type { HotelReviewsResponse } from '~/types/liteAPI/hotel-data/hotels/hotel-reviews';

/**
 * Composable for fetching hotel reviews using useFetch
 * @param hotelId - The hotel ID to fetch reviews for (can be reactive Ref or string)
 * @returns Object with data, pending, error states and helper functions
 */
export const useHotelReviews = (hotelId: Ref<string> | string) => {
  const resolvedHotelId = computed(() => typeof hotelId === 'string' ? hotelId : hotelId.value);

  // Use useFetch with caching and SSR support
  const { data: reviews, pending: isLoading, error, refresh } = useFetch<HotelReviewsResponse>(
    `/api/liteapi/data/reviews/${resolvedHotelId.value}`,
    {
      key: `hotel-reviews-${resolvedHotelId.value}`,
      server: true, // Enable SSR
      lazy: false, // Fetch immediately
      transform: (data: HotelReviewsResponse) => {
        console.log('✅ Hotel reviews fetched successfully:', {
          hotelId: resolvedHotelId.value,
          reviewsCount: data.data?.length || 0,
          total: data.total
        });
        return data;
      },
      // Only fetch when hotelId is provided and changes
      watch: [resolvedHotelId]
    }
  );

  // Legacy method for backward compatibility
  const fetchHotelReviews = async (id?: string): Promise<HotelReviewsResponse | null> => {
    const targetId = id || resolvedHotelId.value;
    if (!targetId) {
      throw new Error('Hotel ID is required');
    }

    // If requesting different hotel, create new fetch
    if (id && id !== resolvedHotelId.value) {
      try {
        console.log('🔍 Fetching hotel reviews for different ID:', id);
        return await $fetch<HotelReviewsResponse>(`/api/liteapi/data/reviews/${id}`);
      } catch (err: any) {
        console.error('❌ Error fetching hotel reviews:', err);
        throw err;
      }
    }

    // Refresh current data
    refresh();
    return reviews.value || null;
  };

  // Helper computed properties for reactivity
  const getAverageRating = computed((): number => {
    if (!reviews.value?.data || reviews.value.data.length === 0) return 4.8; // Default fallback

    const totalRating = reviews.value.data.reduce((sum, review) => sum + (review.averageScore || 5), 0);
    return Math.round((totalRating / reviews.value.data.length) * 10) / 10; // Round to 1 decimal
  });

  const getReviewsByLanguage = computed(() => {
    return (language: string) => {
      if (!reviews.value?.data) return [];
      return reviews.value.data.filter(review => review.language === language);
    };
  });

  const getReviewsByCountry = computed(() => {
    return (country: string) => {
      if (!reviews.value?.data) return [];
      return reviews.value.data.filter(review => review.country === country);
    };
  });

  const getRecentReviews = computed(() => {
    return (limit: number = 5) => {
      if (!reviews.value?.data) return [];

      // Sort by date (most recent first) and limit results
      return [...reviews.value.data]
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, limit);
    };
  });

  const getTransformedReviews = computed(() => {
    if (!reviews.value?.data) return [];

    return reviews.value.data.map((review, index) => {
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
    });
  });

  // Helper functions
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

  // Clear cache method using useFetch's built-in cache clearing
  const clearCache = (targetHotelId?: string) => {
    if (targetHotelId) {
      // Clear specific hotel's cache
      clearNuxtData(`hotel-reviews-${targetHotelId}`);
    } else {
      // Clear current hotel's cache and refresh
      clearNuxtData(`hotel-reviews-${resolvedHotelId.value}`);
      refresh();
    }
  };

  const clearReviews = () => {
    clearCache();
  };

  return {
    // Data and state (reactive)
    reviews: readonly(reviews),
    isLoading: readonly(isLoading),
    error: readonly(error),

    // Methods
    fetchHotelReviews,
    refresh,
    clearCache,
    clearReviews,
    transformReviewForDisplay,

    // Helper computed properties (reactive)
    getAverageRating,
    getReviewsByLanguage,
    getReviewsByCountry,
    getRecentReviews,
    getTransformedReviews
  };
};