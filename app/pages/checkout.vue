<template>
	<div class="checkout-page">
		<!-- =========================== STATE MANAGEMENT =========================== -->

		<!-- Loading State: Displays spinner while processing booking -->
		<div v-if="isLoading || isPrebookGenerating || bookingLoading" class="loading-state">
			<div class="spinner"></div>
			<p v-if="isPrebookGenerating">Creating booking session...</p>
			<p v-else-if="bookingLoading">Processing your booking...</p>
			<p v-else-if="isGuestInfoLoading">Loading guest information...</p>
			<p v-else>Loading booking details...</p>
		</div>

		<!-- Error State: Shows error message with retry option -->
		<div v-if="(error || bookingError) && !isClient" class="error-state">
			<h3>Booking Error</h3>
			<p>{{ error || bookingError }}</p>
			<div class="error-actions">
				<Button @click="retryBooking" label="Try Again" variant="primary" />
				<Button @click="goBackToSearch" label="Back to Search" variant="outline" />
			</div>
		</div>


		<!-- =========================== MAIN CHECKOUT CONTENT =========================== -->
		<div
			v-else-if="
				!isLoading && !isPrebookGenerating && !bookingLoading && !error && !bookingError && isClient && selectedRoom
			"
			class="checkout-container"
		>
			<!-- Back Navigation: Return to search results -->
			<div class="back-nav" @click="goBackToSearch">
				<button class="back-button">
					<Icon name="lucide:arrow-left" class="back-icon" size="14" />
					Checkout
				</button>
			</div>

			<div class="checkout-grid">
				<!-- ===================== LEFT COLUMN: BOOKING FORMS ===================== -->
				<div class="checkout-left">
					<!-- Complete booking form with guest info and Stripe payment -->
					<div class="booking-form">
						<!-- ================= GUEST INFORMATION SECTION ================= -->
						<div class="form-section">
							<div class="section-header">
								<h2>Guest Information</h2>
							</div>

							<!-- Personal Details Grid -->
							<div class="form-grid">
								<div class="form-group">
									<Input
										v-model="guestInfo.firstName"
										label="First Name *"
										type="text"
										placeholder="Enter first name"
									/>
								</div>
								<div class="form-group">
									<Input v-model="guestInfo.lastName" label="Last Name *" type="text" placeholder="Enter last name" />
								</div>
								<div class="form-group">
									<Input
										v-model="guestInfo.email"
										label="Email Address *"
										type="text"
										placeholder="Enter email address"
									/>
								</div>
								<div class="form-group">
									<Input
										v-model="guestInfo.phone"
										label="Phone Number"
										type="text"
										placeholder="Enter phone number"
									/>
								</div>
							</div>

							<!-- Special Requests: Optional textarea for guest notes -->
							<div class="form-group">
								<label for="specialRequests">Special Requests (Optional)</label>
								<textarea
									id="specialRequests"
									v-model="guestInfo.specialRequests"
									rows="3"
									placeholder="Any special requests or notes..."
								></textarea>
							</div>
						</div>

						<!-- ================= PAYMENT INFORMATION SECTION ================= -->
						<div class="form-section">
							<div class="section-header">
								<h2>Payment Information</h2>
							</div>

							<!-- Stripe Payment Form -->
							<!-- <StripePaymentForm
								ref="stripePaymentForm"
								:amount="totalAmount"
								:guest-info="guestInfo"
								@payment-success="handlePaymentSuccess"
								@payment-error="handlePaymentError"
								@payment-processing="handlePaymentProcessing"
								@payment-ready="handlePaymentReady"
							/> -->

							<div class="cta-container">
							<!-- Pay Button -->
							<Button
								variant="primary"
								size="large"
								:disabled="!isPaymentEnabled"
								@click="handlePayButtonClick"
								class="pay-button"
							>
								<span v-if="isPaymentProcessing || bookingLoading">Processing...</span>
								<span v-else>Pay ${{ totalAmount.toFixed(2) }}</span>
							</Button>

							<!-- Direct Booking Button (ACC_CREDIT_CARD) -->
							<Button
								variant="primary"
								size="large"
								:disabled="!isFormValid || bookingLoading"
								@click="handleDirectBookingClick"
							>
								<span v-if="bookingLoading">Processing Direct Booking...</span>
								<span v-else>Book Directly</span>
							</Button>

								<!-- Test Confirmation Button -->
								<TestConfirmationButton />
							</div>
						</div>
					</div>
				</div>

				<!-- ==================== RIGHT COLUMN: BOOKING SUMMARY ==================== -->
				<div class="checkout-right">
					<!-- Mobile booking summary banner -->
					<div class="mobile-summary-banner" @click="showMobileSummary = true">
						<div class="banner-content">
							<div class="banner-left">
								<span class="banner-title">Booking Summary</span>
								<span class="banner-total">${{ totalAmount }}</span>
							</div>
							<Icon name="lucide:chevron-right" class="banner-icon" size="16" mode="svg" />
						</div>
					</div>

					<div class="booking-summary-card">
						<div v-if="selectedRoom" class="summary-content">
							<!-- Hotel Cover Image -->
							<div class="hotel-image">
								<img
									:src="getHotelImage(selectedRoom)"
									:alt="selectedRoom.hotelName || selectedRoom.name"
									class="hotel-cover"
								/>
							</div>

							<!-- Hotel Basic Information -->
							<div class="hotel-details">
								<!-- Star Rating Display -->
								<div class="hotel-rating">
									<Rating :modelValue="selectedRoom.starRating || 4" :size="20" />
								</div>

								<!-- Hotel Name and Address -->
								<div class="hotel-info">
									<h3>{{ selectedRoom.hotelName }}</h3>
									<div class="hotel-address">
										<Icon name="lucide:map-pin" class="address-icon" />
										<span>{{ getFullAddress(selectedRoom) }}</span>
									</div>
								</div>
							</div>

							<!-- Check-in and Check-out Dates -->
							<div class="booking-dates">
								<div class="dates-header">
									<Icon name="lucide:calendar" class="calendar-icon" />
									<span>Check-in & Check-out</span>
								</div>
								<div class="dates-info">
									<span
										>{{ formatDateShort(checkInDate) }} - {{ formatDateShort(checkOutDate) }} ({{
											calculateNights()
										}}
										night{{ calculateNights() > 1 ? 's' : '' }})</span
									>
								</div>
							</div>

							<!-- Room Information -->
							<div class="room-details">
								<div class="room-header">
									<span>Room 1</span>
								</div>
								<div class="room-info">
									<h4>{{ selectedRoom.name }}</h4>
									<!-- Guest Count -->
									<div class="room-occupancy">
										<Icon name="lucide:users" class="users-icon" />
										<span>{{ guestCount }} Adults</span>
									</div>
									<!-- Nightly Rate -->
									<div class="room-rate">
										<span>${{ selectedRoom.price.amount }} average per night</span>
									</div>
								</div>
							</div>

							<!-- Price Breakdown Section -->
							<div class="price-breakdown">
								<!-- Base Rate Calculation -->
								<div class="price-row">
									<span
										>{{ calculateNights() }} room × {{ calculateNights() }} night{{
											calculateNights() > 1 ? 's' : ''
										}}</span
									>
									<span>${{ selectedRoom.price.amount }}</span>
								</div>
								<!-- Taxes and Fees (if applicable) -->
								<div class="price-row" v-if="selectedRoom.taxesAndFees">
									<span>Included taxes and fees</span>
									<span>${{ selectedRoom.taxesAndFees }}</span>
								</div>
								<!-- Total Amount -->
								<div class="price-row total">
									<span>Total</span>
									<span>${{ totalAmount }}</span>
								</div>
							</div>

							<!-- Cancellation Policy Information -->
							<div class="cancellation-policy">
								<!-- <h4>Cancellation Policy</h4> -->
								<!-- <div class="policy-info">
									<Icon name="lucide:info" class="policy-icon" />
									<div class="policy-text">
										<strong>Non-Refundable</strong>
										<p>
											This booking is non-refundable. If you choose to change or cancel this booking, you will not be
											refunded.
										</p>
									</div>
								</div> -->
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>

		<!-- Mobile booking summary overlay -->
		<div v-if="showMobileSummary" class="mobile-summary-overlay">
			<div class="overlay-container">
				<!-- Header -->
				<div class="header">
					<button class="close-button" @click="showMobileSummary = false">
						<Icon name="lucide:x" size="16" mode="svg" />
					</button>
				</div>

				<!-- Content -->
				<div class="content">
					<div class="summary-row">
						<div class="row-header">
							<span class="row-title">Booking Summary</span>
						</div>
						<div class="row-content">
							<div v-if="selectedRoom" class="summary-details">
								<!-- Hotel Cover Image -->
								<div class="hotel-image">
									<img
										:src="getHotelImage(selectedRoom)"
										:alt="selectedRoom.hotelName || selectedRoom.name"
										class="hotel-cover"
									/>
								</div>

								<!-- Hotel Basic Information -->
								<div class="hotel-details">
									<!-- Star Rating Display -->
									<div class="hotel-rating">
										<Rating :modelValue="selectedRoom.starRating || 4" :size="20" />
									</div>

									<!-- Hotel Name and Address -->
									<div class="hotel-info">
										<h3>{{ selectedRoom.hotelName }}</h3>
										<div class="hotel-address">
											<Icon name="lucide:map-pin" class="address-icon" />
											<span>{{ getFullAddress(selectedRoom) }}</span>
										</div>
									</div>
								</div>

								<!-- Check-in and Check-out Dates -->
								<div class="booking-dates">
									<div class="dates-header">
										<Icon name="lucide:calendar" class="calendar-icon" />
										<span>Check-in & Check-out</span>
									</div>
									<div class="dates-info">
										<span
											>{{ formatDateShort(checkInDate) }} - {{ formatDateShort(checkOutDate) }} ({{
												calculateNights()
											}}
											night{{ calculateNights() > 1 ? 's' : '' }})</span
										>
									</div>
								</div>

								<!-- Room Information -->
								<div class="room-details">
									<div class="room-header">
										<span>Room 1</span>
									</div>
									<div class="room-info">
										<h4>{{ selectedRoom.name }}</h4>
										<!-- Guest Count -->
										<div class="room-occupancy">
											<Icon name="lucide:users" class="users-icon" />
											<span>{{ guestCount }} Adults</span>
										</div>
										<!-- Nightly Rate -->
										<div class="room-rate">
											<span>${{ selectedRoom.price.amount }} average per night</span>
										</div>
									</div>
								</div>

								<!-- Price Breakdown Section -->
								<div class="price-breakdown">
									<!-- Base Rate Calculation -->
									<div class="price-row">
										<span
											>{{ calculateNights() }} room × {{ calculateNights() }} night{{
												calculateNights() > 1 ? 's' : ''
											}}</span
										>
										<span>${{ selectedRoom.price.amount }}</span>
									</div>
									<!-- Taxes and Fees (if applicable) -->
									<div class="price-row" v-if="selectedRoom.taxesAndFees">
										<span>Included taxes and fees</span>
										<span>${{ selectedRoom.taxesAndFees }}</span>
									</div>
									<!-- Total Amount -->
									<div class="price-row total">
										<span>Total</span>
										<span>${{ totalAmount }}</span>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>
