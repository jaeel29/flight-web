<template>
	<div class="search-page">
		<!-- Error Section -->
		<div v-if="error" class="error-display-section">
			<div class="error-content-container">
				<div class="error-message-card">
					<Icon name="icons:cancel" mode="svg" size="24" />
					{{ error }}
					<Icon name="icons:close" mode="svg" size="20" class="error-dismiss-button" @click="clearError" />
				</div>
			</div>
		</div>

		<!-- Loading Section -->
		<div v-if="isLoading" class="loading-section">
			<AnimatedLogo :auto-start="true" :duration="2000" :loop="true" class="color-primary size-xl" />
		</div>

		<!-- Search Results Section -->
		<div v-else-if="!isLoading && hotels?.data && hotels.data.length > 0" class="search-results-section">
			<div class="search-results-container">
				<div class="search-results-content">
					<div class="results-header-section">
						<div class="results-summary-info">
							<h2>
								{{ visibleHotelsCount }} {{ visibleHotelsCount === 1 ? 'Hotel' : 'Hotels' }} Found in
								{{ searchParams.cityName }}
							</h2>
							<p class="results-status-note" v-if="!isRatesLoading">
								Showing {{ visibleHotelsCount }} of {{ hotels?.data?.length || 0 }}
								{{ visibleHotelsCount === 1 ? 'hotel' : 'hotels' }} with available prices
							</p>
							<p class="results-status-note" v-else>
								🔍 Loading prices for {{ hotels?.data?.length || 0 }}
								{{ (hotels?.data?.length || 0) === 1 ? 'hotel' : 'hotels' }}...
							</p>
						</div>

						<div class="results-control-panel">
							<!-- Filters Button -->
							<button @click="openFilters" class="filters-toggle-button">
								<Icon name="lucide:sliders-horizontal" size="18" />
								Filters
							</button>

							<!-- View Toggle -->
							<div class="view-switch-container" ref="viewToggleRef">
								<div class="view-switch-indicator" :style="viewToggleBackgroundStyle"></div>
								<button @click="toggleView('list')" :class="['view-switch-button', { active: currentView === 'list' }]">
									Cards
								</button>
								<button @click="toggleView('map')" :class="['view-switch-button', { active: currentView === 'map' }]">
									Map
								</button>
							</div>
						</div>
					</div>

					<!-- List View -->
					<div v-if="currentView === 'list'" class="hotels-grid-container">
						<HotelCard
							v-for="hotel in hotelsWithPrices"
							:key="hotel.id"
							:hotel="hotel"
							:search-params="{
								checkin: searchParams.checkin,
								checkout: searchParams.checkout,
								adults: searchParams.adults,
								currency: 'USD',
								guestNationality: 'US',
								countryCode: resolvedCountryCode,
								city: searchParams.cityName,
							}"
							:get-offer-retail-rate="hotelRatesComposable.getOfferRetailRate"
							:get-suggested-selling-price="hotelRatesComposable.getSuggestedSellingPrice"
							:get-offer-initial-price="hotelRatesComposable.getOfferInitialPrice"
							:hotel-rate-data="getHotelRateData(hotel.id)"
							@view-details="viewHotelDetails"
							@hotel-hidden="handleHotelHidden"
						/>
					</div>

					<!-- Map View -->
					<div v-if="currentView === 'map'" class="hotels-map-container">
						<ClientOnly>
							<HotelMapView
								:hotels="hotelsWithPrices || []"
								:selected-hotel-id="selectedHotelId"
								:get-offer-retail-rate="hotelRatesComposable.getOfferRetailRate"
								:get-suggested-selling-price="hotelRatesComposable.getSuggestedSellingPrice"
								:get-offer-initial-price="hotelRatesComposable.getOfferInitialPrice"
								:hotel-rates-data="hotelRatesData"
								@hotel-selected="handleHotelSelected"
								@view-details="handleViewDetails"
							/>
							<template #fallback>
								<div class="map-loading-state">
									<div class="loading-spinner"></div>
									<p>Loading map...</p>
								</div>
							</template>
						</ClientOnly>
					</div>
				</div>
			</div>
		</div>

		<!-- No Results Section -->
		<div v-if="searchCompleted && visibleHotelsCount === 0 && !isLoading" class="no-results-display-section">
			<div class="no-results-content-container">
				<Icon name="lucide:search" size="48" />
				<h3 v-if="hotels?.data?.length === 0">No hotels found</h3>
				<h3 v-else>No hotels with available prices</h3>
				<p v-if="hotels?.data?.length === 0">Try searching for a different city or check your spelling.</p>
				<p v-else>
					Hotels were found for this search but none have available prices for the selected dates. Try different dates or
					search criteria.
				</p>
				<Button @click="goBackToSearch" variant="primary" size="medium" label="Search Again">
					<Icon name="icons:search" size="20" />
					Search Again
				</Button>
			</div>
		</div>

		<!-- Filters Modal -->
		<HotelFilters v-model="showFilters" :results-count="visibleHotelsCount" @apply-filters="handleFiltersApplied" />
	</div>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted, onUnmounted, nextTick, watch, computed } from 'vue';
