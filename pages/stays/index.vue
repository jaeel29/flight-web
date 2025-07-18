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
						<div class="results-info">
							<h2>{{ visibleHotelsCount }} Hotels Found in {{ searchParams.cityName }}</h2>
							<p class="results-note">Showing {{ visibleHotelsCount }} of {{ hotels.length }} hotels with available prices</p>
						</div>

						<!-- View Toggle -->
						<div class="view-toggle" ref="viewToggleRef">
							<div
								class="view-toggle-indicator"
								:style="viewToggleBackgroundStyle"
							></div>
							<button
								@click="toggleView('list')"
								:class="['view-toggle-btn', { active: currentView === 'list' }]"
							>
								Cards
							</button>
							<button
								@click="toggleView('map')"
								:class="['view-toggle-btn', { active: currentView === 'map' }]"
							>
								Map
							</button>
						</div>
					</div>

					<!-- List View -->
					<div v-if="currentView === 'list'" class="hotels-grid">
						<HotelCard
							v-for="hotel in hotels"
							:key="hotel.id"
							:hotel="hotel"
							:search-params="{
								checkin: searchParams.checkin,
								checkout: searchParams.checkout,
								adults: searchParams.adults,
								currency: 'USD',
								guestNationality: 'US',
								countryCode: resolvedCountryCode,
								city: searchParams.cityName
							}"
							@view-details="viewHotelDetails"
							@hotel-hidden="handleHotelHidden"
						/>
					</div>

					<!-- Map View -->
					<div v-if="currentView === 'map'" class="hotels-map">
						<!-- Debug info -->
						<!-- <div v-if="hotels.length > 0" class="debug-info" style="background: #f0f0f0; padding: 10px; margin-bottom: 10px;">
							<p><strong>Debug Info:</strong></p>
							<p>Total hotels: {{ hotels.length }}</p>
							<p>First hotel: {{ hotels[0]?.name }} ({{ hotels[0]?.latitude }}, {{ hotels[0]?.longitude }})</p>
							<p>Sample hotel data: {{ JSON.stringify(hotels[0], null, 2) }}</p>
						</div> -->

						<ClientOnly>
							<HotelMapView
								:hotels="hotels"
								:selected-hotel-id="selectedHotelId"
								@hotel-selected="handleHotelSelected"
								@view-details="handleViewDetails"
							/>
							<template #fallback>
								<div class="map-loading">
									<div class="loading-spinner"></div>
									<p>Loading map...</p>
								</div>
							</template>
						</ClientOnly>
					</div>
				</div>

				<!-- No Results -->
				<div v-if="searchCompleted && (hotels.length === 0 || visibleHotelsCount === 0) && !isLoading" key="no-results" class="no-results">
					<Icon name="icons:search" size="48" />
					<h3 v-if="hotels.length === 0">No hotels found</h3>
					<h3 v-else>No hotels with available prices</h3>
					<p v-if="hotels.length === 0">Try searching for a different city or check your spelling.</p>
					<p v-else>All hotels found for this search don't have available prices for the selected dates. Try different dates or search criteria.</p>
					<p class="suggestion">Popular destinations: New York, London, Paris, Tokyo</p>
				</div>
			</TransitionGroup>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted, onUnmounted, nextTick, watch, computed } from 'vue';
import { useHead, useRouter, useRoute } from '#imports';
import { useHotels } from '~/composables/useHotels';
import type { HotelSearchParams, Hotel } from '~/composables/useHotels';
import type { PassengersType } from '~/types/search';
import Button from '~/components/button.vue';
import HotelCard from '~/components/hotelCard.vue';
import HotelCardSkeleton from '~/components/hotelCardSkeleton.vue';
import HotelMapView from '~/components/HotelMapView.vue';

// SEO and meta
useHead({
	title: 'Search Hotels - Find Your Perfect Stay',
	meta: [{ name: 'description', content: 'Search and discover hotels worldwide with liteAPI.' }],
});

// Composables
const { searchHotels: searchHotelsAPI } = useHotels();
const router = useRouter();
const route = useRoute();

// Reactive state
const isLoading = ref(false);
const error = ref('');
const hotels = ref<Hotel[]>([]);
const hiddenHotels = ref<Set<string>>(new Set());
const searchCompleted = ref(false);
const resolvedCountryCode = ref<string>('');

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

// View toggle state
const currentView = ref<'list' | 'map'>('list');
const selectedHotelId = ref<string | null>(null);
const viewToggleRef = ref<HTMLElement | null>(null);

