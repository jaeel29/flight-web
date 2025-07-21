<template>
	<div class="hotel-search-results-page">
		<div class="container-wrapper">

			<!-- hotels: -->
			<!-- {{ hotels?.data.slice(0, 1) }} -->

			<TransitionGroup name="container-item" tag="div">
				<!-- Error Message -->
				<Transition key="error" name="error-fade">
					<div v-if="error" class="error-section">
						<div class="container">
							<div class="error-message">
								<Icon name="icons:cancel" mode="svg" size="24" />
								{{ error }}
								<Icon name="icons:close" mode="svg" size="20" class="error-dismiss" @click="clearError" />
							</div>
						</div>
					</div>
				</Transition>

				<!-- Loading State -->
				<div v-if="isLoading" key="loading" class="loading-section">
					<div class="container">
						<div class="loading-state">
							<div class="loading-header">
								<h2>Finding hotels in {{ searchParams.cityName }}...</h2>
								<p>Please wait while we search for the best options</p>
							</div>

							<div class="skeleton-grid">
								<HotelCardSkeleton v-for="i in 6" :key="i" />
							</div>
						</div>
					</div>
				</div>

				<!-- Search Results -->
				<div v-if="hotels?.data && hotels.data.length > 0 && !isLoading" key="results" class="results-section">
					<div class="results-container">
						<div class="search-results">
							<div class="results-header">
								<div class="results-info">
									<h2>{{ visibleHotelsCount }} Hotels Found in {{ searchParams.cityName }}</h2>
									<p class="results-note">
										Showing {{ visibleHotelsCount }} of {{ hotels?.data?.length || 0 }} hotels with available prices
									</p>
								</div>

								<!-- View Toggle -->
								<div class="view-toggle" ref="viewToggleRef">
									<div class="view-toggle-indicator" :style="viewToggleBackgroundStyle"></div>
									<button @click="toggleView('list')" :class="['view-toggle-btn', { active: currentView === 'list' }]">
										Cards
									</button>
									<button @click="toggleView('map')" :class="['view-toggle-btn', { active: currentView === 'map' }]">
										Map
									</button>
								</div>
							</div>
														<!-- List View -->
							<div v-if="currentView === 'list'" class="hotels-grid">
								<HotelCard
									v-for="hotel in hotels?.data"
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
									:batch-price="hotelPricing.get(hotel.id)"
									@view-details="viewHotelDetails"
									@hotel-hidden="handleHotelHidden"
								/>
							</div>

							<!-- Map View -->
							<div v-if="currentView === 'map'" class="hotels-map">
								<ClientOnly>
									<HotelMapView
										:hotels="hotels?.data || []"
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
					</div>
				</div>

				<!-- No Results -->
				<div
					v-if="searchCompleted && (hotels?.data?.length === 0 || visibleHotelsCount === 0) && !isLoading"
					key="no-results"
					class="no-results-section"
				>
					<div class="no-results-container">
						<Icon name="lucide:search" size="48" />
						<h3 v-if="hotels?.data?.length === 0">No hotels found</h3>
						<h3 v-else>No hotels with available prices</h3>
						<p v-if="hotels?.data?.length === 0">Try searching for a different city or check your spelling.</p>
						<p v-else>
							All hotels found for this search don't have available prices for the selected dates. Try different dates
							or search criteria.
						</p>
						<Button @click="goBackToSearch" variant="primary" size="medium" label="Search Again">
							<Icon name="icons:search" size="20" />
							Search Again
						</Button>
					</div>
				</div>
			</TransitionGroup>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted, onUnmounted, nextTick, watch, computed } from 'vue';
import { useHead, useRouter, useRoute } from '#imports';
import type { HotelSearchParams } from '~/types/liteAPI/search-params';
import type { LiteAPIHotelData } from '~/types/liteAPI/hotel-data/hotels/list-hotels';
import HotelCard from '~/components/hotelCard.vue';
import HotelCardSkeleton from '~/components/hotelCardSkeleton.vue';
import HotelMapView from '~/components/HotelMapView.vue';

