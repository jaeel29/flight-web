<template>
	<div class="confirming-page">
		<!-- Loading State: Processing booking -->
		<div v-if="isLoading" class="loading-state">
			<div class="spinner"></div>
			<p>Processing your booking...</p>
			<p class="loading-details">Please don't close this page</p>
		</div>

		<!-- Error State: Shows error with retry option -->
		<div v-else-if="error" class="error-state">
			<h3>Booking Error</h3>
			<p>{{ error }}</p>
			<div class="error-actions">
				<Button @click="retryConfirmation" label="Try Again" variant="primary" />
				<Button @click="goBackToCheckout" label="Back to Checkout" variant="outline" />
			</div>
		</div>

		<!-- Success redirect happens automatically -->
	</div>
</template>

<script lang="ts" setup>
import { ref, onMounted, nextTick, onBeforeUnmount } from 'vue';
import { useRoute, useRouter } from 'nuxt/app';
import Button from '~/components/ui/button.vue';
import { useBooking } from '~/composables/liteapi/booking/useBooking';
import { useRetrieveBooking } from '~/composables/liteapi/booking/useRetrieveBooking';
import { useBookingStore } from '~/stores/booking';

definePageMeta({
	layout: 'confirmation-layout',
});

// =========================== ROUTER SETUP ===========================
const route = useRoute();
const router = useRouter();

// =========================== COMPOSABLES ===========================
const { 
	completeBookingDirect,
	bookingId: finalBookingId,
	confirmationNumber: finalConfirmationNumber,
} = useBooking();

const { 
	retrieveBooking, 
} = useRetrieveBooking();

const bookingStore = useBookingStore();

// =========================== REACTIVE STATE ===========================
const isLoading = ref(true);
const error = ref('');

// =========================== BOOKING PARAMETERS ===========================
const prebookId = ref('');
const hotelId = ref('');
const checkin = ref('');
const checkout = ref('');
const adults = ref(2);
const children = ref(0);

// Guest info from previous page
const guestInfo = ref({
	firstName: 'John',
	lastName: 'Doe',
	email: 'john.doe@example.com',
	phone: '+1234567890',
	specialRequests: '',
});

// =========================== INITIALIZATION ===========================
const initializeBookingData = () => {
	const query = route.query;
	
	// Extract parameters from URL
	prebookId.value = query.prebookId as string || '';
	hotelId.value = query.hotelId as string || '';
	checkin.value = query.checkin as string || '';
	checkout.value = query.checkout as string || '';
	adults.value = parseInt(query.adults as string) || 2;
	children.value = parseInt(query.children as string) || 0;

	// Validate required parameters
	if (!prebookId.value) {
		error.value = 'Missing prebook ID. Please go back and try again.';
		return false;
	}

	return true;
};

// =========================== BOOKING PROCESS ===========================
const processBooking = async () => {
	try {
		isLoading.value = true;
		error.value = '';

		// Get guest info from booking store if available
		const bookingData = bookingStore.getBookingData();
		if (bookingData && 'guestInfo' in bookingData && bookingData.guestInfo) {
			const storedGuestInfo = bookingData.guestInfo as any;
			guestInfo.value = {
				firstName: storedGuestInfo.firstName || 'John',
				lastName: storedGuestInfo.lastName || 'Doe',
				email: storedGuestInfo.email || 'john.doe@example.com',
				phone: storedGuestInfo.phone || '+1234567890',
				specialRequests: storedGuestInfo.specialRequests || '',
			};
		}

		console.log('🔄 Processing booking with prebook ID:', prebookId.value);
		console.log('🔄 Guest info:', guestInfo.value);

		// Complete booking directly with liteAPI using ACC_CREDIT_CARD
		const bookingResult = await completeBookingDirect(prebookId.value, guestInfo.value);
		
		console.log('🔄 Raw booking result:', bookingResult);

		if (bookingResult && bookingResult.data) {
			// Extract booking ID from the response - try multiple possible fields
			const extractedBookingId = finalBookingId.value || 
									   bookingResult.data.bookingId;
			
			console.log('✅ Booking completed successfully:', {
				finalBookingId: finalBookingId.value,
				responseBookingId: bookingResult.data.bookingId,
				extractedBookingId: extractedBookingId
			});

			if (!extractedBookingId) {
				console.error('❌ No booking ID found in response:', bookingResult.data);
				throw new Error('Booking completed but no booking ID received');
			}

			// Retrieve full booking details including hotel information
			const retrievedData = await retrieveBooking({ bookingId: extractedBookingId });
			
			if (retrievedData) {
				console.log('✅ Booking details retrieved successfully');

				// Store complete booking data including retrieved hotel details
				const completeBookingData = {
					...bookingResult.data,
					retrievedDetails: retrievedData,
					bookingId: extractedBookingId,
					confirmationNumber: finalConfirmationNumber.value,
				};

				bookingStore.setBookingConfirmation(completeBookingData);

				// Navigate to confirmation page with the booking ID
				router.push(`/confirmation?bookingId=${extractedBookingId}`);
			} else {
				// Even if retrieve fails, we still have the booking
				console.warn('⚠️ Could not retrieve booking details, but booking was successful');
				const bookingDataToStore = {
					...bookingResult.data,
					bookingId: extractedBookingId,
				};
				// Add confirmation number if available, otherwise generate one
				if (finalConfirmationNumber.value) {
					(bookingDataToStore as any).confirmationNumber = finalConfirmationNumber.value;
				}
				bookingStore.setBookingConfirmation(bookingDataToStore);
				// router.push(`/confirmation?bookingId=${extractedBookingId}`);
				navigateTo(`/confirmation?bookingId=${extractedBookingId}`);
			}
		} else {
			throw new Error('Booking completion failed - no response data');
		}

	} catch (err: any) {
		console.error('💥 Booking process failed:', err);
		console.error('💥 Error details:', {
			message: err.message,
			statusCode: err.statusCode,
			statusMessage: err.statusMessage,
			data: err.data,
			cause: err.cause
		});
		error.value = err.message || err.statusMessage || 'Failed to complete booking. Please try again.';
	} finally {
		isLoading.value = false;
	}
};