// View toggle background styling
const viewToggleBackgroundStyle = ref({
	transform: 'translateX(0px)',
	width: '0px',
	height: '0px',
	opacity: '1'
});

// Computed property for visible hotels count
const visibleHotelsCount = computed(() => {
	return hotels.value.length - hiddenHotels.value.size;
});

// Handler for when a hotel gets hidden
const handleHotelHidden = (hotelId: string) => {
	hiddenHotels.value.add(hotelId);
	console.log(`Hotel ${hotelId} hidden due to no price. Visible hotels: ${visibleHotelsCount.value}`);
};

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

	// Update searchParams with the parsed dates
	searchParams.checkin = checkin;
	searchParams.checkout = checkout;

	// Prepare search parameters for the new API
	const searchData = {
		cityName: searchParams.cityName,
		checkin,
		checkout,
		adults: passengers.value.adults || 2,
		currency: 'USD',
		guestNationality: 'US',
		limit: 20, // Limit to 20 hotels for better performance
	};

	console.log('✅ Frontend: Search data prepared:', JSON.stringify(searchData, null, 2));
	isLoading.value = true;
	error.value = '';
	searchCompleted.value = false;
	hiddenHotels.value.clear();

	try {
		console.log('🔍 Frontend: Calling searchHotelsAPI with:', searchData);
		const response = await searchHotelsAPI(searchData);
		console.log('📦 Frontend: Search response received:', response);
		console.log('🏨 Frontend: Hotels count:', response.data?.length || 0);

		hotels.value = response.data || [];
		// Store the countryCode from the response for use in hotel rates
		if (response.searchParams?.countryCode) {
			resolvedCountryCode.value = response.searchParams.countryCode;
		}
		searchCompleted.value = true;

		console.log('✅ Frontend: Search completed successfully');

		// Update the URL with search parameters for back navigation
		updateSearchUrl();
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
	// Pass search parameters to hotel details page for room rates
	const query = {
		checkin: searchParams.checkin,
		checkout: searchParams.checkout,
		adults: searchParams.adults.toString(),
		currency: 'USD',
		guestNationality: 'US',
		countryCode: resolvedCountryCode.value || '',
		city: searchParams.cityName || ''
	};

	router.push({
		path: `/stays/${hotelId}`,
		query
	});
};

// Clear error function
const clearError = () => {
	error.value = '';
};

// Get active view toggle index
const getActiveViewToggleIndex = () => {
	return currentView.value === 'list' ? 0 : 1;
};

// Update view toggle indicator position
const updateViewToggleIndicator = () => {
	nextTick(() => {
		const container = viewToggleRef.value;
		if (!container) {
			console.warn('View toggle container not found');
			return;
		}

		const toggleButtons = container.querySelectorAll('.view-toggle-btn');
		const activeIndex = getActiveViewToggleIndex();
		const activeButton = toggleButtons[activeIndex] as HTMLElement;

		if (!activeButton) {
			console.warn('No active view toggle button found for index:', activeIndex);
			return;
		}

		const containerRect = container.getBoundingClientRect();
		const buttonRect = activeButton.getBoundingClientRect();

		// Calculate position accounting for container padding (4px)
		const translateX = buttonRect.left - containerRect.left - 4;
		const width = buttonRect.width;
		const height = buttonRect.height;

		viewToggleBackgroundStyle.value = {
			transform: `translateX(${translateX}px)`,
			width: `${width}px`,
			height: `${height}px`,
			opacity: '1'
		};
	});
};

// View toggle functions
const toggleView = (view: 'list' | 'map') => {
	currentView.value = view;
	updateViewToggleIndicator();
	if (view === 'map') {
		console.log('Switching to map view');
		console.log('Hotels data:', hotels.value.length);
		console.log('Hotels sample:', hotels.value.slice(0, 3));
	}
};

// Handle hotel selection from map
const handleHotelSelected = (hotelId: string | null) => {
	selectedHotelId.value = hotelId;
};

// Handle view hotel details
const handleViewDetails = (hotel: Hotel) => {
	viewHotelDetails(hotel.id);
};

// No need for image error handler since it's in the component

