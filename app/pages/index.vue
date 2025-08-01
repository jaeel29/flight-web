<template>
	<div class="hotel-search-page">
		<!-- First Land Modal -->
		<FirstLandModal
			:model-value="firstVisitModal.showModal.value"
			@update:model-value="(value) => firstVisitModal.showModal.value = value"
			@start-now="handleStartNow"
			@close="handleModalClose"
		/>
		
		<div class="container-wrapper">
			<!-- Search Header -->
			<div key="search-header" class="search-header">
				<!-- Transparent Header -->
				<header class="transparent-header">
					<div class="transparent-header-content">
						<nav class="transparent-nav">
							<NuxtLink to="/" class="logo-link">
								<Icon name="logo:logo-stroke" size="30" mode="svg" />
							</NuxtLink>

							<div class="header-ctas">
								<!-- Show user info and dropdown when authenticated -->
								<div v-if="user" class="user-menu">
									<button @click="toggleUserDropdown" class="user-button">
										<span class="user-name">{{ user.user_metadata?.firstName || user.email }}</span>
										<Icon name="lucide:chevron-down" size="16" mode="svg" />
									</button>
									<UserDropdown :is-open="userDropdownOpen" @close="closeUserDropdown" />
								</div>
								<!-- Show login button when not authenticated -->
								<button v-else @click="navigateTo('/login')" class="sign-in-btn">
									<Icon name="lucide:lock-open" size="16" mode="svg" />
									Sign in
								</button>
							</div>
						</nav>
					</div>
				</header>

				<div class="search-header-image-container">
					<!-- Skeleton loader -->
					<div v-if="!imageLoaded" class="image-skeleton">
						<div class="skeleton-shimmer"></div>
					</div>
					<!-- Background image -->
					<img
						src="/images/hero-bg-2.png"
						alt="Hotel Search Header"
						@load="handleImageLoad"
						@error="handleImageError"
						:class="{ loaded: imageLoaded }"
					/>
				</div>
				<div class="search-header-content">
					<div class="header-content">
						<h1>Find the Best Hotels</h1>
					</div>

					<!-- Search Form -->
					<div ref="searchFormRef" class="search-form" @keydown.enter="handleSearch" style="position: relative">
						<!-- Moving Background -->
						<div
							class="moving-background"
							:class="{
								active: focusedInput !== '',
								destination: focusedInput === 'destination',
								checkin: focusedInput === 'checkin',
								checkout: focusedInput === 'checkout',
								guests: focusedInput === 'guests',
							}"
							:style="movingBackgroundStyle"
						></div>

						<div class="input-wrapper destination-input" @click="handleDestinationClick">
							<Icon name="lucide:map-pin" size="24" mode="svg" />
							<!-- Input for horizontal layout -->
							<input
								v-if="!isVerticalLayout"
								ref="destinationInput"
								type="text"
								v-model="searchParams.cityName"
								placeholder="Where are you going?"
								@keydown.enter="handleSearch"
								@input="handleCityInput"
								@focus="handleDestinationFocus"
								@keydown="handleKeydown"
								@blur="handleInputBlur"
								autocomplete="off"
							/>
							<!-- Div for vertical layout (preview only) -->
							<div v-else class="destination-display" :class="{ placeholder: !searchParams.cityName }">
								{{ searchParams.cityName || 'Where are you going?' }}
							</div>
						</div>

						<div class="divider"></div>

						<!-- Dates row wrapper for vertical layout -->
						<div class="dates-row">
							<div class="input-wrapper checkin-input" @click="handleCheckinFocus">
								<Icon name="lucide:calendar-arrow-down" size="24" mode="svg" />
								<div
									ref="checkinInput"
									class="date-display"
									:class="{ placeholder: !searchParams.checkin }"
									tabindex="0"
									@focus="handleCheckinFocus"
									@blur="handleInputBlur"
								>
									{{ formattedCheckinDate }}
								</div>
							</div>

							<div class="input-wrapper checkout-input" @click="handleCheckoutFocus">
								<Icon name="lucide:calendar-arrow-up" size="24" mode="svg" />
								<div
									ref="checkoutInput"
									class="date-display"
									:class="{ placeholder: !searchParams.checkout }"
									tabindex="0"
									@focus="handleCheckoutFocus"
									@blur="handleInputBlur"
								>
									{{ formattedCheckoutDate }}
								</div>
							</div>
						</div>

						<div class="divider"></div>

						<div class="input-wrapper guests-input" @click="handleGuestsFocus">
							<Icon name="lucide:users-round" size="24" mode="svg" />
							<div
								ref="guestsInput"
								class="guests-display"
								:class="{ placeholder: !guestsDisplay || guestsDisplay === 'Guests' }"
								tabindex="0"
								@focus="handleGuestsFocus"
								@blur="handleInputBlur"
							>
								{{ guestsDisplay || 'Guests' }}
							</div>
						</div>

						<button @click="handleSearch" class="search-button">
							<Icon v-show="isLoading" name="lucide:loader-circle" size="24" mode="svg" />
							<Icon v-show="!isLoading" name="lucide:search" size="24" mode="svg" />
						</button>

						<!-- Unified Search Dropdown Component -->
						<div
							v-if="unifiedDropdown.show"
							ref="unifiedDropdownRef"
							class="unified-dropdown-absolute"
							:class="{
								'dropdown-destination': unifiedDropdown.activeState === 'destination',
								'dropdown-dates': unifiedDropdown.activeState === 'dates',
								'dropdown-guests': unifiedDropdown.activeState === 'guests',
							}"
						>
							<UnifiedSearchDropdown
								:show="unifiedDropdown.show"
								:active-state="unifiedDropdown.activeState"
								:search-query="placesSearchQuery"
								:places="places"
								:is-loading="placesLoading"
								:selected-index="selectedPlaceIndex"
								:show-near-me="!searchParams.cityName?.trim()"
								:input-value="searchParams.cityName"
								:passengers="passengers"
								:date-range="dateRange"
								@select-place="selectPlace"
								@select-near-me="selectNearMe"
								@update:passengers="updatePassengers"
								@date-selected="handleDateSelection"
								@individual-date-select="handleIndividualDateSelect"
							/>
						</div>
					</div>

					<!-- AI Search Component -->
					<!-- <AiSearchComponent @search="handleAiSearchRequest" /> -->
				</div>
			</div>

			<!-- Recent Searches Section -->
			<div v-if="recentSearches.length > 0" key="recent-searches" class="recent-searches-section">
				<div class="container">
					<h2 class="section-title">Your recent searches</h2>
					<div class="recent-searches-grid">
						<RecentSearchCard
							v-for="search in recentSearches"
							:key="search.id"
							:title="search.title"
							:dates="search.dates"
							:travelers="search.travelers"
							:rooms="search.rooms"
							:destination="search.destination"
							:checkin="search.checkin"
							:checkout="search.checkout"
							:adults="search.adults"
							:children="search.children"
							:place-id="search.placeId"
							@click="handleRecentSearchClick"
						/>
					</div>
				</div>
			</div>

			<!-- Popular Destinations Section -->
			<div key="popular-destinations" class="popular-destinations-section">
				<div class="container">
					<h2 class="section-title">Popular destinations</h2>
					<div class="popular-destinations-grid">
						<PopularDestinationCard
							v-for="destination in popularDestinations"
							:key="destination.id"
							:country="destination.country"
							:description="destination.description"
							:flag-url="destination.flagUrl"
							:background-images="destination.backgroundImages"
							:destination-id="destination.destinationId"
							@click="handlePopularDestinationClick"
						/>
					</div>
				</div>
			</div>
		</div>

		<!-- Fullscreen Search Overlay for Vertical Layout -->
		<FullscreenSearchOverlay
			:show="showFullscreenSearch && isVerticalLayout"
			:initial-section="fullscreenInitialSection"
			:initial-destination="searchParams.cityName"
			:initial-place-id="selectedPlaceId"
			:initial-date-range="dateRange"
			:initial-passengers="passengers"
			@close="closeFullscreenSearch"
			@search="handleFullscreenSearch"
			@update-destination="handleOverlayDestinationUpdate"
			@update-date-range="handleOverlayDateRangeUpdate"
			@update-passengers="handleOverlayPassengersUpdate"
		/>
	</div>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted, onActivated, nextTick, watch, computed } from 'vue';
