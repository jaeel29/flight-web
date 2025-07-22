// LiteAPI Hotel Reviews Response Types
// Based on https://docs.liteapi.travel/reference/get_data-hotels-reviews

export interface HotelReviewsResponse {
  data: HotelReview[];
  total: number;
}

export interface HotelReview {
  // Core review information (most important)
  averageScore: number;
  headline: string;
  name: string;
  date: string;

  // Review content (high importance)
  pros: string;
  cons: string;

  // Metadata (medium importance)
  type: string;
  language: string;
  country: string;
  source: string;
}

