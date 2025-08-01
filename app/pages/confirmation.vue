<template>
	<div class="confirmation-page">
		<!-- =========================== LOADING STATE =========================== -->
		<!-- Loading State: Displays spinner while loading booking confirmation -->
		<div v-if="isLoading || apiIsLoading" class="loading-state">
			<div class="spinner"></div>
			<p v-if="apiIsLoading">Fetching booking details...</p>
			<p v-else>Loading booking details...</p>
		</div>

		<!-- =========================== ERROR STATE =========================== -->
		<div v-else-if="error || apiError" class="error-state">
			<Icon name="lucide:x-circle" class="error-icon" />
			<h3>Unable to Load Booking</h3>
			<p>{{ error || apiError || 'An unexpected error occurred' }}</p>
			<div class="error-actions">
				<Button @click="goBackToSearch" label="Back to Search" variant="primary" />
				<Button v-if="route.query.bookingId" @click="retryFetch" label="Retry" variant="primary" />
			</div>
		</div>

		<!-- =========================== CONFIRMATION CONTENT =========================== -->
		<div v-else-if="bookingDetails" class="confirmation-container">
			<!-- Header Section -->
			<div class="confirmation-header">
				<div class="success-badge">
					<Icon name="lucide:badge" class="badge-icon" size="80" mode="svg" />
					<Icon name="lucide:check" class="success-icon" size="24" mode="svg" />
				</div>

				<div class="confirmation-header-content">
					<h1>Booking confirmed!</h1>
					<p>
						Your reservation has been successfully confirmed. We've sent a confirmation email to
						{{ bookingDetails.holder?.email }}.
					</p>
				</div>
				
				<!-- Print Button -->
				<div class="print-section">
					<Button @click="printConfirmation" variant="outline" class="print-btn">
						<Icon name="lucide:printer" class="print-icon" />
						Print Confirmation
					</Button>
				</div>
			</div>

			<!-- Main Confirmation Card -->
			<div class="confirmation-card-wrapper">
				<div class="confirmation-card">
					<div class="hotel-main-info">
						<!-- Hotel Image -->
						<div class="hotel-image">
							<img
								:src="bookingDetails.hotel?.imageUrl || '/images/hotels.png'"
								:alt="bookingDetails.hotel?.name || 'Hotel'"
							/>
						</div>

						<!-- Hotel Details -->
						<div class="hotel-details">
							<!-- Status Badge and Nights -->
							<div class="hotel-header">
								<span class="status-badge confirmed">Confirmed</span>
								<div class="nights-badge">
									<Icon name="lucide:clock" class="clock-icon" />
									<span>{{ calculateNights() }} nights</span>
								</div>
							</div>

							<!-- Hotel Name and Rating -->
							<div class="hotel-rating" v-if="bookingDetails.hotel?.starRating">
								<Rating :modelValue="5" :size="24" />
							</div>
							<h2 class="hotel-name">{{ bookingDetails.hotel?.name || bookingDetails.hotelName || 'Hotel Name Not Available' }}</h2>

							<!-- Hotel Address -->
							<div class="hotel-address">
								<Icon name="lucide:map-pin" class="address-icon" />
								<span>{{ formatAddress(bookingDetails.hotel) }}</span>
							</div>
						</div>
					</div>

					<!-- Booking References -->
					<div class="booking-references">
						<div class="reference-item">
							<span class="label">Booking ID:</span>
							<span class="value">{{ bookingDetails.bookingId || 'Not Available' }}</span>
						</div>
						<div class="reference-item">
							<span class="label">Confirmation Code:</span>
							<span class="value">{{
								bookingDetails.hotelConfirmationCode || bookingDetails.clientReference || 'Not Available'
							}}</span>
						</div>
					</div>

					<!-- Check-in/Check-out Dates -->
					<div class="date-section">
						<div class="date-item">
							<Icon name="lucide:calendar-arrow-down" class="date-icon" size="24" />
							<div class="date-content">
								<span class="date-label">Check-In</span>
								<span class="date-value">{{ formatDateShort(bookingDetails.checkin) }}</span>
							</div>
						</div>
						<div class="date-item">
							<Icon name="lucide:calendar-arrow-up" class="date-icon" size="24" />
							<div class="date-content">
								<span class="date-label">Check-Out</span>
								<span class="date-value">{{ formatDateShort(bookingDetails.checkout) }}</span>
							</div>
						</div>
					</div>

					<!-- Room Details -->
					<div class="room-section" v-if="bookingDetails.bookedRooms && bookingDetails.bookedRooms.length > 0">
						<div class="room-header">
							<Icon name="lucide:bed" class="room-icon" size="24" />
							<span class="room-title">Room 1</span>
						</div>
						<div class="room-details">
							<p class="room-name">
								{{
									bookingDetails.bookedRooms[0]?.roomName || bookingDetails.bookedRooms[0]?.name || 'Room'
								}}
							</p>
							
							<!-- Guest Occupancy -->
							<div class="room-occupancy" v-if="bookingDetails.bookedRooms[0]?.occupancy">
								<Icon name="lucide:users" class="users-icon" />
								<span>
									{{ bookingDetails.bookedRooms[0].occupancy.adults }} Adults
									<span v-if="bookingDetails.bookedRooms[0].occupancy.children > 0">
										, {{ bookingDetails.bookedRooms[0].occupancy.children }} Children
									</span>
								</span>
							</div>

							<!-- Nightly Rate -->
							<div class="room-rate" v-if="bookingDetails.price !== undefined || bookingDetails.sellingPrice !== undefined">
								<span>
									{{ formatCurrency(getNightlyRate(), bookingDetails.currency) }} average per night
								</span>
							</div>

							<!-- Room features would be displayed here if available from API -->
							<div class="room-features" v-if="bookingDetails.roomFeatures && bookingDetails.roomFeatures.length > 0">
								<span v-for="feature in bookingDetails.roomFeatures" :key="feature" class="feature">
									<Icon name="lucide:check" class="feature-icon" />
									{{ feature }}
								</span>
							</div>
						</div>
					</div>

					<!-- Price Breakdown -->
					<div class="price-breakdown-section" v-if="bookingDetails.price !== undefined || bookingDetails.sellingPrice !== undefined">
						<div class="price-breakdown">
							<!-- Base Rate Calculation -->
							<div class="price-row">
								<span>
									{{ bookingDetails.bookedRooms?.[0]?.quantity || 1 }} room × {{ calculateNights() }} night{{ calculateNights() > 1 ? 's' : '' }}
								</span>
								<span>{{ formatCurrency(bookingDetails.price || bookingDetails.sellingPrice, bookingDetails.currency) }}</span>
							</div>
							
							<!-- Addons and Fees (if applicable) -->
							<div class="price-row" v-if="bookingDetails.addonsTotalAmount && bookingDetails.addonsTotalAmount > 0">
								<span>Additional services</span>
								<span>{{ formatCurrency(bookingDetails.addonsTotalAmount, bookingDetails.currency) }}</span>
							</div>
							
							<!-- Total Amount -->
							<div class="price-row total">
								<span>Total</span>
								<span>{{ formatCurrency(getTotalAmount(), bookingDetails.currency) }}</span>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { ref, onMounted, nextTick, onBeforeUnmount } from 'vue';