import { useHead, navigateTo } from 'nuxt/app';
import { onClickOutside, useWindowSize, useDebounceFn } from '@vueuse/core';
import type { PassengersType } from '~/types/search';
import RecentSearchCard from '~/components/search/RecentSearchCard.vue';
import PopularDestinationCard from '~/components/shared/PopularDestinationCard.vue';
import UnifiedSearchDropdown from '~/components/search/UnifiedSearchDropdown.vue';
import UserDropdown from '~/components/shared/UserDropdown.vue';
import FullscreenSearchOverlay from '~/components/FullscreenSearchOverlay.vue';
import { usePlaces } from '~/composables/liteapi/data/places/usePlaces';
import { useRecentSearchesStore } from '~/stores/recentSearches';
import FirstLandModal from '~/components/FirstLandModal.vue';
import { useFirstVisit } from '~/composables/useFirstVisit';
import { useAuth } from '~/composables/useAuth';



// ===================================
// TYPES & INTERFACES
// ===================================

// Define HotelSearchParams interface inline
interface HotelSearchParams {
	cityName: string;
	checkin: string;
	checkout: string;
	adults: number;
}

// ===================================
// SEO & META
// ===================================

useHead({
	title: 'Search Hotels - Find Your Perfect Stay',
	meta: [{ name: 'description', content: 'Search and discover hotels worldwide with liteAPI.' }],
});

// ===================================
// COMPOSABLES & STATE
// ===================================

// Composables
const { user } = useAuth();
const recentSearchesStore = useRecentSearchesStore();
const firstVisitModal = useFirstVisit();

const handleStartNow = () => {
	// Mark user as visited and close modal
	firstVisitModal.markAsVisited();
	firstVisitModal.showModal.value = false;
};

const handleModalClose = () => {
	firstVisitModal.markAsVisited();
	firstVisitModal.showModal.value = false;
};

// Reactive state
const isLoading = ref(false);
const error = ref('');
const imageLoaded = ref(false); // Start as false to show skeleton initially
const imageError = ref(false);

// User dropdown state
const userDropdownOpen = ref(false);


// Places dropdown state
const placesSearchQuery = ref('');
const selectedPlaceIndex = ref(-1);
const isInputFocused = ref(false);
let searchTimeout: NodeJS.Timeout | null = null;

// Add focused input tracking
const focusedInput = ref('');
const movingBackgroundStyle = ref({});

// Unified dropdown state - single dropdown with different states
const unifiedDropdown = reactive({
	show: false,
	activeState: 'destination' as 'destination' | 'dates' | 'guests',
	position: { top: 0, left: 0 },
});

// Legacy dropdown states - keeping for compatibility
const dropdowns = reactive({
	places: false,
	datepicker: false,
	passengers: false,
});

const dropdownPositions = reactive({
	places: { top: 0, left: 0 },
	datepicker: { top: 0, left: 0 },
	passengers: { top: 0, left: 0 },
});

// Use places composable
const { places, isLoading: placesLoading } = usePlaces(placesSearchQuery, undefined, 'index-page');

// Use window size for reactive resizing
const { width: windowWidth, height: windowHeight } = useWindowSize();

// Check if we're in vertical layout mode (mobile/tablet-sm) - reactive computed
const isVerticalLayout = computed(() => {
	return windowWidth.value <= 840; // $br-tablet value
});

// Fullscreen search overlay state
const showFullscreenSearch = ref(false);
const fullscreenInitialSection = ref<'destination' | 'dates' | 'guests'>('destination');

// Format dates for display
const formatDateForDisplay = (dateString: string) => {
	if (!dateString) return '';
	try {
		const date = new Date(dateString);
		return date.toLocaleDateString('en-US', {
			month: 'short',
			day: 'numeric',
		});
	} catch {
		return dateString;
	}
};

// Computed properties for formatted dates
const formattedCheckinDate = computed(() => {
	return searchParams.checkin ? formatDateForDisplay(searchParams.checkin) : 'Check-in';
});

const formattedCheckoutDate = computed(() => {
	return searchParams.checkout ? formatDateForDisplay(searchParams.checkout) : 'Check-out';
});

// Template refs for input elements
const destinationInput = ref<HTMLInputElement | null>(null);
const checkinInput = ref<HTMLInputElement | null>(null);
const checkoutInput = ref<HTMLInputElement | null>(null);
const guestsInput = ref<HTMLInputElement | null>(null);

// Template refs for dropdown containers
const unifiedDropdownRef = ref<HTMLElement | null>(null);
const placesDropdownRef = ref<HTMLElement | null>(null);
const datepickerRef = ref<HTMLElement | null>(null);
const passengersRef = ref<HTMLElement | null>(null);

// Setup onClickOutside handlers for dropdowns
const searchFormRef = ref<HTMLElement | null>(null);

onClickOutside(searchFormRef, () => {
	if (unifiedDropdown.show) {
		unifiedDropdown.show = false;
		isInputFocused.value = false;
		selectedPlaceIndex.value = -1;
	}
});

onClickOutside(
	placesDropdownRef,
	() => {
		if (dropdowns.places) {
			dropdowns.places = false;
			isInputFocused.value = false;
			selectedPlaceIndex.value = -1;
		}
	},
	{ ignore: [destinationInput] }
);

onClickOutside(
	datepickerRef,
	() => {
		if (dropdowns.datepicker) {
			dropdowns.datepicker = false;
		}
	},
	{ ignore: [checkinInput, checkoutInput] }
);

onClickOutside(
	passengersRef,
	() => {
		if (dropdowns.passengers) {
			dropdowns.passengers = false;
		}
	},
	{ ignore: [guestsInput] }
);

// Create debounced function for window resize handling
const handleWindowResize = useDebounceFn(() => {
	// Update moving background position if there's a focused input
	if (focusedInput.value && !isVerticalLayout.value) {
		updateMovingBackground();
	}

	// Recalculate dropdown positions if they're open
	if (unifiedDropdown.show) {
		calculateUnifiedDropdownPosition();
	}
	if (dropdowns.places) {
		calculatePlacesPosition();
	}
	if (dropdowns.datepicker) {
		calculateDatepickerPosition();
	}
	if (dropdowns.passengers) {
		calculatePassengersPosition();
	}
}, 20); // Debounce to avoid too many calls during resize

