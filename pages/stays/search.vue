<template>
	<div class="hotel-search-page">
		<div class="container">
			<TransitionGroup name="container-item" tag="div">
				<!-- Error Message -->
				<Transition key="error" name="error-fade">
					<div v-if="error" class="error-message">
						<Icon name="icons:cancel" mode="svg" size="24" />
						{{ error }}

						<Icon name="icons:close" mode="svg" size="20" class="error-dismiss" @click="clearError" />
					</div>
				</Transition>

				<!-- Search Header -->
				<div key="search-header" class="search-header">
					<div class="header-content">
						<h1>Find Hotels</h1>
						<p>Discover amazing stays for your next trip</p>
					</div>

					<!-- Search Form -->
					<div class="search-form">
						<div class="search-inputs" @keydown.enter="handleSearch">
							<div class="input-group">
								<label>Destination</label>
								<input
									type="text"
									v-model="searchParams.cityName"
									placeholder="Enter city name (e.g., New York, London)"
									class="input-base"
									@keydown.enter="handleSearch"
								/>
							</div>

							<div class="input-group">
								<InputSearch
									v-model="dateRange"
									type="datePicker"
									icon="calendar"
									placeholder="Check-in and check-out dates"
									label="Travel dates"
								/>
							</div>

							<div class="input-group">
								<InputSearch
									v-model="passengers"
									type="passengers"
									icon="users"
									placeholder="Select guests"
									label="Guests"
								/>
							</div>

						<Button
							@click="handleSearch"
							:disabled="isLoading || !searchParams.cityName"
							label="Search"
							size="large"
							variant="primary"
						>
							<Icon v-if="isLoading" name="icons:clock" class="loading-icon" />
							<Icon v-else name="icons:search" />
							{{ isLoading ? 'Searching...' : 'Search Hotels' }}
						</Button>

						<!-- Quick test button -->
						<!-- <Button @click="testQuickSearch" type="button" label="Test NYC" size="large" variant="danger" /> -->
					</div>
				</div>
			</div>

				<!-- Loading State -->
				<div v-if="isLoading" key="loading" class="loading-state">
					<div class="loading-header">
						<h2>Finding hotels in {{ searchParams.cityName }}...</h2>
						<p>Please wait while we search for the best options</p>
					</div>
					<div class="skeleton-grid">
						<HotelCardSkeleton v-for="i in 6" :key="i" />
					</div>
				</div>

				<!-- Search Results -->
				<div v-if="hotels.length > 0 && !isLoading" key="results" class="search-results">
					<div class="results-header">
						<h2>{{ hotels.length }} Hotels Found in {{ searchParams.cityName }}</h2>
						<!-- <p>{{ searchParams.cityName || 'All cities' }}</p> -->
					</div>

					<div class="hotels-grid">
						<HotelCard v-for="hotel in hotels" :key="hotel.id" :hotel="hotel" @view-details="viewHotelDetails" />
					</div>
				</div>

				<!-- No Results -->
				<div v-if="searchCompleted && hotels.length === 0 && !isLoading" key="no-results" class="no-results">
					<Icon name="icons:search" size="48" />
					<h3>No hotels found</h3>
					<p>Try searching for a different city or check your spelling.</p>
					<p class="suggestion">Popular destinations: New York, London, Paris, Tokyo</p>
				</div>
			</TransitionGroup>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted } from 'vue';
import { useHead, useRouter } from '#imports';
import { useHotels } from '~/composables/useHotels';
import type { HotelSearchParams, Hotel } from '~/composables/useHotels';
import type { PassengersType } from '~/types/search';
import Button from '~/components/button.vue';
import HotelCard from '~/components/hotelCard.vue';
import HotelCardSkeleton from '~/components/hotelCardSkeleton.vue';

// SEO and meta
useHead({
	title: 'Search Hotels - Find Your Perfect Stay',
	meta: [{ name: 'description', content: 'Search and discover hotels worldwide with liteAPI.' }],
});

// Composables
const { searchHotels: searchHotelsAPI } = useHotels();
const router = useRouter();

// Reactive state
const isLoading = ref(false);
const error = ref('');
const hotels = ref<Hotel[]>([]);
const searchCompleted = ref(false);