import { useRoute, useRouter } from 'nuxt/app';
import Button from '~/components/ui/button.vue';
import Rating from '~/components/shared/Rating.vue';
import { useRetrieveBooking } from '~/composables/liteapi/booking/useRetrieveBooking';

definePageMeta({
	layout: 'confirmation-layout',
});

// =========================== ROUTER SETUP ===========================
const route = useRoute();
const router = useRouter();

// =========================== COMPOSABLES ===========================
const { 
	retrieveBooking, 
	isLoading: apiIsLoading, 
	error: apiError
} = useRetrieveBooking();

// =========================== REACTIVE STATE ===========================
const isLoading = ref(true);
const error = ref('');
const bookingDetails = ref<any>(null);

// =========================== COMPUTED PROPERTIES ===========================
const calculateNights = () => {
	if (!bookingDetails.value?.checkin || !bookingDetails.value?.checkout) return 1;
	const checkIn = new Date(bookingDetails.value.checkin);
	const checkOut = new Date(bookingDetails.value.checkout);
	const diffTime = Math.abs(checkOut.getTime() - checkIn.getTime());
	const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
	return diffDays || 1;
};

// =========================== UTILITY FUNCTIONS ===========================
const formatDateShort = (dateString: string) => {
	if (!dateString) return 'N/A';
	return new Date(dateString).toLocaleDateString('en-US', {
		weekday: 'short',
		month: 'short',
		day: 'numeric',
		year: 'numeric',
	});
};