// Watch for window size changes and update positions reactively
watch([windowWidth, windowHeight], handleWindowResize);

// Watch for layout changes and close fullscreen search overlay
watch(isVerticalLayout, (newIsVertical, oldIsVertical) => {
	// Close fullscreen search when layout changes
	if (showFullscreenSearch.value && newIsVertical !== oldIsVertical) {
		showFullscreenSearch.value = false;
	}

	// Close all unified dropdowns when switching to vertical layout
	if (newIsVertical && newIsVertical !== oldIsVertical && unifiedDropdown.show) {
		closeAllDropdowns();
		focusedInput.value = '';
		if (!isVerticalLayout.value) {
			movingBackgroundStyle.value = {};
		}
	}
});

// Search parameters
const searchParams = reactive<HotelSearchParams>({
	cityName: '',
	checkin: '',
	checkout: '',
	adults: 2,
});

// Add separate reactive property for guests display
const guestsDisplay = ref('2 adults');

// Add placeId to track selected place
const selectedPlaceId = ref('');

// Form inputs
const dateRange = ref('');
const passengers = ref<PassengersType>({
	adults: 2,
	children: [],
});

// Get recent searches from store
const recentSearches = computed(() => recentSearchesStore.getRecentSearches);

// Popular destinations static data
const popularDestinations = ref([
	{
		id: 1,
		country: 'Italy',
		description: 'Colors, souks, and desert vibes.',
		flagUrl: 'https://flagcdn.com/w160/it.png',
		backgroundImages: ['/images/hotels.png', '/images/hotels.png', '/images/hotels.png'],
		destinationId: 'italy',
	},
	{
		id: 2,
		country: 'France',
		description: 'Romance, cuisine, and timeless elegance.',
		flagUrl: 'https://flagcdn.com/w160/fr.png',
		backgroundImages: ['/images/hotels.png', '/images/hotels.png', '/images/hotels.png'],
		destinationId: 'france',
	},
	{
		id: 3,
		country: 'Japan',
		description: 'Tradition meets modernity.',
		flagUrl: 'https://flagcdn.com/w160/jp.png',
		backgroundImages: ['/images/hotels.png', '/images/hotels.png', '/images/hotels.png'],
		destinationId: 'japan',
	},
	{
		id: 4,
		country: 'Spain',
		description: 'Vibrant culture and sunny beaches.',
		flagUrl: 'https://flagcdn.com/w160/es.png',
		backgroundImages: ['/images/hotels.png', '/images/hotels.png', '/images/hotels.png'],
		destinationId: 'spain',
	},
]);

// Set default dates (today and tomorrow)
const setDefaultDates = () => {
	const today = new Date();
	const tomorrow = new Date(today);
	tomorrow.setDate(tomorrow.getDate() + 1);

	const checkinDate = today.toISOString().split('T')[0] || '';
	const checkoutDate = tomorrow.toISOString().split('T')[0] || '';

	// Update both searchParams and dateRange
	searchParams.checkin = checkinDate;
	searchParams.checkout = checkoutDate;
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

	// Parse date range into checkin and checkout dates
	let checkin = '';
	let checkout = '';

	if (!dateRange.value || dateRange.value.trim() === '') {
		// Use default dates if no dates selected
		const today = new Date();
		const tomorrow = new Date(today);
		tomorrow.setDate(tomorrow.getDate() + 1);

		checkin = today.toISOString().split('T')[0] || '';
		checkout = tomorrow.toISOString().split('T')[0] || '';
		console.log('⚠️ Frontend: No dates provided, using default dates');
	} else {
		try {
			// Handle both formats: "YYYY-MM-DD → YYYY-MM-DD" and "YYYY-MM-DD to YYYY-MM-DD"
			if (dateRange.value.includes(' → ')) {
				const dates = dateRange.value.split(' → ');
				checkin = dates[0]?.trim() || '';
				checkout = dates[1]?.trim() || '';
			} else if (dateRange.value.includes(' to ')) {
				const dates = dateRange.value.split(' to ');
				checkin = dates[0]?.trim() || '';
				checkout = dates[1]?.trim() || '';
			} else {
				// Fallback: use today and tomorrow if parsing fails
				const today = new Date();
				const tomorrow = new Date(today);
				tomorrow.setDate(tomorrow.getDate() + 1);

				checkin = today.toISOString().split('T')[0] || '';
				checkout = tomorrow.toISOString().split('T')[0] || '';

				console.log('⚠️ Frontend: Could not parse date range, using default dates');
			}
		} catch (err) {
			// Fallback dates
			const today = new Date();
			const tomorrow = new Date(today);
			tomorrow.setDate(tomorrow.getDate() + 1);

			checkin = today.toISOString().split('T')[0] || '';
			checkout = tomorrow.toISOString().split('T')[0] || '';

			console.log('⚠️ Frontend: Date parsing failed, using default dates');
		}
	}

	console.log('📅 Frontend: Parsed dates - checkin:', checkin, 'checkout:', checkout);

	// Update searchParams with the parsed dates
	searchParams.checkin = checkin;
	searchParams.checkout = checkout;
	searchParams.adults = passengers.value.adults || 2;

	console.log('✅ Frontend: Search data prepared with real form values');
	
	// Save search to recent searches store before redirecting
	recentSearchesStore.addSearch({
		destination: searchParams.cityName,
		checkin: checkin,
		checkout: checkout,
		adults: passengers.value.adults || 2,
		children: passengers.value.children?.length || 0,
		placeId: selectedPlaceId.value
	});
	
	isLoading.value = true;
	error.value = '';

	try {
		console.log('🔍 Frontend: Redirecting to search page with real search params');

		// Redirect to search page with query parameters from actual form data
		const query = {
			placeID: selectedPlaceId.value || '',
			destination: searchParams.cityName,
			checkin: checkin,
			checkout: checkout,
			adults: (passengers.value.adults || 2).toString(),
			children: (passengers.value.children?.length || 0).toString(),
			// Add timestamp to force fresh navigation and prevent caching issues
			t: Date.now().toString(),
		};

		console.log('📋 Frontend: Final query params:', JSON.stringify(query, null, 2));

		// Use navigateTo to redirect to search page
		await navigateTo(
			{
				path: '/hotel/search',
				query,
			},
			{ replace: false }
		);

		console.log('✅ Frontend: Redirected to search page');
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
	} finally {
		isLoading.value = false;
		console.log('🏁 Frontend: Search process finished');
	}
};

// Clear form function to prevent state persistence
const clearForm = () => {
	searchParams.cityName = '';
	searchParams.checkin = '';
	searchParams.checkout = '';
	searchParams.adults = 2;
	dateRange.value = '';
	passengers.value = {
		adults: 2,
		children: [],
	};
	updateGuestsDisplay();
	error.value = '';
	closeAllDropdowns();
	// Reset to default dates
	setDefaultDates();
};

// Handle input changes for places search
const handleCityInput = (event: Event) => {
	const target = event.target as HTMLInputElement;
	const value = target.value;

	searchParams.cityName = value;

	// Clear existing timeout
	if (searchTimeout) {
		clearTimeout(searchTimeout);
	}

	// Keep dropdown visible when input is focused (prevents flickering)
	if (isInputFocused.value) {
		unifiedDropdown.show = true;
		unifiedDropdown.activeState = 'destination';
	}

	// Reset selection when user starts typing (hide "Near me" when typing)
	if (value.trim().length > 0) {
		selectedPlaceIndex.value = -1; // No selection initially when typing
	} else {
		selectedPlaceIndex.value = -1; // Select "Near me" when input is empty
	}

	// Debounce the search query to avoid too many API calls
	if (value.trim().length > 0) {
		searchTimeout = setTimeout(() => {
			placesSearchQuery.value = value;
		}, 200); // 200ms debounce - faster response with loading state
	} else {
		placesSearchQuery.value = '';
	}
};

