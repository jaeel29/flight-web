export interface PlaceRequest {
	placeId: string;
}

export interface PlaceResponse {
	data: {
		addressComponents: AddressComponent[];
		location: Location;
		viewport: Viewport;
	};
}

export interface AddressComponent {
	languageCode: string;
	longText: string;
	shortText: string;
	types: string[];
}

export interface Location {
	latitude: number;
	longitude: number;
}

export interface Viewport {
	high: Location;
	low: Location;
}