const formatCurrency = (amount: number, currency: string) => {
	if (amount === undefined || amount === null || !currency) return 'N/A';
	// Handle zero amounts
	if (amount === 0) return new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency: currency,
	}).format(0);
	
	return new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency: currency,
	}).format(amount);
};

const formatAddress = (hotel: any) => {
	const parts = [];
	if (hotel?.address) parts.push(hotel.address);
	if (hotel?.city) parts.push(hotel.city);
	if (hotel?.country) parts.push(hotel.country);
	return parts.join(', ') || '';
};

const getNightlyRate = () => {
	if (!bookingDetails.value) return 0;
	const totalPrice = bookingDetails.value.price || bookingDetails.value.sellingPrice || 0;
	const nights = calculateNights();
	return nights > 0 ? totalPrice / nights : totalPrice;
};

const getTotalAmount = () => {
	if (!bookingDetails.value) return 0;
	const basePrice = bookingDetails.value.price || bookingDetails.value.sellingPrice || 0;
	const addons = bookingDetails.value.addonsTotalAmount || 0;
	return basePrice + addons;
};

// =========================== NAVIGATION FUNCTIONS ===========================
const goBackToSearch = () => {
	router.push('/stays');
};



const printConfirmation = () => {
	window.print();
};

const retryFetch = async () => {
	if (route.query.bookingId) {
		error.value = '';
		isLoading.value = true;
		await loadBookingDetails();
	}
};



// =========================== INITIALIZATION ===========================
const loadBookingDetails = async () => {
	try {
		// Fetch booking details from API if bookingId is provided
		if (route.query.bookingId) {
			console.log('✅ Found bookingId in URL query:', route.query.bookingId);
			console.log('🔄 Fetching booking details from API...');
			
			const apiBookingData = await retrieveBooking({ 
				bookingId: route.query.bookingId as string 
			});
			
			if (apiBookingData?.data) {
				// Transform API response to match existing interface
				bookingDetails.value = {
					...apiBookingData.data,
					hotel: apiBookingData.data.hotel || {
						name: apiBookingData.data.hotelName || 'Hotel',
						hotelId: apiBookingData.data.hotelId
					},
					// Ensure hotel name is not empty
					hotelName: apiBookingData.data.hotel?.name || apiBookingData.data.hotelName || 'Hotel',
					// Convert string price to number if needed
					price: typeof apiBookingData.data.price === 'string' ? 
						parseFloat(apiBookingData.data.price) : apiBookingData.data.price,
					sellingPrice: typeof apiBookingData.data.sellingPrice === 'string' ? 
						parseFloat(apiBookingData.data.sellingPrice) : apiBookingData.data.sellingPrice,
					bookedRooms: [{
						roomName: 'Room', // API doesn't provide specific room details
						quantity: 1,
						occupancy: {
							adults: apiBookingData.data.adults || 1,
							children: apiBookingData.data.childrenCount || 0
						}
					}]
				};
				isLoading.value = false;
				console.log('✅ Successfully fetched booking details from API:', bookingDetails.value);
				return;
			}
		}

		// If no bookingId provided, show error
		throw new Error('Booking ID is required. Please check your URL or try again.');
	} catch (err: any) {
		console.error('Error loading booking details:', err);
		error.value = err.message || 'Unable to load booking details';
		isLoading.value = false;
	}
};

// =========================== BROWSER BACK PREVENTION ===========================
const preventBack = () => {
	// Only run on client-side
	if (process.client && typeof window !== 'undefined') {
		// Add a state to browser history to prevent back navigation
		window.history.pushState(null, '', window.location.href);
	}
};

const handlePopState = (event: PopStateEvent) => {
	// Only run on client-side
	if (process.client && typeof window !== 'undefined') {
		// Prevent going back by pushing the current state again
		window.history.pushState(null, '', window.location.href);
		event.preventDefault();
	}
};