// SEO and meta
useHead({
	title: 'Hotel Search Results - Find Your Perfect Stay',
	meta: [{ name: 'description', content: 'Browse hotel search results and find your perfect accommodation.' }],
});

// Composables
const router = useRouter();
const route = useRoute();

// Reactive state
const isLoading = ref(false);
const error = ref('');
const hotels = ref<{ data: LiteAPIHotelData[] } | null>(null);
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

// View toggle state
const currentView = ref<'list' | 'map'>('list');
const selectedHotelId = ref<string | null>(null);
const viewToggleRef = ref<HTMLElement | null>(null);

// View toggle background styling
const viewToggleBackgroundStyle = ref({
	transform: 'translateX(0px)',
	width: '0px',
	height: '0px',
	opacity: '1',
});

// City to country mapping - DEPRECATED: Backend now dynamically resolves country codes
// const cityToCountry: Record<string, string> = {
// 	paris: 'FR',
// 	london: 'GB',
// 	'new york': 'US',
// 	tokyo: 'JP',
// 	sydney: 'AU',
// 	dubai: 'AE',
// 	barcelona: 'ES',
// 	rome: 'IT',
// 	berlin: 'DE',
// 	amsterdam: 'NL',
// 	madrid: 'ES',
// 	lisbon: 'PT',
// 	vienna: 'AT',
// 	prague: 'CZ',
// 	istanbul: 'TR',
// 	moscow: 'RU',
// 	bangkok: 'TH',
// 	singapore: 'SG',
// 	'hong kong': 'HK',
// 	seoul: 'KR',
// 	mumbai: 'IN',
// 	delhi: 'IN',
// 	cairo: 'EG',
// 	marrakech: 'MA',
//	'cape town': 'ZA',
//	'rio de janeiro': 'BR',
//	'buenos aires': 'AR',
//	'mexico city': 'MX',
//	toronto: 'CA',
//	vancouver: 'CA',
//	melbourne: 'AU',
//	athens: 'GR',
//	stockholm: 'SE',
//	copenhagen: 'DK',
//	helsinki: 'FI',
//	oslo: 'NO',
//	zurich: 'CH',
//	brussels: 'BE',
//	dublin: 'IE',
//	edinburgh: 'GB',
//	florence: 'IT',
//	venice: 'IT',
//	milan: 'IT',
//	naples: 'IT',
//	nice: 'FR',
//	lyon: 'FR',
//	marseille: 'FR',
//	cologne: 'DE',
//	munich: 'DE',
//	hamburg: 'DE',
//	frankfurt: 'DE',
// };

// Computed property for visible hotels count
const visibleHotelsCount = computed(() => {
	return (hotels.value?.data?.length || 0) - hiddenHotels.value.size;
});

// Handler for when a hotel gets hidden
const handleHotelHidden = (hotelId: string) => {
	hiddenHotels.value.add(hotelId);
	console.log(`Hotel ${hotelId} hidden due to no price. Visible hotels: ${visibleHotelsCount.value}`);
};

// Import the new hotel search composable and rates composable
import { useHotelSearch } from '~/composables/liteapi/data/hotels/useHotelSearch';
import { useHotelRatesSearch } from '~/composables/liteapi/rates/useHotelRates';

// Use the composables
const { searchHotels: searchHotelsComposable } = useHotelSearch();

// Initialize hotel rates composable for batch pricing
const hotelRatesComposable = useHotelRatesSearch({
	checkin: '',
	checkout: '',
	occupancies: [{ adults: 2 }],
	currency: 'USD',
	guestNationality: 'US'
});

// Add hotel pricing data state
const hotelPricing = ref<Map<string, any>>(new Map());