import { useHead, useRouter, useRoute } from 'nuxt/app';
import type { HotelListParams, HotelData } from '~/types/liteAPI/hotel-data/hotels/hotels-list';
import type { HotelRatesParams } from '~/types/liteAPI/rates/hotels-rates';
import HotelCard from '~/components/hotel/hotelCard.vue';
import HotelMapView from '~/components/hotel/HotelMapView.vue';
import HotelFilters from '~/components/hotel/HotelFilters.vue';
import LoadingPage from '~/components/shared/loading-page.vue.vue';
import Button from '~/components/ui/button.vue';
import { useHotelsList } from '~/composables/liteapi/data/hotels/useHotelsList';
import { useManualHotelRates } from '~/composables/liteapi/rates/useHotelRates';
import AnimatedLogo from '~/components/shared/AnimatedLogo.vue';

definePageMeta({
	layout: 'search-layout',
});

// SEO and meta
useHead({
	title: 'Hotel Search Results - Find Your Perfect Stay',
	meta: [{ name: 'description', content: 'Browse hotel search results and find your perfect accommodation.' }],
});

// Composables
const router = useRouter();
const route = useRoute();
const { setHeaderHidden } = useHideHeader();

// Reactive state
const isLoading = ref(true);
const error = ref('');
const hotels = ref<{ data: HotelData[] } | null>(null);
const searchCompleted = ref(false);
const resolvedCountryCode = ref<string>('');

// Hotel rates state
const isRatesLoading = ref(false);
const ratesError = ref('');
const hotelRatesData = ref<Map<string, any>>(new Map()); // Store raw hotel rate data instead of extracted prices

// Search parameters
const searchParams = reactive({
	cityName: '',
	checkin: '',
	checkout: '',
	adults: 2,
	placeId: '',
});

// View toggle state
const currentView = ref<'list' | 'map'>('list');
const selectedHotelId = ref<string | null>(null);
const viewToggleRef = ref<HTMLElement | null>(null);

// Filters state
const showFilters = ref(false);
const appliedFilters = ref<any>(null);


// View toggle background styling
const viewToggleBackgroundStyle = ref({
	transform: 'translateX(0px)',
	width: '0px',
	height: '0px',
	opacity: '1',
});

// Sync local loading state with global loading state for layout
watch(isLoading, (newValue) => {
	setHeaderHidden(newValue);
}, { immediate: true });

// Computed property for hotels with available prices
const hotelsWithPrices = computed(() => {
	if (!hotels.value?.data) return [];

	return hotels.value.data.filter((hotel) => {
		const hasPrice = hotelRatesData.value.has(hotel.id);
		return hasPrice;
	});
});

// Computed property for visible hotels count (only hotels with available prices)
const visibleHotelsCount = computed(() => {
	return hotelsWithPrices.value.length;
});

// Handler for when a hotel gets hidden (no longer needed since we filter by price)
const handleHotelHidden = (hotelId: string) => {
	console.log(`Hotel ${hotelId} would have been hidden due to no price`);
};

// Use the composables
const { searchHotels } = useHotelsList();
const hotelRatesComposable = useManualHotelRates();

// Function to get raw hotel rate data for a specific hotel
const getHotelRateData = (hotelId: string) => {
	return hotelRatesData.value.get(hotelId) || null;
};