// =========================== LIFECYCLE HOOKS ===========================
onMounted(async () => {
	// Wait for component to be fully mounted and hydrated
	await nextTick();
	
	// Only set up back prevention on client-side
	if (process.client && typeof window !== 'undefined') {
		// Prevent browser back navigation
		preventBack();
		window.addEventListener('popstate', handlePopState);
	}
	
	// Load booking details from API
	await loadBookingDetails();
});

onBeforeUnmount(() => {
	// Clean up event listener when component is destroyed (client-side only)
	if (process.client && typeof window !== 'undefined') {
		window.removeEventListener('popstate', handlePopState);
	}
});

// =========================== SEO META ===========================
useSeoMeta({
	title: 'Booking Confirmation - Travel Website',
	description: 'Your booking has been confirmed successfully.',
});
</script>

<style scoped lang="scss">
// =========================== BASE LAYOUT ===========================
.confirmation-page {
	min-height: 100dvh;
	background-color: var(--neutral-50);
	padding: 40px 20px;
	display: flex;
	align-items: flex-start;
	justify-content: center;
	padding-top: 60px;
	
	// Fallback for browsers that don't support dvh
	@supports not (height: 100dvh) {
		min-height: 100vh;
	}
}

.confirmation-container {
	max-width: 900px;
	margin: 0 auto;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 32px;
	width: 100%;
}

// =========================== HEADER SECTION ===========================
.confirmation-header {
	text-align: center;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 16px;

	.success-badge {
		display: flex;
		align-items: center;
		justify-content: center;
		position: relative;

		.badge-icon {
			:deep(path) {
				fill: #06c485;
			}
		}

		.success-icon {
			position: absolute;
			top: 50%;
			left: 50%;
			transform: translate(-50%, -50%);

			:deep(path) {
				stroke: white;
				stroke-width: 3;
			}
		}
	}

	.confirmation-header-content {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 8px;

		h1 {
			font-size: 28px;
			font-family: 'Onest';
			font-weight: 600;
			color: var(--neutral-900);
			letter-spacing: -0.5px;
		}

		p {
			font-size: 15px;
			color: var(--neutral-600);
			line-height: 1.6;
			width: 60%;
		}
	}
}

.confirmation-card-wrapper {
	display: flex;
	align-items: center;
	justify-content: center;
	max-width: 660px;
	padding: 8px;
	background: var(--neutral-100);
	border-radius: 28px;
	border: 1px solid var(--neutral-200);
}

// =========================== PRINT SECTION ===========================
.print-section {
	display: flex;
	justify-content: center;
	margin-top: 24px;

	.print-btn {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 12px 24px;
		font-size: 14px;
		font-weight: 500;

		.print-icon {
			width: 18px;
			height: 18px;
		}
	}
}

// =========================== MAIN CONFIRMATION CARD ===========================
.confirmation-card {
	background: white;
	border-radius: 20px;
	box-shadow: 0 10px 25px rgba(0, 0, 0, 0.08);
	overflow: hidden;

	background: var(--white);
	border: 1px solid var(--neutral-200);
	box-shadow: 0px 1px 2px rgba(0, 0, 0, 0.05);
	border-radius: 20px;

	/* Inside auto layout */
	flex: none;
	order: 0;
	flex-grow: 0;
}

// =========================== HOTEL MAIN INFO ===========================
.hotel-main-info {
	display: flex;
	gap: 24px;
	padding: 32px;
	align-items: flex-start;

	.hotel-image {
		width: 160px;
		height: 120px;
		border-radius: 12px;
		overflow: hidden;
		flex-shrink: 0;
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);

		img {
			width: 100%;
			height: 100%;
			object-fit: cover;
		}
	}

	.hotel-details {
		flex: 1;

		.hotel-header {
			display: flex;
			justify-content: space-between;
			align-items: flex-start;
			margin-bottom: 16px;

			.status-badge {
				display: flex;
				align-items: center;
				padding: 4px 8px;
				border-radius: 10px;

				&.confirmed {
					background: #ddf9e3;
					border: 1px solid #c7f4d2;
					color: #166534;
				}
			}

			.nights-badge {
				display: flex;
				align-items: center;
				gap: 6px;
				color: #6b7280;
				font-size: 14px;
				font-weight: 500;

				.clock-icon {
					width: 16px;
					height: 16px;
				}
			}
		}

		.hotel-name {
			font-size: 24px;
			font-weight: 550;
			color: var(--neutral-900);
			margin-bottom: 12px;
			line-height: 1.2;
		}

		.hotel-rating {
			margin-bottom: 12px;
		}

		.hotel-address {
			display: flex;
			align-items: center;
			gap: 8px;
			color: #6b7280;
			font-size: 16px;

			.address-icon {
				width: 18px;
				height: 18px;
			}
		}
	}
}

