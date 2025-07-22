// Define the type for an individual feature (bag, flexibility, etc.)
export interface FlightFeature {
	icon: string;
	text: string;
}

// Define the type for seat information
export interface SeatInfo {
	icon: string;
	text: string;
}

// Define the main type for flight pricing
export interface FlightPricingOption {
	id: number; // ✅ Unique identifier
	price: number;
	currency: string;
	returnPrice: string;
	discount: string;
	seat: SeatInfo;
	bags: FlightFeature[];
	flexibility: FlightFeature[];
}

// Define the ref type for pricingOptions
export const pricingOptions: FlightPricingOption[] = [
	{
		id: 1,
		price: 204,
		currency: 'USD',
		returnPrice: '€201 return for 1 traveller',
		discount: 'Cabin: Economy',
		seat: {
			icon: 'icons:money',
			text: 'Seat choice for a fee',
		},
		bags: [
			{ icon: 'icons:check', text: 'Personal items included' },
			{ icon: 'icons:check', text: 'Hand baggage included (10kg)' },
			{ icon: 'icons:money', text: '1st checked bag $60' },
		],
		flexibility: [
			{ icon: 'icons:stop', text: 'Non-refundable' },
			{ icon: 'icons:money', text: 'Change fee: $100' },
		],
	},
	{
		id: 2,
		price: 350,
		currency: 'USD',
		returnPrice: '€345 return for 1 traveller',
		discount: 'Cabin: Premium Economy',
		seat: {
			icon: 'icons:money',
			text: 'Seat choice included',
		},
		bags: [
			{ icon: 'icons:check', text: 'Personal items included' },
			{ icon: 'icons:check', text: 'Hand baggage included (15kg)' },
			{ icon: 'icons:money', text: '1st checked bag $30' },
		],
		flexibility: [
			{ icon: 'icons:stop', text: 'Refundable with fee' },
			{ icon: 'icons:money', text: 'Change fee: $50' },
		],
	},
	{
		id: 3,
		price: 500,
		currency: 'USD',
		returnPrice: '€490 return for 1 traveller',
		discount: 'Cabin: Business Class',
		seat: {
			icon: 'icons:check',
			text: 'Fully reclining seat',
		},
		bags: [
			{ icon: 'icons:check', text: 'Personal items included' },
			{ icon: 'icons:check', text: 'Hand baggage included (20kg)' },
			{ icon: 'icons:check', text: '1st & 2nd checked bags included' },
		],
		flexibility: [
			{ icon: 'icons:check', text: 'Fully refundable' },
			{ icon: 'icons:check', text: 'No change fee' },
		],
	},
	{
		id: 4,
		price: 750,
		currency: 'USD',
		returnPrice: '€735 return for 1 traveller',
		discount: 'Cabin: First Class',
		seat: {
			icon: 'icons:check',
			text: 'Lie-flat bed & extra space',
		},
		bags: [
			{ icon: 'icons:check', text: '2 personal items included' },
			{ icon: 'icons:check', text: 'Hand baggage included (25kg)' },
			{ icon: 'icons:check', text: 'Unlimited checked bags included' },
		],
		flexibility: [
			{ icon: 'icons:check', text: 'Fully refundable' },
			{ icon: 'icons:check', text: 'No change fee' },
		],
	},
	{
		id: 5,
		price: 150,
		currency: 'USD',
		returnPrice: '€145 return for 1 traveller',
		discount: 'Cabin: Basic Economy',
		seat: {
			icon: 'icons:stop',
			text: 'Seat assigned at check-in',
		},
		bags: [
			{ icon: 'icons:stop', text: 'No personal item included' },
			{ icon: 'icons:money', text: 'Hand baggage $50 fee' },
			{ icon: 'icons:money', text: 'Checked bag $75 fee' },
		],
		flexibility: [
			{ icon: 'icons:stop', text: 'Non-refundable' },
			{ icon: 'icons:stop', text: 'No changes allowed' },
		],
	},
	{
		id: 6,
		price: 600,
		currency: 'USD',
		returnPrice: '€590 return for 1 traveller',
		discount: 'Cabin: Flexible Business',
		seat: {
			icon: 'icons:check',
			text: 'Extra legroom & priority boarding',
		},
		bags: [
			{ icon: 'icons:check', text: 'Personal items included' },
			{ icon: 'icons:check', text: 'Hand baggage included (18kg)' },
			{ icon: 'icons:check', text: '2 checked bags included' },
		],
		flexibility: [
			{ icon: 'icons:check', text: 'Fully refundable' },
			{ icon: 'icons:money', text: 'Change fee: $25' },
		],
	},
];