<script lang="ts" setup>
// =========================== IMPORTS ===========================
import { ref, computed, onMounted, watch, nextTick } from 'vue';
import { useRoute, useRouter } from 'nuxt/app';
import Button from '~/components/ui/button.vue';
import Input from '~/components/ui/input.vue';
import StripePaymentForm from '~/components/forms/StripePaymentForm.vue';
import TestConfirmationButton from '~/components/booking/TestConfirmationButton.vue';
import { usePrebook } from '~/composables/liteapi/booking/usePrebook';
import { useBooking } from '~/composables/liteapi/booking/useBooking';
import { useBookingStore } from '~/stores/booking';
import { useHideHeader } from '~/composables/useHideHeader';

definePageMeta({
	layout: 'header-layout',
});

// =========================== ROUTER SETUP ===========================
const route = useRoute();
const router = useRouter();

// =========================== COMPOSABLES ===========================
const { setHeaderHidden } = useHideHeader();
const { createPrebook, isLoading: prebookLoading, error: prebookError } = usePrebook();
const {
	completeBooking,
	completeBookingDirect,
	confirmBooking,
	confirmBookingDirect,
	isLoading: bookingLoading,
	error: bookingError,
	bookingId: finalBookingId,
	confirmationNumber: finalConfirmationNumber,
	resetState: resetBookingState,
	data: bookingResponseData,
} = useBooking();
const bookingStore = useBookingStore();