// Batch fetch hotel rates for all hotels at once using new composable
const batchFetchHotelRates = async (hotelIds: string[]) => {
	if (!hotelIds || hotelIds.length === 0) {
		console.log('⚠️ No hotel IDs provided for batch rate fetch');
		return;
	}

	console.log('💰 Phase 2: Batch fetching rates for', hotelIds.length, 'hotels');
	console.time('batch-rate-fetch');

	// Update search parameters for batch fetch
	hotelRatesComposable.updateSearchParams({
		hotelIds,
		checkin: searchParams.checkin,
		checkout: searchParams.checkout,
		currency: 'USD',
		guestNationality: 'US',
		countryCode: resolvedCountryCode.value || 'US',
		occupancies: [{ adults: searchParams.adults }]
	});

	// Trigger search with new parameters
	try {
		await hotelRatesComposable.searchHotels();
		console.log('🔍 Rates search completed. Response:', {
			hasData: !!hotelRatesComposable.data.value,
			dataStructure: hotelRatesComposable.data.value ? Object.keys(hotelRatesComposable.data.value) : null,
			error: hotelRatesComposable.error.value
		});
	} catch (error) {
		console.error('❌ Error during rates search:', error);
		return;
	}

	// Extract pricing data from the new composable
	if (hotelRatesComposable.data.value?.data) {
		console.timeEnd('batch-rate-fetch');
		console.log('✅ Batch rates fetched:', hotelRatesComposable.data.value.data.length, 'hotels with pricing');

		// Store individual hotel pricing for easy access using the built-in helper
		hotelPricing.value.clear();
		hotelRatesComposable.data.value.data.forEach(hotelData => {
			console.log('🏨 Processing hotel data:', {
				hotelId: hotelData.hotelId,
				hasRoomTypes: !!hotelData.roomTypes,
				roomTypesLength: hotelData.roomTypes?.length || 0,
				firstRoomType: hotelData.roomTypes?.[0]
			});

			// Extract minimum price from room types and rates
			const minPrice = hotelData.roomTypes?.[0]?.rates?.[0]?.retailRate?.total?.[0];
			if (minPrice) {
				const priceData = {
					amount: minPrice.amount,
					currency: minPrice.currency
				};
				hotelPricing.value.set(hotelData.hotelId, priceData);
				console.log(`💰 Hotel ${hotelData.hotelId}: $${minPrice.amount}`);
			} else {
				console.log(`❌ No pricing found for hotel ${hotelData.hotelId}`);
			}
		});

		console.log('🎯 Total hotels with pricing:', hotelPricing.value.size);
		console.log('🗺️ Hotel pricing map:', Object.fromEntries(hotelPricing.value));
	} else {
		console.log('❌ No rates data received from batch fetch');
	}
};

// Search function
const performSearch = async () => {
	if (!searchParams.cityName || searchParams.cityName.trim() === '') {
		error.value = 'Please enter a city name';
		return;
	}

	if (!searchParams.checkin || !searchParams.checkout) {
		error.value = 'Please select check-in and check-out dates';
		return;
	}

	isLoading.value = true;
	error.value = '';
	searchCompleted.value = false;
	hiddenHotels.value.clear();

	try {
		// Use the new composable that handles city resolution + hotel search
		const searchData = {
			cityName: searchParams.cityName,
			checkin: searchParams.checkin,
			checkout: searchParams.checkout,
			adults: searchParams.adults,
		};

		console.log('🔍 Searching hotels with data:', searchData);
		console.log('🔍 Search params object:', searchParams);
		const response = await searchHotelsComposable(searchData);
		console.log('📦 Hotels API response received:', response);
		console.log('📊 Response type:', typeof response);
		console.log('📊 Response keys:', Object.keys(response || {}));

		// Handle LiteAPI response directly without transformation
		if (response && response.data && Array.isArray(response.data)) {
			console.log('🏨 Found hotels:', response.data.length);
			hotels.value = { data: response.data };

			// We'll use a default country code for now since the response might not include it
			// The backend search should have resolved this, but we'll set a fallback
			if (!resolvedCountryCode.value) {
				resolvedCountryCode.value = 'US'; // Default fallback
				console.log('⚠️ Using fallback country code:', resolvedCountryCode.value);
			}

			// Phase 2: Batch fetch rates for all hotels at once
			const hotelIds = response.data.map(hotel => hotel.id);
			console.log('💰 Starting batch rate fetch for', hotelIds.length, 'hotels');
			await batchFetchHotelRates(hotelIds);
		} else {
			hotels.value = { data: [] };
			console.log('❌ No hotels in response, structure:', typeof response, Object.keys(response || {}));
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
	const hotel = hotels.value?.data.find((h) => h.id === hotelId);
	const hotelName = hotel?.name
		? hotel.name
				.toLowerCase()
				.replace(/\s+/g, '-')
				.replace(/[^a-z0-9-]/g, '')
		: hotelId;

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
			opacity: '1',
		};
	});
};

