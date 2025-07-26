<template>
	<div class="confirmation-page">
		<!-- =========================== LOADING STATE =========================== -->
		<div v-if="isLoading" class="loading-state">
			<div class="spinner"></div>
			<p>Loading booking details...</p>
		</div>

		<!-- =========================== ERROR STATE =========================== -->
		<div v-else-if="error" class="error-state">
			<Icon name="lucide:x-circle" class="error-icon" />
			<h3>Unable to Load Booking</h3>
			<p>{{ error }}</p>
			<div class="error-actions">
				<Button @click="goBackToSearch" label="Back to Search" variant="primary" />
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
							<h2 class="hotel-name">{{ bookingDetails.hotel?.name || 'Club Quarter hotel' }}</h2>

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
							<span class="value">{{ bookingDetails.bookingId || 'BK12345678' }}</span>
						</div>
						<div class="reference-item">
							<span class="label">Confirmation Code:</span>
							<span class="value">{{
								bookingDetails.hotelConfirmationCode || bookingDetails.clientReference || 'HTL-CONF-2025'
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
									bookingDetails.bookedRooms[0]?.roomName || bookingDetails.bookedRooms[0]?.name || 'Deluxe King Room'
								}}
							</p>
							<div class="room-features">
								<span class="feature breakfast">
									<Icon name="lucide:coffee" class="feature-icon" />
									Breakfast included
								</span>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'nuxt/app';
import Button from '~/components/ui/button.vue';
import { useBookingStore } from '~/stores/booking';
import Rating from '~/components/shared/Rating.vue';

// =========================== ROUTER SETUP ===========================
const route = useRoute();
const router = useRouter();

// =========================== STORES ===========================
const bookingStore = useBookingStore();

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
const formatDate = (dateString: string) => {
	if (!dateString) return 'N/A';
	return new Date(dateString).toLocaleDateString('en-US', {
		weekday: 'long',
		year: 'numeric',
		month: 'long',
		day: 'numeric',
	});
};

const formatDateShort = (dateString: string) => {
	if (!dateString) return 'N/A';
	return new Date(dateString).toLocaleDateString('en-US', {
		weekday: 'short',
		month: 'short',
		day: 'numeric',
		year: 'numeric',
	});
};

const copyToClipboard = async (text: string) => {
	if (!text) return;
	try {
		await navigator.clipboard.writeText(text);
		// You could add a toast notification here if desired
		console.log('Copied to clipboard:', text);
	} catch (err) {
		console.error('Failed to copy text: ', err);
	}
};

const formatCurrency = (amount: number, currency: string = 'USD') => {
	return new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency: currency,
	}).format(amount);
};

const formatStatus = (status: string) => {
	if (!status) return 'Unknown';
	return status.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
};

const getStatusClass = (status: string) => {
	if (!status) return '';
	const lowerStatus = status.toLowerCase();
	if (lowerStatus.includes('confirmed') || lowerStatus.includes('booked')) return 'success';
	if (lowerStatus.includes('pending')) return 'warning';
	if (lowerStatus.includes('cancelled') || lowerStatus.includes('failed')) return 'error';
	return '';
};

const formatAddress = (hotel: any) => {
	const parts = [];
	if (hotel.address) parts.push(hotel.address);
	if (hotel.city) parts.push(hotel.city);
	if (hotel.country) parts.push(hotel.country);
	return parts.join(', ') || 'Address not available';
};

// =========================== NAVIGATION FUNCTIONS ===========================
const goToBookings = () => {
	router.push('/bookings');
};

const goBackToSearch = () => {
	router.push('/stays');
};

const printConfirmation = () => {
	window.print();
};