// =========================== REACTIVE STATE ===========================
// Loading and processing states
const isLoading = ref(true); // Start with loading true for SSR
const isProcessing = ref(false);
const isPaymentProcessing = ref(false);
const isPrebookGenerating = ref(false);
const isGuestInfoLoading = ref(false);

// Error handling
const error = ref('');

// Booking flow states
const bookingId = ref('');
const confirmationNumber = ref('');
const currentPrebookId = ref('');
const currentTransactionId = ref('');

// Client-side hydration state
const isClient = ref(false);

// Mobile summary overlay state
const showMobileSummary = ref(false);

// =========================== FORM DATA ===========================
// Guest information form data (holder information)
const guestInfo = ref({
	firstName: 'John',
	lastName: 'Doe',
	email: 'john.doe@example.com',
	phone: '+1234567890',
	specialRequests: '',
});

// Additional guests (for multi-guest bookings)
const additionalGuests = ref([
	{
		firstName: '',
		lastName: '',
		email: '',
		phone: '',
		occupancyNumber: 1,
		remarks: '',
	},
]);

// Payment form states
const isPaymentReady = ref(false);
const stripePaymentForm = ref(null);

// Legacy payment info - keeping minimal structure for backward compatibility
const paymentInfo = ref({
	cardNumber: '',
	expiryMonth: '',
	expiryYear: '',
	cvv: '',
	cardholderName: '',
});

// =========================== BOOKING DATA ===========================
// Booking details from route query parameters
const selectedRoom = ref<any>(null);
const checkInDate = ref('');
const checkOutDate = ref('');
const guestCount = ref(2);

// =========================== COMPUTED PROPERTIES ===========================
/**
 * Calculate total booking amount including base price and taxes
 */
const totalAmount = computed(() => {
	if (!selectedRoom.value) return 0;

	const basePrice = selectedRoom.value.price?.amount || 0;
	const taxes = selectedRoom.value.taxesAndFees || 0;
	const total = basePrice + taxes;

	return total;
});

/**
 * Validate guest information form completeness
 */
const isFormValid = computed(() => {
	return guestInfo.value.firstName && guestInfo.value.lastName && guestInfo.value.email;
});

/**
 * Validate if payment button should be enabled
 * Checks guest info completion and Stripe payment readiness
 */
const isPaymentEnabled = computed(() => {
	return isFormValid.value && isPaymentReady.value && !isPaymentProcessing.value && !bookingLoading.value;
});

/**
 * Form validation is now handled by Stripe Elements
 * Keeping basic validation for guest information
 */

// =========================== UTILITY FUNCTIONS ===========================
/**
 * Format date string to short format for display
 */
const formatDateShort = (dateString: string) => {
	if (!dateString) return '';
	return new Date(dateString).toLocaleDateString('en-US', {
		month: 'short',
		day: 'numeric',
		year: 'numeric',
	});
};

/**
 * Calculate number of nights between check-in and check-out dates
 */
const calculateNights = () => {
	if (!checkInDate.value || !checkOutDate.value) return 1;
	const checkIn = new Date(checkInDate.value);
	const checkOut = new Date(checkOutDate.value);
	const diffTime = Math.abs(checkOut.getTime() - checkIn.getTime());
	const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
	return diffDays || 1;
};

// =========================== BOOKING API FUNCTIONS ===========================

/**
 * Handle guest information form submission and proceed to payment
 * Creates prebook with guest information if not already created
 */
const proceedToPayment = async () => {
	isProcessing.value = true;
	error.value = '';

	try {
		// Validate guest information
		if (!isFormValid.value) {
			throw new Error('Please fill in all required fields and accept the terms.');
		}

		// Check if we already have a valid prebook (should exist from hotel detail page)
		if (!currentPrebookId.value) {
			throw new Error('No booking session found. Please go back and select a room again.');
		}

		// Guest information validated, proceeding to payment
	} catch (err: any) {
		error.value = err.message || 'An error occurred during booking';
	} finally {
		isProcessing.value = false;
	}
};

/**
 * Handle successful Stripe payment
 */
const handlePaymentSuccess = async (result: { transactionId: string; paymentIntent: any }) => {
	try {
		if (!currentPrebookId.value) {
			throw new Error('No prebook ID available. Please try again.');
		}

		// Complete booking with Stripe payment details
		const bookingResult = await completeBooking(currentPrebookId.value, guestInfo.value, totalAmount.value, {
			transactionId: result.transactionId,
			paymentIntentId: result.paymentIntent.id,
			paymentMethod: 'stripe',
		});

		if (bookingResult && bookingResult.data) {
			// Update local state with booking details
			bookingId.value = finalBookingId.value;
			confirmationNumber.value = finalConfirmationNumber.value;

			// Store booking details in Pinia store for confirmation page
			bookingStore.setBookingConfirmation(bookingResult.data);

			// Small delay to ensure store persistence before navigation
			await nextTick();
			
			// Navigate to confirmation page with booking ID
			router.push(`/confirmation?bookingId=${finalBookingId.value}`);
		}
	} catch (err: any) {
		error.value = err.message || 'An error occurred during booking confirmation';
	}
};

