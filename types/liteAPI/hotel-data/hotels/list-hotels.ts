// LiteAPI Hotels Data Response Types
// Based on https://docs.liteapi.travel/reference/get_data-hotels

export interface LiteAPIHotelsResponse {
  data: LiteAPIHotelData[];
}

export interface LiteAPIHotelData {
  id: string;
  name: string;
  hotelDescription: string;
  hotelTypeId: number;
  chain: string;
  currency: string;
  country: string;
  city: string;
  latitude: number;
  longitude: number;
  address: string;
  zip: string;
  main_photo: string;
  thumbnail: string;
  stars: number;
  rating: number;
  reviewCount: number;
  facilityIds: number[];
  accessibilityAttributes: LiteAPIAccessibilityAttributes;
  deletedAt: string | null;
}

export interface LiteAPIAccessibilityAttributes {
  attributes: any | null;
  showerChair: any | null;
  entranceType: any | null;
  petFriendly: string;
  rampAngle: number;
  rampLength: number;
  entranceDoorWidth: number;
  roomMaxGuestsNumber: number;
  distanceFromTheElevatorToTheAccessibleRoom: number;
}