// Restore search state from query parameters
const restoreSearchState = () => {
	const query = route.query;

	console.log('🔄 Restoring search state from query:', query);

	// Restore city name
	if (query.city) {
		searchParams.cityName = query.city as string;
	}

	// Restore dates
	if (query.checkin && query.checkout) {
		const checkin = query.checkin as string;
		const checkout = query.checkout as string;
		dateRange.value = `${checkin} → ${checkout}`;
		searchParams.checkin = checkin;
		searchParams.checkout = checkout;
	}

	// Restore adults count
	if (query.adults) {
		const adults = parseInt(query.adults as string) || 2;
		searchParams.adults = adults;
		passengers.value.adults = adults;
	}

	// Store country code if available
	if (query.countryCode) {
		resolvedCountryCode.value = query.countryCode as string;
	}

	// If we have the minimum required parameters, automatically search
	if (searchParams.cityName && searchParams.checkin && searchParams.checkout) {
		console.log('✅ Auto-searching with restored parameters');
		handleSearch();
	}
};

// Update search function to also update the URL
const updateSearchUrl = () => {
	const query = {
		...route.query,
		city: searchParams.cityName,
		checkin: searchParams.checkin,
		checkout: searchParams.checkout,
		adults: searchParams.adults.toString(),
		currency: 'USD',
		guestNationality: 'US',
		countryCode: resolvedCountryCode.value
	};

	// Update the URL without navigating
	router.replace({ query });
};

// Watch for currentView changes to update indicator
watch(currentView, () => {
	updateViewToggleIndicator();
});

// Initialize with example search
onMounted(() => {
	// First try to restore search state from query parameters
	restoreSearchState();

	// If no search state was restored, set default dates
	if (!dateRange.value) {
		setDefaultDates();
	}

	// Initialize view toggle indicator after DOM is ready
	const initializeViewToggleIndicator = () => {
		if (viewToggleRef.value) {
			updateViewToggleIndicator();
		} else {
			setTimeout(initializeViewToggleIndicator, 50);
		}
	};

	nextTick(() => {
		setTimeout(initializeViewToggleIndicator, 100);
	});

	// Update view toggle indicator on window resize
	window.addEventListener('resize', updateViewToggleIndicator);
});

// Cleanup on unmount
onUnmounted(() => {
	window.removeEventListener('resize', updateViewToggleIndicator);
});
</script>

<style scoped lang="scss">
.hotel-search-page {
	min-height: 100vh;

	.container {
		max-width: 1200px;
		margin: 0 auto;
		padding: 0 24px;
        transition: all 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);

		@media (max-width: $br-tablet) {
			padding: 0 12px;
		}

		@media (max-width: $br-mobile) {
			padding: 0 8px;
		}
	}
}

.search-header {
	background-color: var(--white);
	border-radius: 32px;
	min-height: 400px;
	display: flex;
	flex-direction: column;
	justify-content: center;
	align-items: center;
	transition: all 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);

	@media (max-width: $br-tablet) {
		margin: 16px 0;
		padding: 40px 20px 32px;
		min-height: 350px;
		border-radius: 24px;
	}

	@media (max-width: $br-mobile) {
		margin: 12px 0;
		padding: 32px 16px 24px;
		min-height: 300px;
		border-radius: 20px;
	}

	.header-content {
		max-width: 1200px;
		margin: 0 auto;
		text-align: center;
		margin-bottom: 40px;

		@media (max-width: $br-tablet) {
			margin-bottom: 32px;
		}

		@media (max-width: $br-mobile) {
			margin-bottom: 24px;
		}

		h1 {
			font-family: var(--font-libre);
			font-size: 36px;
			font-weight: 700;
			color: var(--headline-color);
			margin-bottom: 12px;

			@media (max-width: $br-tablet) {
				font-size: 32px;
				margin-bottom: 10px;
			}

			@media (max-width: $br-mobile) {
				font-size: 28px;
				margin-bottom: 8px;
			}
		}

		p {
			font-size: 16px;
			opacity: 0.9;
			margin: 0;
			color: var(--body-color);

			@media (max-width: $br-tablet) {
				font-size: 15px;
			}

			@media (max-width: $br-mobile) {
				font-size: 14px;
			}
		}
	}

	.search-form {
		max-width: 1200px;
		margin: 0 auto;
		z-index: 10;
		width: 100%;

		@media (max-width: $br-tablet) {
			padding: 16px;
		}

		@media (max-width: $br-mobile) {
			padding: 12px;
		}

		.search-inputs {
			position: relative;
			z-index: 0;
			display: grid;
			grid-template-columns: 2fr 1.5fr 1fr auto;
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
					 rgba(0, 135, 190, 0.8) 15%,
					 rgba(0, 120, 200, 0.8) 30%,
					 rgba(0, 140, 185, 0.8) 45%,
					 rgba(0, 160, 170, 0.8) 55%,
					 rgba(0, 180, 150, 0.8) 65%,
					 rgba(0, 190, 135, 0.8) 75%,
					 rgba(0, 200, 120, 0.8) 85%,
					 rgba(15, 210, 130, 0.8) 95%,
					 rgba(30, 220, 140, 0.8) 100%
				);
				border-radius: 20px;
				filter: blur(20px);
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

			@media (max-width: $br-desktop) {
				grid-template-columns: 1fr 1fr;
				gap: 16px;
				padding: 20px;
			}

			@media (max-width: $br-tablet) {
				grid-template-columns: 1fr;
				gap: 16px;
				padding: 20px;
			}

			@media (max-width: $br-mobile) {
				grid-template-columns: 1fr;
				gap: 12px;
				padding: 16px;

				&::before {
					top: 0px;
					left: 0px;
				}
			}

			.input-group {
				display: flex;
				flex-direction: column;
				gap: 8px;
				position: relative;
				z-index: 1;

				@media (max-width: $br-mobile) {
					gap: 6px;
				}

				label {
					font-size: 14px;
					font-weight: 500;
					color: var(--neutral-600);

					@media (max-width: $br-mobile) {
						font-size: 13px;
					}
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

			// Style the search button for better mobile experience
			:deep(.btn) {
				@media (max-width: $br-desktop) {
					grid-column: 1 / -1;
					justify-self: center;
					min-width: 200px;
					max-width: 300px;
				}

				@media (max-width: $br-mobile) {
					width: 100%;
					max-width: none;
				}
			}
		}
	}
}