/**
 * Handle Stripe payment errors
 */
const handlePaymentError = (errorMessage: string) => {
	error.value = errorMessage;
	isPaymentProcessing.value = false;
};

/**
 * Handle Stripe payment processing state
 */
const handlePaymentProcessing = (processing: boolean) => {
	isPaymentProcessing.value = processing;
};

/**
 * Handle Stripe payment readiness state
 */
const handlePaymentReady = (ready: boolean) => {
	isPaymentReady.value = ready;
};

/**
 * Handle pay button click - triggers Stripe payment
 */
const handlePayButtonClick = async () => {
	if (!isPaymentEnabled.value) return;
	
	// Trigger the Stripe payment form submission
	if (stripePaymentForm.value && 'handleSubmit' in stripePaymentForm.value) {
		await (stripePaymentForm.value as any).handleSubmit();
	}
};

/**
 * Handle direct booking click - redirects to confirming page for processing
 */
const handleDirectBookingClick = async () => {
	if (!isFormValid.value || bookingLoading.value) return;
	
	try {
		if (!currentPrebookId.value) {
			throw new Error('No prebook ID available. Please try again.');
		}

		// Store guest info in booking store for the confirming page
		const bookingData = bookingStore.getBookingData();
		if (bookingData) {
			bookingStore.setBookingData({
				...bookingData,
				guestInfo: guestInfo.value
			});
		}

		// Redirect to confirming page with all necessary parameters
		router.push({
			path: '/confirming',
			query: {
				prebookId: currentPrebookId.value,
				hotelId: selectedRoom.value?.hotelId || '',
				checkin: checkInDate.value,
				checkout: checkOutDate.value,
				adults: guestCount.value.toString(),
				children: '0' // You can extend this if you track children
			}
		});
	} catch (err: any) {
		error.value = err.message || 'An error occurred preparing the booking';
	}
};

/**
 * Process payment and confirm final booking using the useBooking composable
 * @deprecated - This function is replaced by handlePaymentSuccess for Stripe integration
 */
const processPayment = async () => {
	// This function is now handled by the StripePaymentForm component
	// Keeping for backward compatibility but functionality moved to handlePaymentSuccess
};

// =========================== NAVIGATION FUNCTIONS ===========================

/**
 * Reset error state and allow retry of booking process
 */
const retryBooking = async () => {
	error.value = '';
	resetBookingState(); // Reset booking composable state
	await initializeRoomData();
};

/**
 * Navigate to bookings page after successful booking
 */
const goToBookings = () => {
	router.push('/bookings');
};

/**
 * Navigate back to search results with preserved search parameters
 */
const goBackToSearch = () => {
	const currentQuery = route.query;

	if (currentQuery.city || currentQuery.checkin || currentQuery.checkout) {
		// Navigate to search page with preserved parameters
		router.push({
			path: '/',
			query: {
				city: currentQuery.city,
				checkin: currentQuery.checkin,
				checkout: currentQuery.checkout,
				adults: currentQuery.adults,
				currency: currentQuery.currency,
				guestNationality: currentQuery.guestNationality,
				countryCode: currentQuery.countryCode,
			},
		});
	} else {
		// Fallback to regular back navigation
		router.go(-1);
	}
};

// =========================== HOTEL DATA HELPERS ===========================
/**
 * Get hotel image URL from room data with fallback options
 */
const getHotelImage = (room: any) => {
	// Try different possible image property names from liteAPI response
	const imageUrl =
		room?.imageUrl ||
		room?.main_photo_url ||
		room?.photo_url ||
		room?.image ||
		room?.photos?.[0] ||
		room?.hotelPhotos?.[0] ||
		'/images/hotels.png'; // Fallback image

	return imageUrl;
};

/**
 * Build full address string from room data
 */
const getFullAddress = (room: any) => {
	const addressParts = [];

	if (room?.address) {
		addressParts.push(room.address);
	}
	if (room?.city) {
		addressParts.push(room.city);
	}
	if (room?.country) {
		addressParts.push(room.country);
	}

	// Join address parts with commas
	if (addressParts.length > 0) {
		return addressParts.join(', ');
	}

	// Fallback address
	return '41-54 Buckingham Gate, London';
};

// =========================== INITIALIZATION FUNCTIONS ===========================
/**
 * Initialize booking data and load guest information from store or session
 * This function sets up the checkout process without creating prebook yet
 */