// =========================== NAVIGATION FUNCTIONS ===========================
const retryConfirmation = async () => {
	await processBooking();
};

const goBackToCheckout = () => {
	// Go back to checkout with the same parameters
	router.push({
		path: '/checkout',
		query: {
			prebookId: prebookId.value,
			hotelId: hotelId.value,
			checkin: checkin.value,
			checkout: checkout.value,
			adults: adults.value.toString(),
			children: children.value.toString(),
		}
	});
};

// =========================== BROWSER BACK PREVENTION ===========================
const preventBack = () => {
	if (process.client && typeof window !== 'undefined') {
		window.history.pushState(null, '', window.location.href);
	}
};

const handlePopState = (event: PopStateEvent) => {
	if (process.client && typeof window !== 'undefined') {
		window.history.pushState(null, '', window.location.href);
		event.preventDefault();
	}
};

// =========================== LIFECYCLE ===========================
onMounted(async () => {
	// Wait for component to be fully mounted and hydrated
	await nextTick();
	
	// Only set up back prevention on client-side
	if (process.client && typeof window !== 'undefined') {
		// Prevent browser back navigation
		preventBack();
		window.addEventListener('popstate', handlePopState);
	}
	
	// Initialize booking parameters from URL
	const isValid = initializeBookingData();
	
	if (isValid) {
		// Start booking process automatically
		await processBooking();
	} else {
		isLoading.value = false;
	}
});

onBeforeUnmount(() => {
	// Clean up event listener when component is destroyed (client-side only)
	if (process.client && typeof window !== 'undefined') {
		window.removeEventListener('popstate', handlePopState);
	}
});
</script>

<style scoped lang="scss">
.confirming-page {
	min-height: 100vh;
	background-color: var(--neutral-100);
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 40px 20px;
}

.loading-state,
.error-state {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	text-align: center;
	gap: 20px;
	max-width: 500px;
	background: var(--white);
	padding: 60px 40px;
	border-radius: 16px;
	box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);

	h3 {
		font-size: 24px;
		font-weight: 600;
		color: var(--neutral-900);
		margin: 0;
	}

	p {
		font-size: 16px;
		color: var(--neutral-700);
		margin: 0;
		line-height: 1.5;
	}

	.loading-details {
		font-size: 14px;
		color: var(--neutral-500);
	}
}

.error-actions {
	display: flex;
	gap: 12px;
	align-items: center;
	flex-wrap: wrap;
	justify-content: center;
}

.spinner {
	width: 50px;
	height: 50px;
	border: 4px solid var(--neutral-200);
	border-top: 4px solid var(--primary-500);
	border-radius: 50%;
	animation: spin 1s linear infinite;
}

@keyframes spin {
	0% { transform: rotate(0deg); }
	100% { transform: rotate(360deg); }
}

@media (max-width: 768px) {
	.loading-state,
	.error-state {
		padding: 40px 24px;
		margin: 20px;
	}

	.error-actions {
		flex-direction: column;
		width: 100%;

		:deep(.btn) {
			width: 100%;
		}
	}
}
</style>