// Function to fetch rates for all hotels
const fetchHotelRates = async () => {
	if (!hotels.value?.data?.length || !searchParams.checkin || !searchParams.checkout) {
		console.log('⚠️ Cannot fetch rates: missing hotels or dates');
		return;
	}

	console.log('🔍 Fetching rates for', hotels.value.data.length, 'hotels');
	isRatesLoading.value = true;
	ratesError.value = '';

	try {
		// Create hotel IDs array from the hotel list
		const hotelIds = hotels.value.data.map((hotel) => hotel.id);

		// Create rates request parameters
		const ratesParams: HotelRatesParams = {
			currency: 'USD',
			guestNationality: 'US',
			checkin: searchParams.checkin,
			checkout: searchParams.checkout,
			occupancies: [{ adults: searchParams.adults }],
			hotelIds: hotelIds,
		};

		console.log('📋 Rates request params:', ratesParams);

		// Update the composable's search params and fetch rates
		hotelRatesComposable.updateSearchParams(ratesParams);
		await hotelRatesComposable.searchHotels();

		// Process the rates response
		if (hotelRatesComposable.data.value?.data) {
			const ratesData = hotelRatesComposable.data.value.data;
			console.log('✅ Received rates for', ratesData.length, 'hotels');

			// Clear previous prices
			hotelRatesData.value.clear();

			// Extract minimum prices for each hotel
			ratesData.forEach((hotelRate) => {
				const retailRate = hotelRatesComposable.getOfferRetailRate(hotelRate);
				const suggestedRate = hotelRatesComposable.getSuggestedSellingPrice(hotelRate);

				if (retailRate) {
					// Store the raw hotel rate data for the component to process
					hotelRatesData.value.set(hotelRate.hotelId, hotelRate);
					console.log(
						'💰 Prices for hotel',
						hotelRate.hotelId,
						'- Retail:',
						retailRate.amount,
						'- Suggested:',
						suggestedRate?.amount || 'N/A'
					);
				}
			});

			console.log('📊 Total hotels with prices:', hotelRatesData.value.size);
		}
	} catch (err: any) {
		console.error('❌ Error fetching hotel rates:', err);
		ratesError.value = err.message || 'Failed to fetch hotel rates';
	} finally {
		isRatesLoading.value = false;
	}
};

// Search function
const performSearch = async () => {
	if (
		(!searchParams.cityName || searchParams.cityName.trim() === '') &&
		(!searchParams.placeId || searchParams.placeId.trim() === '')
	) {
		error.value = 'Please enter a city name or provide a place ID';
		return;
	}

	if (!searchParams.checkin || !searchParams.checkout) {
		error.value = 'Please select check-in and check-out dates';
		return;
	}

	isLoading.value = true;
	error.value = '';
	searchCompleted.value = false;


	try {
		// Create search data with placeId for the hotels list API
		const searchData: HotelListParams = {
			placeId: searchParams.placeId,
		};

		console.log('🔍 Searching hotels with placeID:', searchData);
		const response = await searchHotels(searchData);
		console.log('📦 Hotels API response received:', response);

		// Handle LiteAPI response directly
		if (response && response.data && Array.isArray(response.data)) {
			console.log('🏨 Found hotels:', response.data.length);
			hotels.value = { data: response.data };

			// Set default country code if not available
			if (!resolvedCountryCode.value) {
				resolvedCountryCode.value = 'US'; // Default fallback
			}

			console.log('✅ Hotels loaded successfully:', response.data.length, 'hotels');

			// Fetch rates for the hotels after getting the hotel list
			await fetchHotelRates();
		} else {
			hotels.value = { data: [] };
			console.log('❌ No hotels in response');
		}

		searchCompleted.value = true;
	} catch (err: any) {
		console.error('❌ Search error:', err);
		error.value = err.message || 'Failed to search hotels. Please try again.';
		searchCompleted.value = true;
	} finally {
		isLoading.value = false;
	}
};

// View hotel details - opens in new tab
const viewHotelDetails = (hotelId: string) => {
	// Find the hotel to get its name
	const hotel = hotels.value?.data.find((h: HotelData) => h.id === hotelId);
	const hotelName = hotel?.name
		? hotel.name
				.toLowerCase()
				.replace(/\s+/g, '-')
				.replace(/[^a-z0-9-]/g, '')
		: hotelId;

	// Get retail rate for this hotel
	const hotelRateData = getHotelRateData(hotelId);
	const retailRate = hotelRateData ? hotelRatesComposable.getOfferRetailRate(hotelRateData) : null;
	
	// Pass search parameters to hotel details page for room rates
	const queryParams = new URLSearchParams({
		id: hotelId,
		checkin: searchParams.checkin,
		checkout: searchParams.checkout,
		adults: searchParams.adults.toString(),
		currency: 'USD',
		guestNationality: 'US',
		countryCode: resolvedCountryCode.value || '',
		city: searchParams.cityName || '',
	});
	
	// Add retail rate if available
	if (retailRate && retailRate.amount) {
		queryParams.set('retailRate', retailRate.amount.toString());
		queryParams.set('retailCurrency', retailRate.currency || 'USD');
	}

	// Construct the full URL
	const hotelUrl = `/hotel/${hotelName}?${queryParams.toString()}`;

	console.log('🔗 Opening hotel details in new tab:', hotelUrl);

	// Open in new tab
	window.open(hotelUrl, '_blank', 'noopener,noreferrer');
};