.error-message {
	margin: 32px auto;
	padding: 16px;
	background: rgba(220, 53, 69, 0.1);
	border: 1px solid rgba(220, 53, 69, 0.2);
	border-radius: 12px;
	color: #dc3545;
	display: flex;
	align-items: center;
	gap: 8px;
	position: relative;
    font-size: 14px;

	@media (max-width: $br-tablet) {
		margin: 24px auto;
		padding: 12px;
		font-size: 13px;
	}

	@media (max-width: $br-mobile) {
		margin: 16px auto;
		padding: 12px;
		font-size: 13px;
		align-items: flex-start;
		gap: 6px;
	}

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
		flex-shrink: 0;

		@media (max-width: $br-mobile) {
			padding: 4px;
		}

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

.loading-state {
	margin: 0 auto;
	padding: 40px 24px;

	@media (max-width: $br-tablet) {
		padding: 32px 20px;
	}

	@media (max-width: $br-mobile) {
		padding: 24px 16px;
	}

	.loading-header {
		text-align: center;
		margin-bottom: 32px;

		@media (max-width: $br-tablet) {
			margin-bottom: 24px;
		}

		@media (max-width: $br-mobile) {
			margin-bottom: 20px;
		}

		h2 {
			font-family: var(--font-libre);
			font-size: 24px;
			color: var(--headline-color);
			margin-bottom: 8px;

			@media (max-width: $br-tablet) {
				font-size: 22px;
			}

			@media (max-width: $br-mobile) {
				font-size: 20px;
			}
		}

		p {
			color: var(--body-color);
			font-size: 16px;

			@media (max-width: $br-tablet) {
				font-size: 15px;
			}

			@media (max-width: $br-mobile) {
				font-size: 14px;
			}
		}
	}

	.skeleton-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
		gap: 24px;

		@media (max-width: $br-tablet) {
			grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
			gap: 20px;
		}

		@media (max-width: $br-mobile) {
			grid-template-columns: 1fr;
			gap: 16px;
		}
	}
}