// Note: handleCheckinInput and handleCheckoutInput removed - checkin/checkout are now display divs

// Note: handleGuestsInput removed - no longer needed since guests is now a display div

// Handle place selection
const selectPlace = (place: any) => {
	// Immediately update the input value to prevent flashing
	searchParams.cityName = place.displayName;
	selectedPlaceId.value = place.placeId;

	// Clear search query and close dropdown without delay
	placesSearchQuery.value = '';
	selectedPlaceIndex.value = -1;

	// --- Immediate animation improvement start ---
	// Move focus directly to checkin and animate moving background
	focusedInput.value = 'checkin';
	nextTick(() => {
		if (!isVerticalLayout.value) {
			updateMovingBackground();
		}
		// After the animation, show the dates dropdown
		setTimeout(() => {
			unifiedDropdown.activeState = 'dates';
			unifiedDropdown.show = true;
			calculateUnifiedDropdownPosition();
		}, 300); // Wait for moving background transition
	});
	// --- Immediate animation improvement end ---

	// Close old dropdowns
	dropdowns.places = false;
	isInputFocused.value = false;
};

// Handle "Near me" selection
const selectNearMe = () => {
	// Immediately update the input value
	searchParams.cityName = 'Near me';
	selectedPlaceId.value = '';

	// Clear search query and close dropdown without delay
	placesSearchQuery.value = '';
	selectedPlaceIndex.value = -1;

	// Automatically switch to datepicker after selecting "Near me"
	setTimeout(() => {
		focusedInput.value = 'checkin';

		// Use nextTick to ensure DOM updates before moving background
		nextTick(() => {
			if (!isVerticalLayout.value) {
				updateMovingBackground();
			}

			// Wait for moving background animation to complete before switching dropdown
			setTimeout(() => {
				unifiedDropdown.activeState = 'dates';
				unifiedDropdown.show = true;
				calculateUnifiedDropdownPosition();
			}, 300); // Wait for moving background transition (0.3s)
		});
	}, 50); // Small delay to ensure smooth transition

	// Close old dropdowns
	dropdowns.places = false;
	isInputFocused.value = false;
};

// Handle keyboard navigation in dropdown
const handleKeydown = (event: KeyboardEvent) => {
	if (!unifiedDropdown.show || unifiedDropdown.activeState !== 'destination') return;

	const placesCount = places.value?.data?.length || 0;
	const hasNearMe = !searchParams.cityName?.trim(); // Near me only visible when input is empty

	switch (event.key) {
		case 'ArrowDown':
			event.preventDefault();
			if (hasNearMe && selectedPlaceIndex.value === -1) {
				// From "Near me" to first place (if any)
				selectedPlaceIndex.value = placesCount > 0 ? 0 : -1;
			} else if (selectedPlaceIndex.value < placesCount - 1) {
				selectedPlaceIndex.value++;
			} else if (hasNearMe) {
				// From last place back to "Near me" (only if visible)
				selectedPlaceIndex.value = -1;
			} else if (placesCount > 0) {
				// Cycle to first place if no "Near me"
				selectedPlaceIndex.value = 0;
			}
			break;
		case 'ArrowUp':
			event.preventDefault();
			if (hasNearMe && selectedPlaceIndex.value === -1) {
				// From "Near me" to last place (if any)
				selectedPlaceIndex.value = placesCount > 0 ? placesCount - 1 : -1;
			} else if (selectedPlaceIndex.value > 0) {
				selectedPlaceIndex.value--;
			} else if (hasNearMe) {
				// From first place back to "Near me" (only if visible)
				selectedPlaceIndex.value = -1;
			} else if (placesCount > 0) {
				// Cycle to last place if no "Near me"
				selectedPlaceIndex.value = placesCount - 1;
			}
			break;
		case 'Enter':
			event.preventDefault();
			if (hasNearMe && selectedPlaceIndex.value === -1) {
				selectNearMe();
			} else if (selectedPlaceIndex.value >= 0 && places.value?.data?.[selectedPlaceIndex.value]) {
				selectPlace(places.value.data[selectedPlaceIndex.value]);
			} else {
				handleSearch();
			}
			break;
		case 'Escape':
			dropdowns.places = false;
			selectedPlaceIndex.value = -1;
			break;
	}
};


// Add individual input focus handlers
const handleDestinationFocus = () => {
	if (isVerticalLayout.value) {
		showFullscreenSearch.value = true;
		fullscreenInitialSection.value = 'destination';
		return;
	}

	focusedInput.value = 'destination';
	if (!isVerticalLayout.value) {
		updateMovingBackground();
	}
	unifiedDropdown.activeState = 'destination';
	unifiedDropdown.show = true;
	calculateUnifiedDropdownPosition();

	// Trigger search if there's existing text in the input
	if (searchParams.cityName?.trim()) {
		placesSearchQuery.value = searchParams.cityName;
		selectedPlaceIndex.value = -1;
	}
};

const handleCheckinFocus = () => {
	if (isVerticalLayout.value) {
		showFullscreenSearch.value = true;
		fullscreenInitialSection.value = 'dates';
		return;
	}

	focusedInput.value = 'checkin';
	if (!isVerticalLayout.value) {
		updateMovingBackground();
	}
	// Use unified dropdown for dates
	unifiedDropdown.activeState = 'dates';
	unifiedDropdown.show = true;
	calculateUnifiedDropdownPosition();
};

const handleCheckoutFocus = () => {
	if (isVerticalLayout.value) {
		showFullscreenSearch.value = true;
		fullscreenInitialSection.value = 'dates';
		return;
	}

	focusedInput.value = 'checkout';
	if (!isVerticalLayout.value) {
		updateMovingBackground();
	}
	// Use unified dropdown for dates
	unifiedDropdown.activeState = 'dates';
	unifiedDropdown.show = true;
	calculateUnifiedDropdownPosition();
};

const handleGuestsFocus = () => {
	if (isVerticalLayout.value) {
		showFullscreenSearch.value = true;
		fullscreenInitialSection.value = 'guests';
		return;
	}

	focusedInput.value = 'guests';
	if (!isVerticalLayout.value) {
		updateMovingBackground();
	}
	// Use unified dropdown for guests
	unifiedDropdown.activeState = 'guests';
	unifiedDropdown.show = true;
	calculateUnifiedDropdownPosition();
};