// Search parameters
const searchParams = reactive<HotelSearchParams>({
	cityName: '',
	checkin: '',
	checkout: '',
	adults: 2,
});

// Form inputs
const dateRange = ref('');
const passengers = ref<PassengersType>({
	adults: 2,
	children: [],
	infantsOnLap: 0,
	students: 0,
});

// Set default dates (today and tomorrow)
const setDefaultDates = () => {
	const today = new Date();
	const tomorrow = new Date(today);
	tomorrow.setDate(tomorrow.getDate() + 1);

	const checkinDate = today.toISOString().split('T')[0];
	const checkoutDate = tomorrow.toISOString().split('T')[0];

	dateRange.value = `${checkinDate} → ${checkoutDate}`;
};

// Search function
const handleSearch = async () => {
	console.log('🚀 Frontend: handleSearch called');
	console.log('📍 Frontend: searchParams:', JSON.stringify(searchParams, null, 2));
	console.log('📅 Frontend: dateRange:', dateRange.value);
	console.log('👥 Frontend: passengers:', JSON.stringify(passengers.value, null, 2));

	if (!searchParams.cityName || searchParams.cityName.trim() === '') {
		error.value = 'Please enter a city name';
		console.log('❌ Frontend: No city name provided');
		return;
	}

	if (!dateRange.value || dateRange.value.trim() === '') {
		error.value = 'Please select check-in and check-out dates';
		console.log('❌ Frontend: No dates provided');
		return;
	}

	// Parse date range into checkin and checkout dates
	let checkin = '';
	let checkout = '';

	try {
		// Handle both formats: "YYYY-MM-DD → YYYY-MM-DD" and "YYYY-MM-DD to YYYY-MM-DD"
		if (dateRange.value.includes(' → ')) {
			const dates = dateRange.value.split(' → ');
			checkin = dates[0].trim();
			checkout = dates[1].trim();
		} else if (dateRange.value.includes(' to ')) {
			const dates = dateRange.value.split(' to ');
			checkin = dates[0].trim();
			checkout = dates[1].trim();
		} else {
			// Fallback: use today and tomorrow if parsing fails
			const today = new Date();
			const tomorrow = new Date(today);
			tomorrow.setDate(tomorrow.getDate() + 1);

			checkin = today.toISOString().split('T')[0];
			checkout = tomorrow.toISOString().split('T')[0];

			console.log('⚠️ Frontend: Could not parse date range, using default dates');
		}
	} catch (err) {
		// Fallback dates
		const today = new Date();
		const tomorrow = new Date(today);
		tomorrow.setDate(tomorrow.getDate() + 1);

		checkin = today.toISOString().split('T')[0];
		checkout = tomorrow.toISOString().split('T')[0];

		console.log('⚠️ Frontend: Date parsing failed, using default dates');
	}

	console.log('📅 Frontend: Parsed dates - checkin:', checkin, 'checkout:', checkout);

	// Prepare search parameters for the new API
	const searchData = {
		cityName: searchParams.cityName,
		checkin,
		checkout,
		adults: passengers.value.adults || 2,
		currency: 'USD',
		guestNationality: 'US',
	};

	console.log('✅ Frontend: Search data prepared:', JSON.stringify(searchData, null, 2));
	isLoading.value = true;
	error.value = '';
	searchCompleted.value = false;

	try {
		console.log('🔍 Frontend: Calling searchHotelsAPI with:', searchData);
		const response = await searchHotelsAPI(searchData);
		console.log('📦 Frontend: Search response received:', response);
		console.log('🏨 Frontend: Hotels count:', response.data?.length || 0);

		hotels.value = response.data || [];
		searchCompleted.value = true;

		console.log('✅ Frontend: Search completed successfully');
	} catch (err: any) {
		// Handle different types of errors with user-friendly messages
		if (err.statusCode === 504) {
			error.value =
				'The search is taking longer than expected. Please try again or search for a different destination.';
		} else if (err.statusCode === 503) {
			error.value =
				'Unable to connect to the hotel search service. Please check your internet connection and try again.';
		} else if (err.statusCode === 400) {
			error.value = 'Please check your search criteria and try again.';
		} else {
			error.value = err.message || 'Failed to search hotels. Please try again.';
		}
		console.error('💥 Frontend: Search error:', err);
		searchCompleted.value = true;
	} finally {
		isLoading.value = false;
		console.log('🏁 Frontend: Search process finished');
	}
};