// =========================== BOOKING REFERENCES ===========================
.booking-references {
	padding: 24px 32px;
	background: var(--white);
	border-top: 1px solid var(--neutral-200);
	border-bottom: 1px solid var(--neutral-200);
	display: flex;
	align-content: center;
	justify-content: center;
	gap: 16px;

	.reference-item {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 10px;

		.label {
			font-size: 16px;
			color: var(--neutral-600);
		}

		.value {
			font-size: 16px;
			color: var(--neutral-900);
			font-family: 'SF Mono', Monaco, 'Cascadia Code', 'Roboto Mono', Consolas, 'Courier New', monospace;
		}
	}
}

// =========================== DATE SECTION ===========================
.date-section {
	display: flex;
	gap: 40px;
	padding: 24px 32px;
	border-bottom: 1px solid #f3f4f6;

	.date-item {
		display: flex;
		align-items: center;
		gap: 16px;

		.date-icon {
			width: 24px;
			height: 24px;
			color: var(--primary-500);
		}

		.date-content {
			display: flex;
			flex-direction: column;

			.date-label {
				font-size: 13px;
				color: var(--neutral-600);
				margin-bottom: 2px;
			}

			.date-value {
				font-size: 16px;
				font-family: 'Onest';
				color: var(--neutral-900);
				font-weight: 500;
			}
		}
	}
}

// =========================== ROOM SECTION ===========================
.room-section {
	padding: 24px 32px;

	.room-header {
		display: flex;
		align-items: center;
		gap: 12px;
		margin-bottom: 24px;

		.room-icon {
			color: var(--primary-500);
		}

		.room-title {
			font-size: 16px;
			font-family: 'Onest';
			font-weight: 500;
			color: var(--neutral-900);
		}
	}

			.room-details {
			display: flex;
			flex-direction: column;
			gap: 10px;

			.room-name {
				font-size: 15px;
				font-family: 'Onest';
				font-weight: 500;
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
				margin-bottom: 12px;
			}

			.room-features {
				.feature {
					display: inline-flex;
					align-items: center;
					gap: 6px;
					padding: 6px 12px;
					border-radius: 16px;
					font-size: 14px;
					font-weight: 500;

					&.breakfast {
						background: #dcfce7;
						color: #166534;
					}

					.feature-icon {
						width: 16px;
						height: 16px;
					}
				}
					}
	}
}