const handleInputBlur = () => {
	setTimeout(() => {
		const activeElement = document.activeElement;
		const isDateInput = activeElement?.closest('.checkin-input') || activeElement?.closest('.checkout-input');
		const isWithinSearchForm = activeElement?.closest('.search-form');
		const isWithinDropdown =
			activeElement?.closest('.unified-dropdown-absolute') ||
			activeElement?.closest('.datepicker-overlay') ||
			activeElement?.closest('.passengers-overlay');

		// Only clear moving background if focus has completely left the search form AND dropdowns
		if (!isWithinSearchForm && !isWithinDropdown) {
			focusedInput.value = '';
			if (!isVerticalLayout.value) {
				movingBackgroundStyle.value = {};
			}
		}

		// Close datepicker dropdown if not focused on date inputs or datepicker
		if (!isDateInput && !activeElement?.closest('.datepicker-overlay')) {
			dropdowns.datepicker = false;
		}

		// Close guests dropdown if not focused on guests input or dropdown
		const isGuestsInput = activeElement?.closest('.guests-input');
		if (!isGuestsInput && !activeElement?.closest('.passengers-overlay')) {
			dropdowns.passengers = false;
		}
	}, 50);
};

// Close all dropdowns - centralized control
const closeAllDropdowns = () => {
	unifiedDropdown.show = false;
	dropdowns.places = false;
	dropdowns.datepicker = false;
	dropdowns.passengers = false;
};

// Update moving background position based on focused input
const updateMovingBackground = () => {
	// Don't update moving background in vertical layout
	if (isVerticalLayout.value) return;

	nextTick(() => {
		const form = document.querySelector('.search-form');
		if (!form || !focusedInput.value) return;

		const inputWrapper = form.querySelector(`.${focusedInput.value}-input`);
		if (!inputWrapper) return;

		const formRect = form.getBoundingClientRect();
		const inputRect = inputWrapper.getBoundingClientRect();

		const left = inputRect.left - formRect.left;
		const width = inputRect.width;

		movingBackgroundStyle.value = {
			left: `${left}px`,
			width: `${width}px`,
		};
	});
};

// Calculate unified dropdown position is now handled by CSS
const calculateUnifiedDropdownPosition = () => {
	// No longer needed - positioning is handled by CSS classes
};

// Calculate places dropdown position
const calculatePlacesPosition = () => {
	nextTick(() => {
		const destinationInputEl = destinationInput.value;
		if (!destinationInputEl) return;

		const inputRect = destinationInputEl.getBoundingClientRect();
		dropdownPositions.places = {
			top: inputRect.bottom + 8,
			left: inputRect.left,
		};
	});
};

// Calculate datepicker position
const calculateDatepickerPosition = () => {
	nextTick(() => {
		const form = document.querySelector('.search-form');
		if (!form) return;

		const formRect = form.getBoundingClientRect();
		dropdownPositions.datepicker = {
			top: formRect.bottom + 8,
			left: formRect.left,
		};
	});
};

// Calculate passengers dropdown position
const calculatePassengersPosition = () => {
	nextTick(() => {
		const form = document.querySelector('.search-form');
		if (!form) return;

		const formRect = form.getBoundingClientRect();
		dropdownPositions.passengers = {
			top: formRect.bottom + 8,
			left: formRect.left,
		};
	});
};

// Handle destination click - different behavior for vertical vs horizontal layout
const handleDestinationClick = () => {
	if (isVerticalLayout.value) {
		// In vertical layout, open fullscreen search overlay
		showFullscreenSearch.value = true;
		fullscreenInitialSection.value = 'destination';
	} else {
		// In horizontal layout, focus the input as usual
		focusDestinationInput();
	}
};

// Click handlers to focus inputs when wrapper is clicked
const focusDestinationInput = () => {
	destinationInput.value?.focus();
};

// Note: focusCheckinInput and focusCheckoutInput removed - checkin/checkout now use divs instead of inputs, no focus needed

// Note: focusGuestsInput removed - guests now uses div instead of input, no focus needed

// Handle recent search click
const handleRecentSearchClick = (search: any) => {
	// Get search with updated dates (today/tomorrow if dates are in the past)
	const updatedSearch = recentSearchesStore.getSearchWithUpdatedDates(search);
	
	searchParams.cityName = updatedSearch.destination;
	selectedPlaceId.value = updatedSearch.placeId || '';
	searchParams.checkin = updatedSearch.checkin;
	searchParams.checkout = updatedSearch.checkout;
	dateRange.value = `${updatedSearch.checkin} → ${updatedSearch.checkout}`;
	passengers.value.adults = updatedSearch.adults;
	passengers.value.children = updatedSearch.children
		? Array(updatedSearch.children)
				.fill(0)
				.map(() => ({ age: 2 }))
		: [];
	updateGuestsDisplay();
	
	// Trigger search automatically
	handleSearch();
};

// Handle popular destination click
const handlePopularDestinationClick = (destination: any) => {
	console.log('Destination clicked:', destination);
	searchParams.cityName = destination.country;
	selectedPlaceId.value = destination.id;
};


// User dropdown functions
const toggleUserDropdown = () => {
	userDropdownOpen.value = !userDropdownOpen.value;
};

const closeUserDropdown = () => {
	userDropdownOpen.value = false;
};




// Update passengers from UnifiedSearchDropdown
const updatePassengers = (updatedPassengers: PassengersType) => {
	passengers.value = updatedPassengers;
	updateGuestsDisplay();
};

// Handle date selection from UnifiedSearchDropdown
const handleDateSelection = (selectedDates: { start: string | null; end: string | null }) => {
	console.log('Date selection received:', selectedDates);

	// Only update if both dates are provided
	if (selectedDates.start && selectedDates.end) {
		searchParams.checkin = selectedDates.start;
		searchParams.checkout = selectedDates.end;
		dateRange.value = `${selectedDates.start} → ${selectedDates.end}`;
	}

	// Don't close the dropdown automatically - let user close it manually
	// Keep the dropdown open for potential date changes
};

// Handle individual date selection for immediate feedback
const handleIndividualDateSelect = (selection: { type: 'checkin' | 'checkout'; date: string; isComplete: boolean }) => {
	console.log('Individual date selection:', selection);

	if (selection.type === 'checkin') {
		// Update check-in date immediately
		searchParams.checkin = selection.date;

		// If not complete (just first date selected), switch focus to checkout
		if (!selection.isComplete) {
			// Update focus to checkout with a small delay to ensure smooth transition
			nextTick(() => {
				focusedInput.value = 'checkout';
				if (!isVerticalLayout.value) {
					updateMovingBackground();
				}
			});
		}
	} else if (selection.type === 'checkout') {
		// Update check-out date immediately
		searchParams.checkout = selection.date;

		// Update dateRange for consistency
		if (searchParams.checkin && searchParams.checkout) {
			dateRange.value = `${searchParams.checkin} → ${searchParams.checkout}`;
		}

		// Keep focus on checkout and keep dropdown open as requested
		nextTick(() => {
			focusedInput.value = 'checkout';
			if (!isVerticalLayout.value) {
				updateMovingBackground();
			}
			// Keep dropdown open - don't close it
			// unifiedDropdown.show remains true
		});
	}
};

// Update guests display text based on current passengers
const updateGuestsDisplay = () => {
	const { adults, children } = passengers.value;
	const totalGuests = adults + children.length;

	if (totalGuests === 1) {
		guestsDisplay.value = '1 guest';
	} else if (children.length === 0) {
		guestsDisplay.value = `${adults} adults`;
	} else if (adults === 1 && children.length === 1) {
		guestsDisplay.value = '1 adult, 1 child';
	} else if (adults === 1) {
		guestsDisplay.value = `1 adult, ${children.length} children`;
	} else if (children.length === 1) {
		guestsDisplay.value = `${adults} adults, 1 child`;
	} else {
		guestsDisplay.value = `${adults} adults, ${children.length} children`;
	}
};