// View toggle functions
const toggleView = (view: 'list' | 'map') => {
	currentView.value = view;
	updateViewToggleIndicator();
	if (view === 'map') {
		console.log('Switching to map view');
		console.log('Hotels data:', hotels.value?.data.length);
		console.log('Hotels sample:', hotels.value?.data.slice(0, 3));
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

// Initialize search from query parameters
const initializeSearchFromQuery = () => {
	const query = route.query;

	console.log('🔄 Search Page: Initializing search from query:', query);

	// Restore search parameters from query (ignore timestamp 't' parameter used for cache busting)
	if (query.city) {
		searchParams.cityName = query.city as string;
	}

	if (query.checkin && query.checkout) {
		searchParams.checkin = query.checkin as string;
		searchParams.checkout = query.checkout as string;
	}

	if (query.adults) {
		searchParams.adults = parseInt(query.adults as string) || 2;
	}

	// Store country code if available
	if (query.countryCode) {
		resolvedCountryCode.value = query.countryCode as string;
	}

	// If we have the minimum required parameters, automatically search
	if (searchParams.cityName && searchParams.checkin && searchParams.checkout) {
		console.log('✅ Search Page: Auto-searching with query parameters');
		console.log('🔍 Search Page: Search params:', {
			cityName: searchParams.cityName,
			checkin: searchParams.checkin,
			checkout: searchParams.checkout,
			adults: searchParams.adults,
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
watch(() => route.query, (newQuery, oldQuery) => {
	console.log('🔄 Search Page: Route query changed');
	console.log('🔍 Old query:', oldQuery);
	console.log('🔍 New query:', newQuery);

	// Check if important search parameters have changed
	const importantParams = ['city', 'checkin', 'checkout', 'adults'];
	const hasChanged = importantParams.some(param => newQuery[param] !== oldQuery?.[param]);

	if (hasChanged && newQuery.city) {
		console.log('✅ Search Page: Important parameters changed, re-initializing search');
		initializeSearchFromQuery();
	}
}, { deep: true });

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
.hotel-search-results-page {
	min-height: 100vh;
	padding: 40px 0;

	.container-wrapper {
		transition: all 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
	}

	// Consistent 1200px container for all sections
	.container {
		max-width: 1200px;
		margin: 0 auto;
		padding: 0 24px;

		@media (max-width: $br-tablet) {
			padding: 0 20px;
		}

		@media (max-width: $br-mobile) {
			padding: 0 16px;
		}
	}

	// Section spacing
	.error-section,
	.loading-section,
	.results-section,
	.no-results-section {
		/* padding: 40px 0; */

		@media (max-width: $br-tablet) {
			padding: 32px 0;
		}

		@media (max-width: $br-mobile) {
			padding: 24px 0;
		}
	}

	.results-section {
		max-width: 1200px;
		margin: 0 auto;
		padding: 0;
	}

	.no-results-section {
		.no-results-container {
			display: flex;
			flex-direction: column;
			align-items: center;
			gap: 24px;
		}
	}
}

.error-message {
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
		grid-template-columns: repeat(2, 1fr);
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
				color: var(--neutral-600);
				font-size: 14px;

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
		grid-template-columns: repeat(2, 1fr);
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
				0% {
					transform: rotate(0deg);
				}
				100% {
					transform: rotate(360deg);
				}
			}
		}
	}
}

.no-results {
	text-align: center;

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
		margin-bottom: 24px;

		@media (max-width: $br-mobile) {
			font-size: 14px;
			margin-bottom: 20px;
		}
	}
}
</style>