// Clear error function
const clearError = () => {
	error.value = '';
};

// Go back to search function
const goBackToSearch = () => {
	router.push('/');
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

		const toggleButtons = container.querySelectorAll('.view-switch-button');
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
			opacity: '1',
		};
	});
};

// View toggle functions
const toggleView = (view: 'list' | 'map') => {
	currentView.value = view;
	updateViewToggleIndicator();
	if (view === 'map') {
		console.log('🗺️ Switching to map view');
		console.log('🏨 Hotels data count:', hotels.value?.data.length);
		console.log('📊 Hotels sample with coordinates:', hotels.value?.data.slice(0, 3).map(h => ({
			name: h.name,
			id: h.id,
			latitude: h.latitude,
			longitude: h.longitude,
			city: h.city,
			country: h.country
		})));
		console.log('💰 Hotels with prices:', hotelsWithPrices.value.length);
	}
};

// Handle hotel selection from map
const handleHotelSelected = (hotelId: string | null) => {
	selectedHotelId.value = hotelId;
};

// Handle view hotel details
const handleViewDetails = (hotel: any) => {
	viewHotelDetails(hotel.id);
};

// Filters methods
const openFilters = () => {
	showFilters.value = true;
};

const handleFiltersApplied = (filters: any) => {
	appliedFilters.value = filters;
	console.log('Filters applied:', filters);
	// Here you would implement the actual filtering logic
	// For now, we'll just log the filters
};

// Initialize search from query parameters
const initializeSearchFromQuery = () => {
	// Only run if we're on the search page
	if (route.path !== '/hotel/search') {
		return;
	}

	const query = route.query;

	console.log('🔄 Search Page: Initializing search from query:', query);

	// Restore search parameters from query (handle both old 'city' and new 'destination' parameters)
	if (query.destination) {
		searchParams.cityName = query.destination as string;
	} else if (query.city) {
		searchParams.cityName = query.city as string;
	}

	if (query.checkin && query.checkout) {
		searchParams.checkin = query.checkin as string;
		searchParams.checkout = query.checkout as string;
	}

	if (query.adults) {
		searchParams.adults = parseInt(query.adults as string) || 2;
	}

	// Store placeID if available
	if (query.placeID) {
		searchParams.placeId = query.placeID as string;
		console.log('🗺️ Search Page: Place ID received:', searchParams.placeId);
	}

	// Store children count if available
	let childrenCount = 0;
	if (query.children) {
		childrenCount = parseInt(query.children as string) || 0;
		console.log('👶 Search Page: Children count:', childrenCount);
	}

	// Store country code if available
	if (query.countryCode) {
		resolvedCountryCode.value = query.countryCode as string;
	}

	// If we have the minimum required parameters, automatically search
	if ((searchParams.cityName || searchParams.placeId) && searchParams.checkin && searchParams.checkout) {
		console.log('✅ Search Page: Auto-searching with query parameters');
		console.log('🔍 Search Page: Search params:', {
			cityName: searchParams.cityName,
			checkin: searchParams.checkin,
			checkout: searchParams.checkout,
			adults: searchParams.adults,
			children: childrenCount,
			placeID: searchParams.placeId,
			countryCode: resolvedCountryCode.value,
		});
		performSearch();
	} else {
		console.log('❌ Search Page: Missing required parameters, redirecting to home');
		console.log('🔍 Search Page: Current params:', {
			cityName: searchParams.cityName,
			checkin: searchParams.checkin,
			checkout: searchParams.checkout,
		});
		router.push('/');
	}
};

// Watch for currentView changes to update indicator
watch(currentView, () => {
	updateViewToggleIndicator();
});

