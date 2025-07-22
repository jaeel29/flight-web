export interface MinimumRateHotelsResponse {
  data: Array<{
    hotelId: string;
    price: number;
    suggestedSellingPrice: number;
  }>;
  sandbox: boolean;
}