const initializeRoomData = async () => {
	const query = route.query;

	// Check if we're on the client side
	if (typeof window === 'undefined') {
		return; // Skip on server-side
	}

	isClient.value = true;

	// Reset previous state to ensure clean initialization
	selectedRoom.value = null;
	error.value = '';
	isLoading.value = true;
	isGuestInfoLoading.value = true;

	try {
		// Check if we have booking data from the store (coming from hotel detail page)
		const bookingData = bookingStore.getBookingData();

		if (bookingData && bookingData.prebookId) {
			// Use the booking data from store with prebook info
			// Using booking data from store

			selectedRoom.value = {
				hotelId: bookingData.hotel.id,
				hotelName: bookingData.hotel.name,
				name: bookingData.room.name,
				price: {
					amount: bookingData.room.price.amount,
					currency: bookingData.room.price.currency,
				},
				offerId: bookingData.room.offerId,
				taxesAndFees: 0,
				starRating: bookingData.hotel.starRating || 4,
				imageUrl: bookingData.hotel.imageUrl || '/images/hotels.png',
				address: bookingData.hotel.address || 'Hotel Address',
				city: bookingData.searchParams.city,
				country: 'Country',
			};

			checkInDate.value = bookingData.searchParams.checkin;
			checkOutDate.value = bookingData.searchParams.checkout;
			guestCount.value = bookingData.searchParams.adults;

			// Store prebook ID for later use (create a local ref since prebookId is read-only from composable)
			currentPrebookId.value = bookingData.prebookId || '';
		} else {
			// Try to load persisted data from pinia-persist
			const persistedData = bookingStore.getBookingData();
			if (persistedData && persistedData.prebookId) {
				selectedRoom.value = {
					hotelId: persistedData.hotel.id,
					hotelName: persistedData.hotel.name,
					name: persistedData.room.name,
					price: {
						amount: persistedData.room.price.amount,
						currency: persistedData.room.price.currency,
					},
					offerId: persistedData.room.offerId,
					taxesAndFees: 0,
					starRating: persistedData.hotel.starRating || 4,
					imageUrl: persistedData.hotel.imageUrl || '/images/hotels.png',
					address: persistedData.hotel.address || 'Hotel Address',
					city: persistedData.searchParams.city,
					country: 'Country',
				};

				checkInDate.value = persistedData.searchParams.checkin;
				checkOutDate.value = persistedData.searchParams.checkout;
				guestCount.value = persistedData.searchParams.adults;
				currentPrebookId.value = persistedData.prebookId || '';

				// Loaded booking data from persistence
			} else {
				throw new Error('No booking data found. Please go back and select a room again.');
			}
		}

		// Extract additional parameters from URL query
		if (query.checkin) checkInDate.value = query.checkin as string;
		if (query.checkout) checkOutDate.value = query.checkout as string;
		if (query.adults) guestCount.value = parseInt(query.adults as string) || 2;

		// Keep the default values for guest information
	} catch (e: any) {
		// Error loading booking data
		error.value = e.message || 'Failed to load booking information. Please try selecting a room again.';
		return;
	} finally {
		isLoading.value = false;
		isGuestInfoLoading.value = false;
	}

	// Validate required data
	if (!selectedRoom.value) {
		error.value = 'No room selected for booking';
		return;
	}
};

/**
 * Initialize guest information with default values
 */
const loadSavedGuestInfo = async () => {
	// Initialize with empty values - no localStorage usage
	guestInfo.value = {
		firstName: '',
		lastName: '',
		email: '',
		phone: '',
		specialRequests: '',
	};

	// Payment information is handled by Stripe Elements
	// No need to load or save sensitive payment data
};

/**
 * Guest information is no longer saved to localStorage
 * This function is kept for compatibility but does nothing
 */
const saveGuestInfo = () => {
	// No longer saving guest information to localStorage
	// Guest data is only kept in memory during the session
};

// =========================== LIFECYCLE HOOKS ===========================
/**
 * Watch for route changes to reinitialize room data
 * This handles cases where the user navigates to a different room
 */
watch(
	() => route.query,
	async (newQuery: any, oldQuery: any) => {
		// Only reinitialize if key parameters have changed
		if (
			newQuery.hotelId !== oldQuery?.hotelId ||
			newQuery.checkin !== oldQuery?.checkin ||
			newQuery.checkout !== oldQuery?.checkout
		) {
			await initializeRoomData();
		}
	},
	{ immediate: false }
);

/**
 * Watch for prebook loading state
 */
watch(prebookLoading, (newLoading) => {
	if (newLoading) {
		isProcessing.value = true;
	}
});

/**
 * Watch for prebook errors
 */
watch(prebookError, (newError) => {
	if (newError) {
		error.value = newError;
		isProcessing.value = false;
		isPrebookGenerating.value = false;
	}
});

/**
 * Watch for booking errors from composable
 */
watch(bookingError, (newError) => {
	if (newError) {
		error.value = newError;
		isPaymentProcessing.value = false;
	}
});

/**
 * Watch for booking loading state from composable
 */
watch(bookingLoading, (newLoading) => {
	if (newLoading) {
		isPaymentProcessing.value = true;
	}
});

/**
 * Guest information watcher removed - no longer auto-saving to localStorage
 */

/**
 * Initialize room data when component mounts
 */
onMounted(async () => {
	// Ensure header is visible when navigating to checkout page
	setHeaderHidden(false);

	// Add a small delay to ensure proper hydration
	await nextTick();
	await initializeRoomData();
});
</script>

<style scoped lang="scss">
// =========================== BASE LAYOUT ===========================
/**
 * Main checkout page container with full height and light background
 */
.checkout-page {
	min-height: 100vh;
	background-color: var(--neutral-100);
	padding: 0;
	color: var(--neutral-900);
}

/**
 * Container for checkout content with max width and centered layout
 */
.checkout-container {
	max-width: 1200px;
	margin: 0 auto;
	padding: 24px;
}

/**
 * Flexible layout: form on left, summary on right
 */
.checkout-grid {
	display: flex;
	gap: 32px;
	align-items: start;
}

// =========================== LEFT COLUMN (FORMS) ===========================
/**
 * Left column container for guest info and payment forms
 */
.checkout-left {
	display: flex;
	flex-direction: column;
	gap: 16px;
	min-width: 540px;
	flex: 1;
}

/**
 * Back navigation buttons for returning to previous steps
 */
.back-nav,
.back-nav-payment {
	border: 1px solid var(--neutral-200);
	border-radius: 10px;
	padding: 8px 12px 8px 8px;
	display: inline-block;
	cursor: pointer;
	transition: background-color 0.2s ease;
	max-width: fit-content;
	height: 40px;

	&:hover {
		background-color: var(--white);
	}

	.back-button {
		display: flex;
		align-items: center;
		gap: 8px;
		background: none;
		border: none;
		color: var(--neutral-900);
		font-size: 14px;
		cursor: pointer;

		.back-icon {
			color: var(--neutral-500);
		}
	}
}

.back-nav {
	margin-bottom: 24px;
}

/**
 * Compact back button for payment section header
 */
.back-nav-payment {
	margin: 0;
	width: 30px;
	height: 30px;
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 0;
}

/**
 * Header section for checkout page (currently unused but kept for future use)
 */
.checkout-header {
	padding: 24px 24px 0;

	h1 {
		font-size: 24px;
		font-weight: 600;
		color: var(--neutral-900);
		margin-bottom: 8px;
	}

	p {
		color: var(--neutral-500);
		font-size: 16px;
		margin: 0;
	}
}