// Image loading handlers
const handleImageLoad = () => {
	imageLoaded.value = true;
	imageError.value = false;
};

const handleImageError = () => {
	imageLoaded.value = true; // Hide skeleton even on error
	imageError.value = true;
	console.warn('Failed to load background image');
};

// Fallback timer to hide skeleton after maximum wait time
const startLoadingTimeout = () => {
	setTimeout(() => {
		if (!imageLoaded.value) {
			console.log('Image loading timeout - showing image anyway');
			imageLoaded.value = true;
		}
	}, 300);
};

// Initialize with default dates
onMounted(() => {
	// Set default dates
	if (!dateRange.value) {
		setDefaultDates();
	}

	// Initialize guests display
	updateGuestsDisplay();

	// Start loading timeout immediately
	startLoadingTimeout();

	// Check for first visit and show modal if needed
	firstVisitModal.checkFirstVisit();

	// Check if image is already loaded (cached)
	nextTick(() => {
		const img = document.querySelector('.search-header-image-container img') as HTMLImageElement;
		if (img && img.complete && img.naturalHeight !== 0) {
			imageLoaded.value = true;
		}
	});
});

// Fullscreen search overlay handlers
const closeFullscreenSearch = () => {
	showFullscreenSearch.value = false;
};

const handleFullscreenSearch = (searchData: { cityName: string; placeId?: string }) => {
	// Update the main search parameters with data from fullscreen overlay
	searchParams.cityName = searchData.cityName;
	if (searchData.placeId) {
		selectedPlaceId.value = searchData.placeId;
	}

	// Close the overlay and trigger the main search
	showFullscreenSearch.value = false;
	handleSearch();
};

// Handle overlay data updates to persist to main form
const handleOverlayDestinationUpdate = (data: { cityName: string; placeId?: string }) => {
	searchParams.cityName = data.cityName;
	if (data.placeId) {
		selectedPlaceId.value = data.placeId;
	} else {
		selectedPlaceId.value = '';
	}
};

const handleOverlayDateRangeUpdate = (newDateRange: string) => {
	dateRange.value = newDateRange;

	// Parse the date range to update individual date fields
	if (newDateRange.includes(' → ')) {
		const dates = newDateRange.split(' → ');
		searchParams.checkin = dates[0]?.trim() || '';
		searchParams.checkout = dates[1]?.trim() || '';
	}
};

const handleOverlayPassengersUpdate = (newPassengers: PassengersType) => {
	passengers.value = { ...newPassengers };
	searchParams.adults = newPassengers.adults;
	updateGuestsDisplay();
};


// Clear form when page is activated (user navigates back)
onActivated(() => {
	console.log('🔄 Index page activated - clearing form to prevent stale data');
	clearForm();
});

</script>

<style scoped lang="scss">
/* ===================================
   HOTEL SEARCH PAGE - MAIN CONTAINER
   =================================== */

.hotel-search-page {
	/* Main container wrapper with smooth transitions */
	.container-wrapper {
		transition: all 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
		height: 100%;

		& > div {
			height: 100%;
		}
	}

	/* Responsive container with mobile-first approach */
	.container {
		width: 100%;
		height: 100%;
		margin: 0 auto;
		padding: 0 16px;
		max-width: 100%;

		/* Responsive breakpoints */
		@media (min-width: $br-tablet-sm) {
			max-width: 540px;
		}

		@media (min-width: $br-tablet) {
			max-width: 720px;
			padding: 0 20px;
		}

		@media (min-width: $br-desktop) {
			max-width: 960px;
		}

		@media (min-width: $br-desktop-lg) {
			max-width: 1140px;
			padding: 0 24px;
		}
	}

	/* Error section spacing with mobile-first approach */
	.error-section {
		padding: 24px 0;

		/* Responsive breakpoints */
		@media (min-width: $br-tablet-sm) {
			padding: 28px 0;
		}

		@media (min-width: $br-tablet) {
			padding: 32px 0;
		}

		@media (min-width: $br-desktop) {
			padding: 40px 0;
		}
	}
}

/* ===================================
   SEARCH HEADER SECTION
   =================================== */

.search-header {
	/* Main header container */
	width: 100%;
	min-height: 86vh;
	height: 100%;
	margin: 0 auto;
	transition: all 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
	position: relative;

	/* Transparent header navigation */
	.transparent-header {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		z-index: 100;
		padding: 20px 0;

		/* Responsive padding */
		@media (max-width: $br-tablet) {
			padding: 16px 0;
		}

		.transparent-header-content {
			max-width: 1200px;
			margin: 0 auto;
			padding: 0 24px;

			/* Responsive padding */
			@media (max-width: $br-tablet) {
				padding: 0 20px;
			}

			@media (max-width: $br-mobile) {
				padding: 0 16px;
			}
		}

		/* Navigation container */
		.transparent-nav {
			display: flex;
			justify-content: space-between;
			align-items: center;
			width: 100%;

			/* Logo link styling */
			.logo-link {
				transition: all 0.2s ease;
				height: 40px;
				width: 40px;
				background-color: var(--white);
				display: flex;
				align-items: center;
				justify-content: center;
				border-radius: 10px;

				&:hover {
					opacity: 0.8;
				}

				:deep(svg path) {
					stroke: #1692cc;
				}
			}

			/* Header call-to-action buttons */
			.header-ctas {
				display: flex;
				align-items: center;
				gap: 12px;

				/* User menu when authenticated */
				.user-menu {
					display: flex;
					align-items: center;
					gap: 12px;
					position: relative;

					/* User button */
					.user-button {
						display: flex;
						align-items: center;
						gap: 8px;
						padding: 10px 16px;
						border-radius: 80px;
						font-size: 14px;
						font-weight: 500;
						color: var(--white);
						background: rgba(255, 255, 255, 0.1);
						backdrop-filter: blur(10px);
						transition: all 0.2s ease;
						cursor: pointer;
						height: 40px;
						border: none;

						&:hover {
							background: rgba(255, 255, 255, 0.2);
						}

						.user-name {
							font-size: 14px;
							font-weight: 500;
							color: var(--white);
						}

						:deep(svg) {
							color: var(--white);
							transition: transform 0.2s ease;
						}

						/* Mobile responsive */
						@media (max-width: $br-mobile) {
							padding: 8px 12px;
							font-size: 13px;
						}
					}
				}

				/* Sign in button when not authenticated */
				.sign-in-btn {
					display: flex;
					align-items: center;
					gap: 8px;
					padding: 10px 16px;
					border-radius: 80px;
					font-size: 14px;
					font-weight: 500;
					color: var(--white);
					background: rgba(255, 255, 255, 0.1);
					backdrop-filter: blur(10px);
					transition: all 0.2s ease;
					cursor: pointer;
					height: 40px;

					&:hover {
						background: rgba(255, 255, 255, 0.2);
						border-color: rgba(255, 255, 255, 0.5);
					}

					:deep(svg) {
						color: var(--white);
					}

					/* Mobile responsive */
					@media (max-width: $br-mobile) {
						padding: 8px 12px;
						font-size: 13px;
					}
				}
			}
		}
	}

	/* Background image container */
	.search-header-image-container {
		position: absolute;
		top: -4px;
		left: 0;
		right: 0;
		bottom: 0;

		/* Skeleton loader for image loading state */
		.image-skeleton {
			position: absolute;
			top: 0;
			left: 0;
			right: 0;
			bottom: 0;
			background: linear-gradient(135deg, var(--neutral-200) 0%, var(--neutral-300) 50%, var(--neutral-200) 100%);
			overflow: hidden;

			/* Shimmer animation element */
			.skeleton-shimmer {
				position: absolute;
				top: 0;
				left: -100%;
				width: 100%;
				height: 100%;
				background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent);
				animation: shimmer 1.5s infinite;
			}
		}

		/* Background image */
		img {
			width: 100%;
			height: 100%;
			object-fit: cover;
			object-position: bottom;
			background-repeat: no-repeat;
			background-size: cover;
			background-position: bottom center;
			opacity: 1;
			transition: opacity 0.3s ease-in-out;

			&:not(.loaded) {
				opacity: 0;
			}
		}
	}

	/* Header content container */
	.search-header-content {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 16px;
		max-width: 1200px;
		margin: 0 auto;
		width: 100%;
		padding: 0 24px;
		padding-top: 160px;
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;

		/* Responsive padding */
		/* @media (max-width: $br-tablet-sm) {
			padding: 0 20px;
		} */

		@media (max-width: $br-mobile) {
			// padding: 0 16px;
		}
	}

	/* Header text content */
	.header-content {
		text-align: center;
		margin-bottom: 24px;

		/* Main heading */
		h1 {
			font-size: 56px;
			font-weight: 600;
			color: var(--white);
			font-family: 'Onest';

			/* Responsive font sizes */
			@media (max-width: $br-tablet) {
				font-size: 48px;
			}

			@media (max-width: $br-tablet-sm) {
				font-size: 40px;
			}

			@media (max-width: $br-mobile) {
				font-size: 32px;
				line-height: 1.2;
			}
		}

		/* Description text */
		p {
			font-size: 16px;
			opacity: 0.9;
			margin: 0;
			color: var(--neutral-600);

			/* Responsive font sizes */
			@media (max-width: $br-tablet-sm) {
				font-size: 15px;
			}

			@media (max-width: $br-mobile) {
				font-size: 14px;
			}
		}

		/* Responsive margins */
		@media (max-width: $br-tablet) {
			margin-bottom: 32px;
		}

		@media (max-width: $br-tablet-sm) {
			margin-bottom: 40px;
		}

		@media (max-width: $br-mobile) {
			margin-bottom: 32px;
		}
	}

	/* Error message styling */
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

		& :deep(svg path) {
			fill: rgba(220, 53, 69, 0.2);
			stroke: #dc3545;
		}

		/* Error dismiss button */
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

			& :deep(rect) {
				fill: var(--neutral-900);
			}

			& :deep(path) {
				stroke: var(--white);
			}

			/* Mobile responsive */
			@media (max-width: $br-mobile) {
				padding: 4px;
			}
		}

		/* Responsive styles */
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
	}
}

