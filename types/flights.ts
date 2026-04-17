export interface FlightSegment {
	id: number;
	icon: string;
	airline: string;
	class: string;
	price: string;
	departureTime: string;
	arrivalTime: string;
	duration: string;
	departureAirportCode: string;
	departureAirportName: string;
	arrivalAirportCode: string;
	arrivalAirportName: string;
	seatsLeft: number;
	recommended: boolean;
}

export interface RoundtripFlight {
	id: number;
	departureFlight: FlightSegment;
	returnFlight: FlightSegment;
	totalPrice: string;
	tag: string;
}