// =========================== FORM SECTIONS ===========================
/**
 * Container for form sections (guest info and payment)
 */
.form-section {
	padding: 24px;

	// Add spacing between sections when both are visible
	&:not(:first-child) {
		border-top: 1px solid var(--neutral-200);
		margin-top: 12px;
		padding-top: 32px;
	}

	/**
   * Section header with title and optional back button
   */
	.section-header {
		display: flex;
		align-items: center;
		gap: 16px;
		margin-bottom: 24px;

		h2 {
			font-size: 20px;
			font-weight: 600;
			color: var(--neutral-900);
			margin: 0;
		}
	}

	.cta-container {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}

	.direct-booking-button {
		background: var(--orange-500) !important;
		border-color: var(--orange-500) !important;
		color: var(--white) !important;
		
		&:hover {
			background: var(--orange-600) !important;
			border-color: var(--orange-600) !important;
		}
		
		&:disabled {
			background: var(--neutral-300) !important;
			border-color: var(--neutral-300) !important;
			color: var(--neutral-500) !important;
		}
	}
}

/**
 * Main booking form styles for guest info and payment forms
 * Now wraps both sections in a single form
 */
.booking-form {
	background: var(--white);
	border-radius: 12px;
	box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
	overflow: hidden;
	/**
   * Two-column grid layout for form fields
   */
	.form-grid {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 16px;
		margin-bottom: 24px;
	}

	/**
   * Individual form field styling
   */
	.form-group {
		display: flex;
		flex-direction: column;
		gap: 8px;

		label {
			font-weight: 500;
			color: var(--neutral-900);
			font-size: 14px;
		}

		// Styling for textarea and select elements
		textarea,
		select {
			padding: 12px;
			border: 1px solid var(--neutral-300);
			border-radius: 8px;
			font-size: 16px;
			transition: border-color 0.2s ease;

			&:focus {
				outline: none;
				border-color: var(--primary-500);
				box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
			}

			&::placeholder {
				color: var(--neutral-500);
			}
		}

		// Special styling for textarea
		textarea {
			resize: vertical;
			min-height: 80px;
		}

		// Full-width fields (card number, street address)
		&.card-number,
		&.address-street {
			grid-column: 1 / -1;
		}
	}

	/**
   * Full-width buttons for form submission
   */
	.continue-btn,
	.payment-btn,
	.pay-button {
		width: 100%;
		margin-top: 16px;
	}
}

/**
 * Subsections within forms (e.g., billing address section)
 */
.form-subsection {
	margin-bottom: 32px;

	h3 {
		font-size: 18px;
		font-weight: 600;
		color: var(--neutral-900);
		margin-bottom: 16px;
		padding-bottom: 8px;
		border-bottom: 1px solid var(--neutral-200);
	}
}

/**
 * Payment method selection section (currently unused but kept for future use)
 */
.payment-method {
	margin-bottom: 24px;

	h3 {
		font-size: 16px;
		font-weight: 600;
		color: var(--neutral-900);
		margin-bottom: 12px;
	}

	.payment-options {
		display: flex;
		gap: 12px;

		.payment-option {
			display: flex;
			align-items: center;
			gap: 8px;
			padding: 12px 16px;
			border: 2px solid var(--neutral-200);
			border-radius: 8px;
			cursor: pointer;
			transition: all 0.2s ease;

			&.active {
				border-color: var(--primary-500);
				background: var(--primary-100);
				color: var(--primary-500);
			}
		}
	}
}

// =========================== RIGHT COLUMN (SUMMARY) ===========================
/**
 * Right column sticky container for booking summary
 */
.checkout-right {
	position: sticky;
	top: 24px;
	// margin-top: 56px;
	width: 400px;
	flex-shrink: 0;
}

/**
 * Mobile booking summary banner (hidden on desktop)
 */
.mobile-summary-banner {
	display: none;
	background: var(--neutral-100);
	border-radius: 12px;
	box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
	margin-bottom: 16px;
	cursor: pointer;
	transition: box-shadow 0.2s ease;
	background-color: var(--neutral-900);
	border-radius: 12px;
	color: var(--white);

	&:hover {
		box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
	}

	.banner-content {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 16px 20px;

		.banner-left {
			display: flex;
			flex-direction: column;
			gap: 4px;

			.banner-title {
				font-size: 14px;
				font-weight: 400;
				color: var(--neutral-600);
			}

			.banner-total {
				font-size: 20px;
				font-weight: 500;
				color: var(--white);
			}
		}

		.banner-icon {
			width: 20px;
			height: 20px;
			color: var(--neutral-400);
		}
	}
}

/**
 * Main booking summary card with hotel details and pricing
 */
