// LiteAPI Hotel Detail Response Types
// Based on https://docs.liteapi.travel/reference/get_data-hotels-hotelid

// ==========================================
// Request Interface - Search Parameters
// ==========================================

export type HotelDetailParams = {
  hotelId: string;
}

export interface HotelDetailResponse {
  data: HotelDetailData;
}

export interface HotelDetailData {
  // Analytics and feedback (least important)
  sentiment_analysis: SentimentAnalysis;
  sentiment_updated_at: string;

  // Additional information (lower importance)
  hotelImportantInformation: string;
  hotelType: string;
  hotelTypeId: number;
  airportCode: string;
  chain: string;
  phone: string;
  fax: string;
  email: string;
  parking: string;
  groupRoomMin: number;
  childAllowed: boolean;
  petsAllowed: boolean;

  // Operational information (medium importance)
  checkinCheckoutTimes: CheckinCheckoutTimes;
  policies: HotelPolicy[];

  // Facilities and amenities (medium importance)
  facilities: HotelFacility[];
  hotelFacilities: string[];

  // Visual content and room information (high importance)
  hotelImages: HotelImage[];
  main_photo: string;
  thumbnail: string;
  rooms: HotelRoom[];

  // Core identification and basic info (most important)
  id: string;
  name: string;
  hotelDescription: string;
  location: HotelLocation;
  address: string;
  city: string;
  country: string;
  starRating: number;
  rating: number;
  reviewCount: number;
}

export interface HotelLocation {
  latitude: number;
  longitude: number;
}

export interface HotelImage {
  url: string;
  urlHd: string;
  caption: string;
  order: number;
  defaultImage: boolean;
}

export interface HotelRoom {
  id: number;
  roomName: string;
  description: string;
  roomSizeSquare: number;
  roomSizeUnit: string;
  hotelId: string;
  maxAdults: number;
  maxChildren: number;
  maxOccupancy: number;
  bedTypes: BedType[];
  roomAmenities: RoomAmenity[];
  photos: RoomPhoto[];
}

export interface HotelFacility {
  facilityId: number;
  name: string;
}

export interface CheckinCheckoutTimes {
  checkout: string;
  checkin: string;
  checkinStart: string;
}

export interface HotelPolicy {
  policy_type: string;
  name: string;
  description: string;
  child_allowed: string;
  pets_allowed: string;
  parking: string;
}

export interface SentimentAnalysis {
  cons: string[];
  pros: string[];
  categories: SentimentCategory[];
}

export interface SentimentCategory {
  name: string;
  rating: number;
  description: string;
}

export interface BedType {
  quantity: number;
  bedType: string;
  bedSize: string;
}

export interface RoomAmenity {
  amenitiesId: number;
  name: string;
  sort: number;
}

export interface RoomPhoto {
  url: string;
  imageDescription: string;
  imageClass1: string;
  imageClass2: string;
  failoverPhoto: string;
  mainPhoto: boolean;
  score: number;
  classId: number;
  classOrder: number;
  hd_url: string;
}