// Quick test function
const testQuickSearch = () => {
	searchParams.cityName = 'New York';
	// Use default dates
	setDefaultDates();
	passengers.value.adults = 2;

	handleSearch();
};

// View hotel details
const viewHotelDetails = (hotelId: string) => {
	router.push(`/stays/${hotelId}`);
};

// Clear error function
const clearError = () => {
	error.value = '';
};

// No need for image error handler since it's in the component

// Initialize with example search
onMounted(() => {
	// Set default dates for better UX
	setDefaultDates();

	// You can uncomment this to auto-search on page load
	// searchParams.cityName = 'New York';
	// handleSearch();
});
</script>

<style scoped lang="scss">
.hotel-search-page {
	min-height: 100vh;

	.container {
		max-width: 1200px;
		margin: 0 auto;
        transition: all 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
	}
}

.search-header {
	margin: 24px 0;
	padding: 60px 24px 40px;
	border: 1px solid var(--neutral-100);
	background-color: var(--white);
	border-radius: 32px;
	min-height: 400px;
	display: flex;
	flex-direction: column;
	justify-content: center;
	align-items: center;
	transition: all 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);

	.header-content {
		max-width: 1200px;
		margin: 0 auto;
		text-align: center;
		margin-bottom: 40px;

		h1 {
			font-family: var(--font-libre);
			font-size: 36px;
			font-weight: 700;
			color: var(--headline-color);

			@media (max-width: 768px) {
				font-size: 36px;
			}
		}

		p {
			font-size: 16px;
			opacity: 0.9;
			margin: 0;
			color: var(--body-color);

			@media (max-width: 768px) {
				font-size: 18px;
			}
		}
	}

	.search-form {
		max-width: 1200px;
		margin: 0 auto;
		padding: 20px;
		z-index: 10;

		.search-inputs {
			position: relative;
			z-index: 0;
			display: grid;
			grid-template-columns: 2fr 1.5fr 1fr auto auto;
			gap: 16px;
			align-items: end;
			padding: 24px;

			&::before {
				content: '';
				position: absolute;
				width: 100%;
				height: 100%;
				background: linear-gradient(
					90deg,
					rgba(0, 150, 180, 0.8) 0%,
					/* Vivid primary teal */ rgba(0, 135, 190, 0.8) 15%,
					/* Teal-blue transition */ rgba(0, 120, 200, 0.8) 30%,
					/* Vibrant blue-teal */ rgba(0, 140, 185, 0.8) 45%,
					/* Blue-teal blend */ rgba(0, 160, 170, 0.8) 55%,
					/* Balanced teal */ rgba(0, 180, 150, 0.8) 65%,
					/* Vivid green-teal */ rgba(0, 190, 135, 0.8) 75%,
					/* Green-teal transition */ rgba(0, 200, 120, 0.8) 85%,
					/* Bright fresh green */ rgba(15, 210, 130, 0.8) 95%,
					/* Almost mint */ rgba(30, 220, 140, 0.8) 100% /* Vivid mint */
				);
				border-radius: 32px;
				filter: blur(30px);
				z-index: -1;
				opacity: 0.8;
			}

			&::after {
				content: '';
				position: absolute;
				top: 0;
				left: 0;
				right: 0;
				bottom: 0;
				background: var(--white);
				box-shadow:
					0px 2px 8px 0px rgba(39, 36, 41, 0.1),
					0px 0px 2px 0px rgba(39, 36, 41, 0.1);
				border-radius: 24px;
				z-index: -1;
			}

			@media (max-width: 968px) {
				grid-template-columns: 1fr 1fr;
				gap: 16px;
			}

			@media (max-width: 640px) {
				grid-template-columns: 1fr;
			}

			.input-group {
				display: flex;
				flex-direction: column;
				gap: 8px;
				position: relative;
				z-index: 1;

				label {
					font-size: 14px;
					font-weight: 500;
					color: var(--neutral-600);
				}

				// Ensure InputSearch components work properly
				:deep(.input-search) {
					width: 100%;

					.content .input {
						background: white;
						/* border: 1px solid var(--neutral-300); */

						&:focus {
							/* border-color: #667eea; */
							/* box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1); */
						}
					}
				}

				// Ensure dropdown appears above other elements
				:deep(.dropdown) {
					z-index: 1000;
				}
			}
		}
	}
}