.booking-summary-card {
	background: var(--white);
	border-radius: 12px;
	box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
	overflow: hidden;

	.summary-content {
		padding: 0;
	}

	/**
   * Hotel cover image section
   */
	.hotel-image {
		width: 100%;
		height: 200px;
		overflow: hidden;

		.hotel-cover {
			width: 100%;
			height: 100%;
			object-fit: cover;
		}
	}

	/**
   * Hotel details section with rating, name, and address
   */
	.hotel-details {
		padding: 16px 20px;

		.hotel-rating {
			margin-bottom: 8px;
		}

		.hotel-info {
			h3 {
				font-size: 18px;
				font-weight: 600;
				color: var(--neutral-900);
				margin-bottom: 8px;
				line-height: 1.3;
			}

			.hotel-address {
				display: flex;
				align-items: center;
				gap: 6px;
				color: var(--neutral-600);
				font-size: 14px;

				.address-icon {
					width: 14px;
					height: 14px;
					color: var(--neutral-500);
				}
			}
		}
	}

	/**
   * Check-in and check-out dates section
   */
	.booking-dates {
		padding: 16px 20px;
		border-top: 1px solid var(--neutral-200);

		.dates-header {
			display: flex;
			align-items: center;
			gap: 8px;
			font-size: 14px;
			font-weight: 600;
			color: var(--neutral-900);
			margin-bottom: 8px;

			.calendar-icon {
				width: 16px;
				height: 16px;
				color: var(--neutral-600);
			}
		}

		.dates-info {
			font-size: 14px;
			color: var(--neutral-900);
			font-weight: 500;
		}
	}

	/**
   * Room details section with name, occupancy, and rate
   */
	.room-details {
		padding: 16px 20px;
		border-top: 1px solid var(--neutral-200);

		.room-header {
			font-size: 14px;
			font-weight: 600;
			color: var(--neutral-900);
			margin-bottom: 8px;
		}

		.room-info {
			h4 {
				font-size: 16px;
				font-weight: 600;
				color: var(--neutral-900);
				margin-bottom: 8px;
			}

			.room-occupancy {
				display: flex;
				align-items: center;
				gap: 6px;
				font-size: 14px;
				color: var(--neutral-600);
				margin-bottom: 8px;

				.users-icon {
					width: 14px;
					height: 14px;
				}
			}

			.room-rate {
				font-size: 14px;
				color: var(--neutral-600);
			}
		}
	}

	/**
   * Price breakdown section with itemized costs and total
   */
	.price-breakdown {
		padding: 16px 20px;
		border-top: 1px solid var(--neutral-200);

		.price-row {
			display: flex;
			justify-content: space-between;
			margin-bottom: 12px;
			font-size: 14px;

			// Total row with emphasis styling
			&.total {
				border-top: 1px solid var(--neutral-200);
				padding-top: 12px;
				margin-top: 12px;
				font-weight: 600;
				font-size: 16px;
				color: var(--neutral-900);
			}

			span:first-child {
				color: var(--neutral-600);
			}

			span:last-child {
				color: var(--neutral-900);
				font-weight: 500;
			}
		}
	}

	/**
   * Cancellation policy section with info box styling
   */
	.cancellation-policy {
		padding: 16px 20px;
		border-top: 1px solid var(--neutral-200);

		h4 {
			font-size: 14px;
			font-weight: 600;
			color: var(--neutral-900);
			margin-bottom: 12px;
		}

		.policy-info {
			display: flex;
			align-items: flex-start;
			gap: 8px;
			background: var(--primary-100);
			border: 1px solid var(--primary-200);
			border-radius: 8px;
			padding: 12px;

			.policy-icon {
				width: 16px;
				height: 16px;
				color: var(--primary-600);
				margin-top: 2px;
			}

			.policy-text {
				flex: 1;

				strong {
					display: block;
					font-weight: 600;
					color: var(--neutral-900);
					margin-bottom: 4px;
				}

				p {
					font-size: 12px;
					color: var(--neutral-600);
					line-height: 1.4;
					margin: 0;
				}
			}
		}
	}
}

// =========================== STATE COMPONENTS ===========================
/**
 * Loading and error states with centered content
 */
.loading-state,
.error-state {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	min-height: 400px;
	text-align: center;
	gap: 16px;
	padding: 40px;
	color: var(--neutral-900);

	h3 {
		font-size: 20px;
		font-weight: 600;
	}
}

/**
 * Error state action buttons
 */
.error-actions {
	display: flex;
	gap: 12px;
	align-items: center;
	flex-wrap: wrap;
	justify-content: center;
}

/**
 * Animated loading spinner
 */
.spinner {
	width: 40px;
	height: 40px;
	border: 4px solid var(--neutral-200);
	border-top: 4px solid var(--primary-500);
	border-radius: 50%;
	animation: spin 1s linear infinite;
}

@keyframes spin {
	0% {
		transform: rotate(0deg);
	}
	100% {
		transform: rotate(360deg);
	}
}


// =========================== MODAL COMPONENTS ===========================
/**
 * Modal content styling for terms and privacy policy
 */
.modal-content {
	padding: 24px;

	p {
		color: #6b7280;
		line-height: 1.6;
	}
}

// =========================== MOBILE OVERLAY ===========================
/**
 * Fullscreen overlay for mobile booking summary
 */