// =========================== PRICE BREAKDOWN SECTION ===========================
.price-breakdown-section {
	padding: 24px 32px;
	border-top: 1px solid var(--neutral-200);

	.price-breakdown {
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

	.error-icon {
		width: 64px;
		height: 64px;
		color: #ef4444;
	}

	h3 {
		font-size: 20px;
		font-weight: 600;
	}

	p {
		color: var(--neutral-600);
		font-size: 16px;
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

// =========================== RESPONSIVE DESIGN ===========================
@media (max-width: $br-mobile) {
	.confirmation-page {
		padding: 16px 12px;
		align-items: flex-start;
		min-height: 100dvh;
		padding-top: 40px;
		
		// Fallback for browsers that don't support dvh
		@supports not (height: 100dvh) {
			min-height: 100vh;
		}
	}

	.confirmation-container {
		gap: 20px;
		width: 100%;
		max-width: 100%;
	}

	.confirmation-header {
		gap: 12px;
		
		.success-badge {
			.badge-icon {
				width: 60px;
				height: 60px;
			}
			
			.success-icon {
				width: 20px;
				height: 20px;
			}
		}

		.confirmation-header-content {
			gap: 12px;
			
			h1 {
				font-size: 24px;
			}

			p {
				font-size: 14px;
				width: 100%;
				text-align: center;
				line-height: 1.5;
			}
		}
	}
	
	.print-section {
		margin-top: 16px;
		width: 100%;
		
		.print-btn {
			width: 100%;
			justify-content: center;
			padding: 14px 20px;
			font-size: 16px;
		}
	}

	.confirmation-card-wrapper {
		max-width: 100%;
		width: 100%;
		padding: 4px;
		margin: 0;
	}

	.hotel-main-info {
		flex-direction: column;
		gap: 16px;
		padding: 20px 16px;

		.hotel-image {
			width: 100%;
			height: 180px;
		}

		.hotel-details {
			.hotel-header {
				flex-direction: column;
				gap: 12px;
				align-items: flex-start;
			}

			.hotel-name {
				font-size: 20px;
			}

			.hotel-address {
				font-size: 14px;
			}
		}
	}

	.booking-references {
		padding: 16px;
		flex-direction: column;
		gap: 12px;

		.reference-item {
			flex-direction: column;
			align-items: flex-start;
			gap: 4px;

			.label {
				font-size: 14px;
			}

			.value {
				font-size: 14px;
			}
		}
	}

	.date-section {
		flex-direction: column;
		gap: 16px;
		padding: 16px;

		.date-item {
			gap: 12px;
		}
	}

	.room-section {
		padding: 16px;
	}

	.price-breakdown-section {
		padding: 16px;
	}
}

@media (min-width: $br-mobile) and (max-width: $br-tablet-sm) {
	.confirmation-page {
		padding: 20px 16px;
		align-items: flex-start;
	}
	
	.confirmation-container {
		width: 100%;
		max-width: 100%;
	}

	.confirmation-header {
		.confirmation-header-content {
			p {
				width: 90%;
			}
		}
	}
	
	.print-section {
		width: 100%;
		
		.print-btn {
			width: 100%;
			justify-content: center;
		}
	}

	.hotel-main-info {
		flex-direction: column;
		gap: 20px;
		padding: 24px 20px;

		.hotel-image {
			width: 100%;
			height: 200px;
		}

		.hotel-details {
			.hotel-header {
				flex-direction: row;
				justify-content: space-between;
			}
		}
	}

	.booking-references {
		padding: 20px;
		flex-direction: column;
		gap: 16px;
	}

	.date-section {
		gap: 24px;
		padding: 20px;
	}

	.room-section {
		padding: 20px;
	}

	.price-breakdown-section {
		padding: 20px;
	}
}

@media (min-width: $br-tablet-sm) and (max-width: $br-tablet) {
	.confirmation-page {
		padding: 24px 20px;
	}

	.confirmation-header {
		.confirmation-header-content {
			p {
				width: 80%;
			}
		}
	}

	.hotel-main-info {
		gap: 20px;
		padding: 28px 24px;

		.hotel-image {
			width: 140px;
			height: 105px;
		}

		.hotel-details {
			.hotel-name {
				font-size: 22px;
			}
		}
	}

	.booking-references,
	.date-section,
	.room-section,
	.price-breakdown-section {
		padding: 24px;
	}

	.date-section {
		gap: 32px;
	}
}

@media (min-width: $br-tablet) and (max-width: $br-desktop) {
	.confirmation-page {
		padding: 32px 24px;
	}

	.confirmation-header {
		.confirmation-header-content {
			p {
				width: 70%;
			}
		}
	}

	.confirmation-card-wrapper {
		max-width: 100%;
	}
}

// =========================== PRINT STYLES ===========================
@media print {
	.confirmation-page {
		background: white;
		padding: 0;
	}

	.confirmation-card {
		box-shadow: none;
		border: 1px solid #e5e7eb;
	}

	.print-section {
		display: none;
	}
}

// Desktop devices (1024px and above)
@media (min-width: $br-desktop) {
	.confirmation-page {
		padding: 40px 32px;
		align-items: center;
	}
	
	.confirmation-container {
		max-width: 900px;
		gap: 32px;
	}
	
	.print-section {
		margin-top: 24px;
		
		.print-btn {
			width: auto;
			min-width: 220px;
		}
	}
}
</style>
