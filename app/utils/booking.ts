/**
 * Booking-related utility functions
 */

/**
 * Format currency amount with proper locale formatting
 * @param amount - Amount to format
 * @param currency - Currency code (e.g., 'USD', 'EUR')
 * @returns Formatted currency string
 */
export const formatCurrency = (amount: number, currency: string): string => {
	const formatter = new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency: currency,
		minimumFractionDigits: 0,
		maximumFractionDigits: 0,
	});
	return formatter.format(amount);
};

/**
 * Format date string to readable format
 * @param dateString - Date string to format
 * @returns Formatted date string
 */
export const formatDate = (dateString: string): string => {
	if (!dateString) return '';
	return new Date(dateString).toLocaleDateString('en-US', {
		month: 'short',
		day: 'numeric',
		year: 'numeric'
	});
};

/**
 * Calculate number of nights between check-in and check-out dates
 * @param checkin - Check-in date string
 * @param checkout - Check-out date string
 * @returns Number of nights
 */
export const calculateNights = (checkin: string, checkout: string): number => {
	if (!checkin || !checkout) return 1;
	const checkinDate = new Date(checkin);
	const checkoutDate = new Date(checkout);
	const timeDiff = checkoutDate.getTime() - checkinDate.getTime();
	return Math.ceil(timeDiff / (1000 * 3600 * 24)) || 1;
};

/**
 * Determine refundable status from cancellation policies
 * @param cancellationPolicies - Cancellation policy data
 * @returns Object with refundable status and display text
 */
export const getRefundableStatus = (cancellationPolicies: any): { isRefundable: boolean; text: string } => {
	if (!cancellationPolicies) return { isRefundable: false, text: 'Non-refundable' };
	const { refundableTag } = cancellationPolicies;
	return refundableTag === 'RFN'
		? { isRefundable: true, text: 'Free cancellation' }
		: { isRefundable: false, text: 'Non-refundable' };
};