.mobile-summary-overlay {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background: rgba(0, 0, 0, 0.5);
	backdrop-filter: blur(8px);
	z-index: 1000;
	display: flex;
	align-items: center;
	justify-content: center;
	background: var(--neutral-100);

	@media (max-width: $br-tablet) {
		padding: 0;
		align-items: flex-start;
	}

	.overlay-container {
		border-radius: 24px;
		width: 100%;
		height: 100vh;
		display: flex;
		flex-direction: column;
		overflow: hidden;

		@media (max-width: $br-tablet) {
			border-radius: 0;
			max-width: none;
			height: 100dvh;
		}

		// Header
		.header {
			display: flex;
			justify-content: flex-end;
			align-items: center;
			padding: 20px 24px;
			flex-shrink: 0;
			height: 60px;
			transform: translateY(-100%);
			opacity: 0;
			animation: slideInFromTop 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
			animation-delay: 0.1s;

			.close-button {
				width: 32px;
				height: 32px;
				border-radius: 50%;
				border: none;
				background: var(--white);
				border: 1px solid var(--neutral-200);
				display: flex;
				align-items: center;
				justify-content: center;
				cursor: pointer;
				transition: background-color 0.2s ease;

				&:hover {
					background: var(--neutral-200);
				}

				:deep(svg) {
					color: var(--neutral-600);
				}
			}
		}

		// Content
		.content {
			flex: 1;
			display: flex;
			flex-direction: column;
			gap: 12px;
			min-height: 0;
			margin: 12px;
			overflow: hidden;
			transform: translateY(-50px);
			opacity: 0;
			animation: slideInFromTop 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
			animation-delay: 0.2s;

			.summary-row {
				border: 1px solid var(--neutral-200);
				border-radius: 16px;
				display: flex;
				flex-direction: column;
				overflow: hidden;
				background: var(--white);
				transform: translateY(20px);
				opacity: 0;
				animation: slideInFromTop 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
				animation-delay: 0.25s;

				.row-header {
					display: flex;
					align-items: center;
					justify-content: space-between;
					transition: background-color 0.2s ease;
					height: 60px;
					width: 100%;
					padding: 20px;

					.row-title {
						font-size: 22px;
						color: var(--neutral-900);
						font-weight: 550;
					}
				}

				.row-content {
					flex: 1;
					display: flex;
					flex-direction: column;
					min-height: 0;
					overflow-y: auto;
					width: 100%;
					padding: 20px;

					.summary-details {
						// Reuse existing booking summary styles
						.hotel-image {
							width: 100%;
							height: 200px;
							overflow: hidden;
							border-radius: 12px;
							margin-bottom: 16px;

							.hotel-cover {
								width: 100%;
								height: 100%;
								object-fit: cover;
							}
						}

						.hotel-details {
							margin-bottom: 16px;

							.hotel-rating {
								margin-bottom: 8px;
							}

							.hotel-info {
								h3 {
									font-size: 18px;
									font-weight: 600;
									color: var(--neutral-900);
									margin-bottom: 8px;
									line-height: 1.3;
								}

								.hotel-address {
									display: flex;
									align-items: center;
									gap: 6px;
									color: var(--neutral-600);
									font-size: 14px;

									.address-icon {
										width: 14px;
										height: 14px;
										color: var(--neutral-500);
									}
								}
							}
						}

						.booking-dates {
							margin-bottom: 16px;
							padding: 16px;
							background: var(--white);
							border: 1px solid var(--neutral-200);
							border-radius: 12px;

							.dates-header {
								display: flex;
								align-items: center;
								gap: 8px;
								font-size: 14px;
								font-weight: 600;
								color: var(--neutral-900);
								margin-bottom: 8px;

								.calendar-icon {
									width: 16px;
									height: 16px;
									color: var(--neutral-600);
								}
							}

							.dates-info {
								font-size: 14px;
								color: var(--neutral-900);
								font-weight: 500;
							}
						}

						.room-details {
							margin-bottom: 16px;
							padding: 16px;
							background: var(--white);
							border: 1px solid var(--neutral-200);
							border-radius: 12px;

							.room-header {
								font-size: 14px;
								font-weight: 600;
								color: var(--neutral-900);
								margin-bottom: 8px;
							}

							.room-info {
								h4 {
									font-size: 16px;
									font-weight: 600;
									color: var(--neutral-900);
									margin-bottom: 8px;
								}

								.room-occupancy {
									display: flex;
									align-items: center;
									gap: 6px;
									font-size: 14px;
									color: var(--neutral-600);
									margin-bottom: 8px;

									.users-icon {
										width: 14px;
										height: 14px;
									}
								}

								.room-rate {
									font-size: 14px;
									color: var(--neutral-600);
								}
							}
						}

						.price-breakdown {
							padding: 16px;
							background: var(--white);
							border: 1px solid var(--neutral-200);
							border-radius: 12px;

							.price-row {
								display: flex;
								justify-content: space-between;
								margin-bottom: 12px;
								font-size: 14px;

								&.total {
									border-top: 1px solid var(--neutral-200);
									padding-top: 12px;
									margin-top: 12px;
									font-weight: 600;
									font-size: 16px;
									color: var(--neutral-900);
								}

								span:first-child {
									color: var(--neutral-600);
								}

								span:last-child {
									color: var(--neutral-900);
									font-weight: 500;
								}
							}
						}
					}
				}
			}
		}
	}
}

@keyframes slideInFromTop {
	from {
		transform: translateY(-100%);
		opacity: 0;
	}
	to {
		transform: translateY(0);
		opacity: 1;
	}
}

// =========================== RESPONSIVE DESIGN ===========================

/**
 * Responsive breakpoint for flexible layout - Use desktop breakpoint
 */
@media (max-width: $br-desktop) {
	// Enable flex-wrap when container becomes too narrow
	.checkout-grid {
		flex-wrap: wrap;
	}

	// Adjust checkout-left when wrapping
	.checkout-left {
		min-width: 540px;
		width: 100%;
	}

	// Right column takes full width when wrapped
	.checkout-right {
		width: 100%;
		position: static;
		margin-top: 0;
		order: -1; // Move to top when wrapped
	}

	// Show mobile banner and hide desktop summary
	.mobile-summary-banner {
		display: block;
	}

	.booking-summary-card {
		display: none;
	}
}

/**
 * Tablet responsive styles
 */
@media (max-width: $br-tablet) {
	// Reduce container padding on tablet
	.checkout-container {
		padding: 16px;
	}

	// Allow left column to be smaller than 540px on tablet
	.checkout-left {
		min-width: unset;
		width: 100%;
	}

	// Single column form layout on tablet
	.booking-form .form-grid {
		grid-template-columns: 1fr;
	}

	// Adjust header padding and font size
	.checkout-header {
		padding: 20px 20px 0;

		h1 {
			font-size: 20px;
		}
	}

	// Reduce form section padding
	.form-section {
		padding: 20px;
	}
}

/**
 * Small tablet responsive styles
 */
@media (max-width: $br-tablet-sm) {
	// Further reduce container padding
	.checkout-container {
		padding: 12px;
	}

	// Reduce gap between elements
	.checkout-grid {
		gap: 16px;
	}

	// Adjust mobile banner padding
	.mobile-summary-banner .banner-content {
		padding: 12px 16px;
	}
}

/**
 * Mobile responsive styles
 */
@media (max-width: $br-mobile) {
	// Minimal padding for mobile
	.checkout-container {
		padding: 8px;
	}

	// Tighter spacing
	.checkout-grid {
		gap: 12px;
	}

	// Compact mobile banner
	.mobile-summary-banner .banner-content {
		padding: 10px 14px;

		.banner-left .banner-title {
			font-size: 13px;
		}

		.banner-left .banner-total {
			font-size: 16px;
		}
	}
}
</style>