// =========================== MOCK DATA FOR TESTING ===========================
const getMockBookingData = () => ({
	bookingId: 'BK123456789',
	clientReference: 'CONF-2024-001',
	supplierBookingId: 'SUP789456',
	hotelConfirmationCode: 'HTL-CONF-2024',
	status: 'CONFIRMED',
	checkin: '2024-12-15',
	checkout: '2024-12-18',
	hotel: {
		name: 'Grand Plaza Hotel',
		address: '123 Main Street',
		city: 'New York',
		country: 'United States',
		starRating: 4,
		imageUrl: '/images/hotels.png',
	},
	bookedRooms: [
		{
			roomName: 'Deluxe King Room',
			name: 'Deluxe King Room',
			quantity: 1,
			occupancy: {
				adults: 2,
				children: 0,
			},
		},
	],
	holder: {
		firstName: 'John',
		lastName: 'Doe',
		email: 'john.doe@example.com',
		phone: '+1234567890',
	},
	price: 299.99,
	sellingPrice: 299.99,
	currency: 'USD',
	addonsTotalAmount: 0,
	cancellationPolicies: [
		{
			cancelTime: '2024-12-14',
			penalty: {
				amount: 50,
				currency: 'USD',
			},
		},
	],
	lastFreeCancellationDate: '2024-12-13',
	remarks: 'Special request: Ocean view room',
	createdAt: '2024-12-10T10:30:00Z',
});

// =========================== INITIALIZATION ===========================
const loadBookingDetails = () => {
	try {
		// FOR TESTING: Use mock data if in development and no real booking data
		if (process.env.NODE_ENV === 'development' && route.query.mock === 'true') {
			bookingDetails.value = getMockBookingData();
			isLoading.value = false;
			console.log('✅ Using mock booking data for testing');
			return;
		}

		// Try to get booking details from Pinia store first
		const completedBooking = bookingStore.getCompletedBookingData();
		if (completedBooking) {
			bookingDetails.value = completedBooking;
			isLoading.value = false;
			console.log('✅ Loaded booking details from Pinia store:', completedBooking);
			return;
		}

		// Try to get booking details from route query as fallback
		if (route.query.bookingData) {
			const bookingData = JSON.parse(decodeURIComponent(route.query.bookingData as string));
			bookingDetails.value = bookingData;
			isLoading.value = false;
			return;
		}

		// Try to get from sessionStorage as last resort (for backward compatibility)
		const storedBookingData = sessionStorage.getItem('completedBooking');
		if (storedBookingData) {
			bookingDetails.value = JSON.parse(storedBookingData);
			sessionStorage.removeItem('completedBooking'); // Clean up after use
			isLoading.value = false;
			return;
		}

		// If no booking data found, show error
		throw new Error('No booking details found. Please try booking again.');
	} catch (err: any) {
		console.error('Error loading booking details:', err);
		error.value = err.message || 'Unable to load booking details';
		isLoading.value = false;
	}
};

// =========================== LIFECYCLE HOOKS ===========================
onMounted(() => {
	loadBookingDetails();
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
	min-height: 100vh;
	background-color: var(--neutral-50);
	padding: 40px 20px;
	display: flex;
	align-items: center;
	justify-content: center;
}

.confirmation-container {
	max-width: 900px;
	margin: 0 auto;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 32px;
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

// =========================== STATE COMPONENTS ===========================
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

	.error-icon {
		width: 64px;
		height: 64px;
		color: #ef4444;
	}

	h3 {
		font-size: 24px;
		font-weight: 600;
		color: #1a1a1a;
	}

	p {
		color: #6b7280;
		font-size: 16px;
	}
}

.error-actions {
	display: flex;
	gap: 12px;
	justify-content: center;
}

.spinner {
	width: 40px;
	height: 40px;
	border: 4px solid #e5e7eb;
	border-top: 4px solid #6366f1;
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
	}

	.confirmation-container {
		gap: 24px;
	}

	.confirmation-header {
		.confirmation-header-content {
			h1 {
				font-size: 24px;
			}

			p {
				font-size: 14px;
				width: 100%;
			}
		}
	}

	.confirmation-card-wrapper {
		max-width: 100%;
		padding: 4px;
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
}

@media (min-width: $br-mobile) and (max-width: $br-tablet-sm) {
	.confirmation-page {
		padding: 20px 16px;
	}

	.confirmation-header {
		.confirmation-header-content {
			p {
				width: 90%;
			}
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
	.room-section {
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

	.booking-references .copy-btn {
		display: none;
	}
}
</style>