/* ===================================
   SEARCH FORM COMPONENTS
   =================================== */

.search-header .search-form {
	/* Main search form container */
	z-index: 10;
	width: 80%;
	height: 64px;
	position: relative;
	z-index: 0;
	display: flex;
	gap: 4px;
	align-items: center;
	padding: 4px 8px 4px 4px;
	background: rgba(255, 255, 255, 0.9);
	backdrop-filter: blur(10px);
	border-radius: 56px;
	max-width: 800px;

	/* Moving background animation element */
	.moving-background {
		position: absolute;
		top: 4px;
		height: calc(100% - 8px);
		background: var(--white);
		border-radius: 52px; /* Default fallback */
		transition:
			left 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94),
			width 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94),
			border-radius 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94),
			opacity 0.2s ease;
		opacity: 0;
		pointer-events: none;
		box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);

		&.active {
			opacity: 1;
		}

		/* Adaptive border radius based on focused input */
		&.destination {
			border-radius: 52px;
			box-shadow: 0px 0px 0px 2px var(--primary-500);
		}

		&.checkin {
			border-radius: 52px;
			box-shadow: 0px 0px 0px 2px var(--primary-500);
		}

		&.checkout {
			border-radius: 52px;
			box-shadow: 0px 0px 0px 2px var(--primary-500);
		}

		&.guests {
			border-radius: 52px;
			box-shadow: 0px 0px 0px 2px var(--primary-500);
		}
	}

	/* Divider lines between inputs */
	.divider {
		width: 1px;
		height: 70%;
		background: var(--neutral-500);
		opacity: 0.3;
		z-index: 1;
		position: relative;
	}

	/* Dates row wrapper - only visible in vertical layout */
	.dates-row {
		display: contents; /* Default: acts as if the element doesn't exist */

		/* In vertical layout, this becomes a flex container */
		@media (max-width: $br-tablet-lg) {
			display: flex;
			gap: 12px;
			width: 100%;
		}
	}

	/* Base input wrapper styling */
	.input-wrapper {
		display: flex;
		align-items: center;
		gap: 8px;
		height: 100%;
		padding: 0 16px;
		border: none;
		outline: none;
		color: var(--neutral-900);
		border-radius: 56px;
		position: relative;
		z-index: 1;
		transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
		cursor: pointer;

		/* Icon styling */
		:deep(svg path),
		:deep(svg circle),
		:deep(svg rect) {
			stroke: var(--primary-500) !important;
			border: 1px solid red;
		}

		/* Input field styling */
		input {
			height: 100%;
			width: 100%;
			border: none;
			outline: none;
			background: transparent;
			font-size: 14px;
			font-weight: 450;

			&::placeholder {
				color: var(--neutral-500);
				font-size: 14px;
			}
		}

		/* Guests display div styling (replaces input for guests) */
		.guests-display {
			height: 100%;
			width: 100%;
			display: flex;
			align-items: center;
			background: transparent;
			font-size: 14px;
			font-weight: 450;
			color: var(--neutral-900);
			cursor: pointer;
			outline: none; /* Remove default focus outline */

			&.placeholder {
				color: var(--neutral-500);
			}

			/* Focus state is handled by moving background, no additional styling needed */
		}

		/* Date display div styling (replaces input for checkin/checkout) */
		.date-display {
			height: 100%;
			width: 100%;
			display: flex;
			align-items: center;
			background: transparent;
			font-size: 14px;
			font-weight: 450;
			color: var(--neutral-900);
			cursor: pointer;
			outline: none; /* Remove default focus outline */

			&.placeholder {
				color: var(--neutral-500);
			}

			/* Focus state is handled by moving background, no additional styling needed */
		}

		/* Destination display div styling (replaces input for destination in vertical layout) */
		.destination-display {
			height: 100%;
			width: 100%;
			display: flex;
			align-items: center;
			background: transparent;
			font-size: 14px;
			font-weight: 450;
			color: var(--neutral-900);
			cursor: pointer;
			outline: none;

			&.placeholder {
				color: var(--neutral-500);
			}
		}
	}

	/* Specific input field styling */
	.destination-input {
		border-top-right-radius: 16px;
		border-bottom-right-radius: 16px;
		flex: 1;
		position: relative; /* Add relative positioning for dropdown */
	}

	.checkin-input,
	.checkout-input {
		border-radius: 16px;
		flex: 0 0 140px;
	}

	.guests-input {
		border-top-left-radius: 16px;
		border-bottom-left-radius: 16px;
		flex: 1;
	}

	/* Search button styling */
	.search-button {
		background: var(--primary-500);
		color: var(--white);
		border-radius: 50%;
		height: 48px;
		width: 48px;
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		transition: all 0.2s ease;
		position: relative;
		z-index: 2;

		&:hover {
			background: var(--primary-600);
		}
	}

	/* Desktop responsive adjustments */
	@media (max-width: $br-desktop) {
		.destination-input,
		.guests-input {
			flex: 1.5 !important;
			border-radius: 16px !important;
		}

		.checkin-input,
		.checkout-input {
			flex: 1 !important;
		}
	}

	/* Tablet responsive - vertical layout */
	@media (max-width: $br-tablet-lg) {
		width: 95%;
		height: auto;
		flex-direction: column;
		gap: 12px;
		padding: 16px;
		border-radius: 24px;

		/* Hide moving background on vertical layout */
		.moving-background {
			display: none !important;
		}

		/* Hide dividers in vertical layout */
		.divider {
			display: none;
		}

		/* Input wrapper adjustments for vertical layout */
		.input-wrapper {
			width: 100% !important;
			height: 56px !important;
			min-height: 56px !important;
			max-height: 56px !important;
			flex: none !important;
			border-radius: 16px !important;
			background: var(--white) !important;
			box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
			padding: 0 16px !important;
			cursor: pointer;

			&:focus-within {
				box-shadow:
					0px 0px 0px 2px var(--primary-500),
					0 2px 8px rgba(0, 0, 0, 0.06);
			}

			input,
			.guests-display,
			.date-display,
			.destination-display {
				height: 100% !important;
				font-size: 14px !important;
				cursor: pointer !important;
			}
		}

		/* Reset all specific input styles to ensure consistency */
		.destination-input,
		.guests-input {
			flex: none !important;
			width: 100% !important;
			height: 56px !important;
			border-radius: 16px !important;
		}

		/* Date inputs in vertical layout - side by side */
		.checkin-input,
		.checkout-input {
			flex: 1 !important;
			width: auto !important;
			height: 56px !important;
			border-radius: 16px !important;
		}

		/* Search button adjustments for vertical layout */
		.search-button {
			width: 100% !important;
			height: 56px !important;
			border-radius: 16px !important;
			margin-top: 4px;
			flex: none !important;
		}
	}

	/* Mobile responsive adjustments */
	@media (max-width: $br-mobile) {
		width: 100%;
		padding: 12px;
		gap: 8px;

		.input-wrapper {
			height: 52px;
			padding: 0 14px;

			input,
			.guests-display,
			.date-display,
			.destination-display {
				font-size: 16px; /* Prevent zoom on iOS */
			}
		}

		.search-button {
			height: 52px;
		}
	}
}