// Watch for route query changes to re-run search
watch(
	() => route.query,
	(newQuery, oldQuery) => {
		// Only process if we're still on the search page
		if (route.path !== '/hotel/search') {
			return;
		}

		console.log('🔄 Search Page: Route query changed');
		console.log('🔍 Old query:', oldQuery);
		console.log('🔍 New query:', newQuery);

		// Check if important search parameters have changed (handle both old and new parameter names)
		const importantParams = ['city', 'destination', 'checkin', 'checkout', 'adults', 'children', 'placeID'];
		const hasChanged = importantParams.some((param) => newQuery[param] !== oldQuery?.[param]);

		if (hasChanged && (newQuery.destination || newQuery.city)) {
			console.log('✅ Search Page: Important parameters changed, re-initializing search');
			initializeSearchFromQuery();
		}
	},
	{ deep: true }
);

// Initialize search on mount
onMounted(() => {
	// Initialize search from query parameters
	initializeSearchFromQuery();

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
// Search page wrapper
.search-page {
	min-height: 100dvh;
	width: 100%;
}

.loading-section {
	height: calc(100dvh - 80px);
	padding: 0;
	margin: 0;
	display: flex;
	justify-content: center;
	align-items: center;
	overflow-y: hidden;
}


// Base section styling for all sections
%section-base {
	min-height: 100dvh;
	padding: 40px 0;

	@media (max-width: $br-desktop) {
		padding: 36px 0;
	}

	@media (max-width: $br-tablet) {
		padding: 32px 0;
	}

	@media (max-width: $br-tablet-sm) {
		padding: 28px 0;
	}

	@media (max-width: $br-mobile) {
		padding: 24px 0;
	}
}

// Container base styling
%container-base {
	max-width: 1200px;
	margin: 0 auto;
	padding: 0 24px;

	@media (max-width: $br-desktop) {
		padding: 0 22px;
	}

	@media (max-width: $br-tablet) {
		padding: 0 20px;
	}

	@media (max-width: $br-tablet-sm) {
		padding: 0 18px;
	}

	@media (max-width: $br-mobile) {
		padding: 0 16px;
	}
}

// Error Display Section
.error-display-section {
	@extend %section-base;

	.error-content-container {
		@extend %container-base;
	}

	.error-message-card {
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
			padding: 14px;
			font-size: 14px;
		}

		@media (max-width: $br-tablet-sm) {
			margin: 20px auto;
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

		.error-dismiss-button {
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

		@media (max-width: $br-tablet-sm) {
			padding: 14px;
			border-radius: 10px;
		}

		@media (max-width: $br-mobile) {
			padding: 12px;
			border-radius: 8px;
		}
	}
}



// Search Results Section
.search-results-section {
	@extend %section-base;
	padding: 40px 0;
	display: flex;
	flex-direction: column;

	@media (max-width: $br-desktop) {
		padding: 36px 0;
	}

	@media (max-width: $br-tablet) {
		padding: 32px 0;
	}

	@media (max-width: $br-tablet-sm) {
		padding: 28px 0;
	}

	@media (max-width: $br-mobile) {
		padding: 24px 0;
	}

	.search-results-container {
		@extend %container-base;
		flex: 1;
		width: 100%;
		display: flex;
	}

	.search-results-content {
		width: 100%;
		display: flex;
		flex-direction: column;

		.results-header-section {
			margin-bottom: 32px;
			display: flex;
			justify-content: space-between;
			align-items: flex-start;

			@media (max-width: $br-desktop) {
				gap: 24px;
				margin-bottom: 28px;
			}

			@media (max-width: $br-tablet) {
				flex-direction: column;
				gap: 20px;
				align-items: center;
				text-align: center;
				margin-bottom: 24px;
			}

			@media (max-width: $br-tablet-sm) {
				gap: 18px;
				margin-bottom: 22px;
			}

			@media (max-width: $br-mobile) {
				gap: 16px;
				margin-bottom: 20px;
			}

			.results-control-panel {
				display: flex;
				align-items: center;
				gap: 16px;

				@media (max-width: $br-tablet) {
					// flex-direction: columx§n;
					align-items: stretch;
					gap: 12px;
				}

				@media (max-width: $br-tablet-sm) {
					gap: 10px;
				}
			}

			.filters-toggle-button {
				display: flex;
				align-items: center;
				gap: 8px;
				padding: 10px 16px;
				border: 1px solid var(--neutral-200);
				border-radius: 50px;
				background: var(--white);
				color: var(--body-color);
				font-size: 14px;
				font-weight: 500;
				cursor: pointer;
				transition: all 0.2s ease;

				&:hover {
					border-color: var(--neutral-300);
					background: var(--neutral-50);
				}

				@media (max-width: $br-tablet) {
					justify-content: center;
					width: 100%;
					max-width: 220px;
					margin: 0 auto;
					padding: 12px 18px;
				}

				@media (max-width: $br-mobile) {
					max-width: 200px;
					padding: 10px 16px;
				}
			}

			.results-summary-info {
				text-align: left;

				@media (max-width: $br-tablet) {
					text-align: center;
				}

				h2 {
					font-size: 22px;
					color: var(--neutral-900);
					margin-bottom: 6px;
					font-weight: 500;

					@media (max-width: $br-desktop) {
						font-size: 21px;
					}

					@media (max-width: $br-tablet) {
						font-size: 20px;
					}

					@media (max-width: $br-tablet-sm) {
						font-size: 19px;
					}

					@media (max-width: $br-mobile) {
						font-size: 18px;
						margin-bottom: 4px;
					}
				}

				p {
					color: var(--neutral-700);
					font-size: 13px;

					@media (max-width: $br-tablet-sm) {
						font-size: 13px;
					}

					@media (max-width: $br-mobile) {
						font-size: 12px;
					}
				}

				.results-status-note {

					@media (max-width: $br-mobile) {
						font-size: 12px;
					}
				}
			}

			.view-switch-container {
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

				@media (max-width: $br-tablet-sm) {
					width: 100%;
					max-width: 300px;
				}

				@media (max-width: $br-mobile) {
					width: 100%;
					max-width: 280px;
				}

				.view-switch-indicator {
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

				.view-switch-button {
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

					@media (max-width: $br-tablet-sm) {
						flex: 1;
						justify-content: center;
						font-size: 13px;
						padding: 9px 14px;
					}

					@media (max-width: $br-mobile) {
						flex: 1;
						justify-content: center;
						font-size: 12px;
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

						@media (max-width: $br-tablet-sm) {
							width: 15px;
							height: 15px;
						}

						@media (max-width: $br-mobile) {
							width: 14px;
							height: 14px;
						}
					}
				}
			}
		}

		.hotels-grid-container {
			display: grid;
			grid-template-columns: repeat(3, 1fr);
			gap: 24px;

			@media (max-width: $br-desktop-lg) {
				grid-template-columns: repeat(3, 1fr);
				gap: 22px;
			}

			@media (max-width: $br-desktop) {
				grid-template-columns: repeat(2, 1fr);
				gap: 20px;
			}

			@media (max-width: $br-tablet) {
				grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
				gap: 18px;
			}

			@media (max-width: $br-tablet-sm) {
				grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
				gap: 16px;
			}

			@media (max-width: $br-mobile) {
				grid-template-columns: 1fr;
				gap: 14px;
			}
		}

		.hotels-map-container {
			min-height: 600px;
			overflow: hidden;
			height: 100%;

			@media (max-width: $br-desktop) {
				border-radius: 14px;
			}

			@media (max-width: $br-tablet) {
				border-radius: 12px;
			}

			@media (max-width: $br-tablet-sm) {
				border-radius: 10px;
			}

			@media (max-width: $br-mobile) {
				border-radius: 8px;
			}

			.map-loading-state {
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

					@media (max-width: $br-tablet-sm) {
						width: 22px;
						height: 22px;
					}

					@media (max-width: $br-mobile) {
						width: 20px;
						height: 20px;
					}
				}
			}
		}
	}
}

// No Results Display Section
.no-results-display-section {
	@extend %section-base;

	.no-results-content-container {
		@extend %container-base;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 24px;
		text-align: center;

		h3 {
			color: var(--headline-color);
			margin: 16px 0 12px;
			font-size: 24px;

			@media (max-width: $br-desktop) {
				font-size: 23px;
			}

			@media (max-width: $br-tablet) {
				font-size: 22px;
			}

			@media (max-width: $br-tablet-sm) {
				font-size: 21px;
				margin: 14px 0 10px;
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

			@media (max-width: $br-tablet-sm) {
				font-size: 15px;
				margin-bottom: 7px;
			}

			@media (max-width: $br-mobile) {
				font-size: 14px;
				margin-bottom: 6px;
			}
		}

		.suggestion {
			font-weight: 500;
			color: var(--neutral-700);
			margin-bottom: 24px;

			@media (max-width: $br-tablet-sm) {
				font-size: 15px;
				margin-bottom: 22px;
			}

			@media (max-width: $br-mobile) {
				font-size: 14px;
				margin-bottom: 20px;
			}
		}
	}
}

// Shared animations
@keyframes spin {
	0% {
		transform: rotate(0deg);
	}
	100% {
		transform: rotate(360deg);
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
</style>