.error-message {
	margin: 32px auto;
	padding: 8px;
	background: rgba(220, 53, 69, 0.1);
	border: 1px solid rgba(220, 53, 69, 0.2);
	border-radius: 12px;
	color: #dc3545;
	display: flex;
	align-items: center;
	gap: 8px;
	position: relative;
    font-size: 14px;

	& :deep(svg path) {
		fill: rgba(220, 53, 69, 0.2);
		stroke: #dc3545;
	}

	.error-dismiss {
		background: none;
		border: none;
		padding: 2px;
		margin-left: auto;
		cursor: pointer;
		transition: all 0.2s ease;
		display: flex;
		align-items: center;
		justify-content: center;

		& :deep(rect) {
			fill: var(--neutral-900);
		}

		& :deep(path) {
			stroke: var(--white);
		}
	}
}

// Error message transition styles
.error-fade-enter-active {
	transition: all 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.error-fade-leave-active {
	transition: all 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.error-fade-enter-from {
	opacity: 0;
	transform: scale(0.8) translateY(-10px);
	filter: blur(10px);
}

.error-fade-leave-to {
	opacity: 0;
	transform: scale(0.9) translateY(-5px);
	filter: blur(10px);
}

.error-fade-enter-to,
.error-fade-leave-from {
	opacity: 1;
	transform: scale(1) translateY(0);
	filter: blur(0);
}

// Container item transition styles
.container-item-enter-active {
	transition: all 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.container-item-leave-active {
	transition: all 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.container-item-enter-from {
	opacity: 0;
	transform: translateY(20px);
	filter: blur(10px);
}

.container-item-leave-to {
	opacity: 0;
	transform: translateY(-10px);
	filter: blur(10px);
}

.container-item-move {
	transition: transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.debug-preview {
	margin: 24px auto;
	padding: 16px 24px;
	background: #fff;
	border-radius: 8px;
	border: 1px solid var(--neutral-300);

	.debug-content {
		h3 {
			font-family: var(--font-libre);
			font-size: 20px;
			color: var(--headline-color);
			margin-bottom: 16px;
		}

		.debug-grid {
			display: grid;
			grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
			gap: 12px;

			.debug-item {
				display: flex;
				align-items: center;
				gap: 8px;
				font-size: 14px;
				color: var(--neutral-700);

				strong {
					font-weight: 600;
					color: var(--neutral-800);
				}
			}
		}
	}
}

.loading-state {
	margin: 0 auto;
	padding: 40px 24px;

	.loading-header {
		text-align: center;
		margin-bottom: 32px;

		h2 {
			font-family: var(--font-libre);
			font-size: 24px;
			color: var(--headline-color);
			margin-bottom: 8px;
		}

		p {
			color: var(--body-color);
			font-size: 16px;
		}
	}

	.skeleton-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
		gap: 24px;

		@media (max-width: 768px) {
			grid-template-columns: 1fr;
		}
	}
}

.search-results {
	margin: 0 auto;
	padding: 40px 24px;

	.results-header {
		margin-bottom: 32px;
		text-align: center;

		h2 {
			font-family: var(--font-libre);
			font-size: 24px;
			color: var(--headline-color);
			margin-bottom: 8px;
		}

		p {
			color: var(--neutral-600);
			font-size: 14px;
		}
	}

	.hotels-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
		gap: 24px;

		@media (max-width: 768px) {
			grid-template-columns: 1fr;
		}
	}
}

.no-results {
	margin: 60px auto;
	text-align: center;
	padding: 0 24px;

	h3 {
		color: var(--headline-color);
		margin: 16px 0 12px;
		font-size: 24px;
	}

	p {
		color: var(--neutral-600);
		margin-bottom: 8px;
		line-height: 1.5;
	}

	.suggestion {
		font-weight: 500;
		color: var(--neutral-700);
	}
}

@media (max-width: 768px) {
	.hotel-search-page {
		.search-header {
			padding: 40px 16px 32px;
		}
	}

	.search-results {
		padding: 32px 16px;
	}

	.error-message {
		margin: 16px;
	}
}
</style>
