export interface Hotel {
	id: number;
	image: string;
	name: string;
	location: string;
	reviewScore: number;
	reviewCount: number;
	price: number;
	currency: string;
	tags?: string[];
}

// LiteAPI Hotel Rates Types
export interface PriceAmount {
	amount: number;
	currency: string;
}

export interface PriceAmountWithSource extends PriceAmount {
	source?: string;
}

export interface TaxAndFee {
	included: boolean;
	description: string;
	amount: number;
	currency: string;
}

export interface RetailRate {
	total: PriceAmount[];
	suggestedSellingPrice: PriceAmountWithSource[];
	initialPrice: PriceAmount[];
	taxesAndFees: TaxAndFee[];
}

export interface Commission {
	amount: number;
	currency: string;
}

export interface CancellationPolicy {
	cancelTime: string;
	amount: number;
	currency: string;
	type: string;
	timezone: string;
}

export interface CancellationPolicies {
	cancelPolicyInfos: CancellationPolicy[];
	hotelRemarks: string[];
	refundableTag: string;
}

export interface HotelRate {
	rateId: string;
	occupancyNumber: number;
	name: string;
	maxOccupancy: number;
	adultCount: number;
	childCount: number;
	boardType: string;
	boardName: string;
	remarks: string;
	priceType: string;
	commission: Commission[];
	retailRate: RetailRate;
	cancellationPolicies: CancellationPolicies;
	paymentTypes: string[];
}

export interface RoomType {
	roomTypeId: string;
	offerId: string;
	supplier: string;
	supplierId: number;
	rates: HotelRate[];
	offerRetailRate: PriceAmount;
	suggestedSellingPrice: PriceAmountWithSource;
	offerInitialPrice: PriceAmount;
	priceType: string;
	rateType: string;
}

export interface HotelRatesData {
	hotelId: string;
	roomTypes: RoomType[];
	sessionId?: string;
}

export interface DailyWeather {
	date: string;
	units: string;
	cloud_cover: { afternoon: number };
	humidity: { afternoon: number };
	precipitation: { total: number };
	temperature: {
		min: number;
		max: number;
		afternoon: number;
		night: number;
		evening: number;
		morning: number;
	};
	pressure: { afternoon: number };
	wind: {
		max: {
			speed: number;
			direction: number;
		};
	};
}

export interface Weather {
	dailyWeather: DailyWeather;
}

export interface HotelRatesResponse {
	data: HotelRatesData[];
	guestLevel: number;
	sandbox: boolean;
	weather: Weather[];
	sessionId?: string;
}

// Occupancy interface for the rates request
export interface Occupancy {
	adults: number;
	children?: number;
}

// Request interface for hotel rates
export interface HotelRatesRequest {
	currency?: string;
	guestNationality?: string;
	checkin: string; // YYYY-MM-DD
	checkout: string; // YYYY-MM-DD
	countryCode: string;
	occupancies: Occupancy[];
}