.search-results {
	margin: 0 auto;

	@media (max-width: $br-tablet) {
		padding: 32px 20px;
	}

	@media (max-width: $br-mobile) {
		padding: 24px 16px;
	}

	.results-header {
		margin-bottom: 32px;
		display: flex;
		justify-content: space-between;
		align-items: flex-start;

		@media (max-width: $br-tablet) {
			flex-direction: column;
			gap: 20px;
			align-items: center;
			text-align: center;
			margin-bottom: 24px;
		}

		@media (max-width: $br-mobile) {
			gap: 16px;
			margin-bottom: 20px;
		}

		.results-info {
			text-align: left;

			@media (max-width: $br-tablet) {
				text-align: center;
			}

			h2 {
				font-family: var(--font-libre);
				font-size: 24px;
				color: var(--headline-color);
				margin-bottom: 8px;

				@media (max-width: $br-tablet) {
					font-size: 22px;
				}

				@media (max-width: $br-mobile) {
					font-size: 20px;
					margin-bottom: 6px;
				}
			}

			p {
				color: var(--neutral-600);
				font-size: 14px;

				@media (max-width: $br-mobile) {
					font-size: 13px;
				}
			}

			.results-note {
				color: var(--neutral-500);
				font-size: 13px;
				font-style: italic;

				@media (max-width: $br-mobile) {
					font-size: 12px;
				}
			}
		}

		.view-toggle {
			display: flex;
			align-items: center;
			gap: 4px;
			position: relative;
			border: 1px solid var(--neutral-200);
			padding: 4px;
			border-radius: 50px;
			align-self: center;

			@media (max-width: $br-tablet) {
				align-self: center;
			}

			@media (max-width: $br-mobile) {
				width: 100%;
				max-width: 280px;
			}

			.view-toggle-indicator {
				position: absolute;
				top: 4px;
				left: 4px;
				background: var(--primary-500);
				border-radius: 50px;
				transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
				z-index: 1;
				pointer-events: none;
				transform-origin: left top;

				&::before {
					content: '';
					position: absolute;
					top: 0;
					left: 0;
					right: 0;
					bottom: 0;
					border-radius: 50px;
				}
			}

			.view-toggle-btn {
				display: flex;
				align-items: center;
				gap: 8px;
				padding: 8px 16px;
				background: none;
				border: none;
				border-radius: 50px;
				cursor: pointer;
				font-size: 14px;
				font-weight: 500;
				color: var(--body-color);
				transition: all 0.3s ease;
				position: relative;
				z-index: 2;

				@media (max-width: $br-mobile) {
					flex: 1;
					justify-content: center;
					font-size: 13px;
					padding: 10px 16px;
				}

				&:hover:not(.active) {
					color: var(--headline-color);
				}

				&.active {
					color: var(--white);
				}

				svg {
					width: 16px;
					height: 16px;

					@media (max-width: $br-mobile) {
						width: 14px;
						height: 14px;
					}
				}
			}
		}
	}

	.hotels-grid {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 24px;

		@media (max-width: $br-tablet) {
			grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
			gap: 20px;
		}

		@media (max-width: $br-mobile) {
			grid-template-columns: 1fr;
			gap: 16px;
		}
	}

	.hotels-map {
		height: 800px;
		margin-top: 24px;
		border-radius: 16px;
		overflow: hidden;

		@media (max-width: $br-tablet) {
			height: 600px;
			margin-top: 20px;
			border-radius: 12px;
		}

		@media (max-width: $br-mobile) {
			height: 400px;
			margin-top: 16px;
			border-radius: 8px;
		}

		.map-loading {
			display: flex;
			flex-direction: column;
			align-items: center;
			justify-content: center;
			height: 100%;
			background: var(--neutral-100);
			color: var(--body-color);

			.loading-spinner {
				width: 24px;
				height: 24px;
				border: 2px solid var(--neutral-300);
				border-top: 2px solid var(--primary-500);
				border-radius: 50%;
				animation: spin 1s linear infinite;
				margin-bottom: 12px;

				@media (max-width: $br-mobile) {
					width: 20px;
					height: 20px;
				}
			}

			@keyframes spin {
				0% { transform: rotate(0deg); }
				100% { transform: rotate(360deg); }
			}
		}
	}
}

.no-results {
	margin: 60px auto;
	text-align: center;
	padding: 0 24px;

	@media (max-width: $br-tablet) {
		margin: 48px auto;
		padding: 0 20px;
	}

	@media (max-width: $br-mobile) {
		margin: 32px auto;
		padding: 0 16px;
	}

	h3 {
		color: var(--headline-color);
		margin: 16px 0 12px;
		font-size: 24px;

		@media (max-width: $br-tablet) {
			font-size: 22px;
		}

		@media (max-width: $br-mobile) {
			font-size: 20px;
			margin: 12px 0 8px;
		}
	}

	p {
		color: var(--neutral-600);
		margin-bottom: 8px;
		line-height: 1.5;

		@media (max-width: $br-mobile) {
			font-size: 14px;
			margin-bottom: 6px;
		}
	}

	.suggestion {
		font-weight: 500;
		color: var(--neutral-700);

		@media (max-width: $br-mobile) {
			font-size: 14px;
		}
	}
}

// Additional responsive improvements
@media (max-width: $br-mobile) {
	.search-header {
		.search-form {
			.search-inputs {
				// Ensure all inputs stack vertically on mobile
				display: flex;
				flex-direction: column;
				gap: 16px;

				.input-group {
					width: 100%;
				}
			}
		}
	}
}
</style>