/* ===================================
   CONTENT SECTIONS
   =================================== */

/* Recent searches section */
.recent-searches-section {
	padding: 60px 0;
	width: 100%;
	// position: relative;
	// z-index: 1;

	/* Grid layout for recent search cards */
	.recent-searches-grid {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 20px;
		width: 100%;
		max-width: 100%;
		// overflow: hidden;

		/* Responsive grid adjustments */
		@media (max-width: $br-desktop-lg) {
			grid-template-columns: repeat(4, 1fr);
			gap: 18px;
		}

		@media (max-width: $br-desktop) {
			grid-template-columns: repeat(3, 1fr);
			gap: 16px;
		}

		@media (max-width: $br-tablet-lg) {
			grid-template-columns: repeat(2, 1fr);
			gap: 16px;
		}

		@media (max-width: $br-tablet) {
			grid-template-columns: repeat(2, 1fr);
			gap: 14px;
		}

		@media (max-width: $br-tablet-sm) {
			grid-template-columns: repeat(1, 1fr);
			gap: 12px;
		}

		@media (max-width: $br-mobile) {
			grid-template-columns: 1fr;
			gap: 12px;
		}
	}

	/* Responsive section padding */
	@media (max-width: $br-tablet) {
		padding: 48px 0;
	}

	@media (max-width: $br-tablet-sm) {
		padding: 40px 0;
	}

	@media (max-width: $br-mobile) {
		padding: 32px 0;
	}
}

/* Popular destinations section */
.popular-destinations-section {
	padding: 60px 0;
	background: var(--bg-surface);
	width: 100%;

	/* Grid layout for destination cards */
	.popular-destinations-grid {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 24px;
		width: 100%;
		max-width: 100%;

		/* Responsive grid adjustments */
		@media (max-width: $br-desktop-lg) {
			grid-template-columns: repeat(4, 1fr);
			gap: 20px;
		}

		@media (max-width: $br-desktop) {
			grid-template-columns: repeat(4, 1fr);
			gap: 18px;
		}

		@media (max-width: $br-tablet) {
			grid-template-columns: repeat(4, 1fr);
			gap: 16px;
		}

		@media (max-width: $br-tablet-sm) {
			grid-template-columns: repeat(4, 1fr);
			gap: 12px;
		}

		@media (max-width: $br-mobile) {
			grid-template-columns: repeat(4, 1fr);
			gap: 8px;
		}
	}

	/* Responsive section padding */
	@media (max-width: $br-tablet) {
		padding: 48px 0;
	}

	@media (max-width: $br-tablet-sm) {
		padding: 40px 0;
	}

	@media (max-width: $br-mobile) {
		padding: 32px 0;
	}
}

/* ===================================
   SHARED COMPONENTS
   =================================== */

/* Section title styling */
.section-title {
	font-size: 24px;
	color: var(--headline-color);
	margin-bottom: 32px;
	font-family: 'Onest';
	font-weight: 500;

	/* Responsive font sizes and margins */
	@media (max-width: $br-desktop) {
		font-size: 36px;
	}

	@media (max-width: $br-tablet) {
		font-size: 32px;
		margin-bottom: 28px;
	}

	@media (max-width: $br-tablet-sm) {
		font-size: 28px;
		margin-bottom: 24px;
	}

	@media (max-width: $br-mobile) {
		font-size: 24px;
		margin-bottom: 20px;
	}
}

/* ===================================
   DROPDOWN COMPONENTS
   =================================== */

/* Unified dropdown absolute positioning inside search form */
.unified-dropdown-absolute {
	position: absolute;
	top: calc(100% + 8px);
	left: 0;
	z-index: 1000;

	/* Destination state - align to destination input */
	&.dropdown-destination {
		/* left: 4px; */

		/* Mobile responsive */
		@media (max-width: $br-tablet) {
			left: 0;
			right: 0;
			width: 100%;
		}
	}

	/* Dates state - full width of search form */
	&.dropdown-dates {
		left: 0;
		right: 0;
		width: 100%;
	}

	/* Guests state - align to guests input (right side) */
	&.dropdown-guests {
		right: 0;
		left: auto;

		/* Mobile responsive */
		@media (max-width: $br-tablet) {
			left: 0;
			right: 0;
			width: 100%;
		}
	}

	/* Hide in vertical layout (mobile/tablet) */
	@media (max-width: $br-tablet) {
		display: none;
	}
}

/* ===================================
   ANIMATIONS & UTILITIES
   =================================== */

/* Shimmer animation for skeleton loader */
@keyframes shimmer {
	0% {
		left: -100%;
	}
	100% {
		left: 100%;
	}
}

</style>
