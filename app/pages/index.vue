<template>
	<div class="hotel-search-page">
		<div class="container-wrapper">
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

						<!-- Search Header -->
		<div key="search-header" class="search-header">
			<div class="container">
				<div class="header-content">
					<h1>Find the Best Hotels</h1>
					<!-- <p>Discover amazing stays for your next trip</p> -->
				</div>

				<!-- Search Form -->
						<div class="search-form">
							<div class="search-inputs" @keydown.enter="handleSearch">
								<div class="input-group">
									<!-- <label>Destination</label> -->
									<div class="destination-input-wrapper">
										<input
											type="text"
											v-model="searchParams.cityName"
											placeholder="Where are you going?"
											class="input-base destination-input"
											@keydown.enter="handleSearch"
											@input="handleCityInput"
											@focus="showDropdownOnFocus"
											@keydown="handleKeydown"
											@blur="hidePlacesDropdown"
											autocomplete="off"
										/>
										<Icon name="icons:location" class="destination-icon" size="20" />
									</div>
																											<Transition name="places-dropdown">
										<div v-if="showPlacesDropdown" class="places-dropdown-container">
											<!-- Near me option - only show when not searching -->
											<div
												v-if="!searchParams.cityName?.trim()"
												class="near-me-option"
												:class="{ 'is-selected': selectedPlaceIndex === -1 }"
												@click="selectNearMe"
											>
												<div class="near-me-icon">
													<Icon name="icons:location" size="20" />
												</div>
												<div class="near-me-content">
													<div class="near-me-title">Near me</div>
													<div class="near-me-subtitle">Enable location services</div>
												</div>
											</div>

											<!-- Search results -->
											<div v-if="placesSearchQuery" class="search-results">
												<div v-if="placesLoading" class="places-loading">
													<Icon name="icons:clock" size="16" mode="svg" />
													Searching places...
												</div>
												<ul v-else-if="places?.data?.length" class="places-list">
													<li
														v-for="(place, index) in places.data"
														:key="place.placeId"
														:class="{ 'is-selected': index === selectedPlaceIndex }"
														@click="selectPlace(place)"
														class="place-item"
													>
														<div class="place-main">
															<Icon name="icons:location" size="16" mode="svg" />
															<span class="place-name">{{ place.displayName }}</span>
														</div>
														<div class="place-address">{{ place.formattedAddress }}</div>
													</li>
												</ul>
												<div v-else-if="!placesLoading && placesSearchQuery" class="places-no-results">
													<Icon name="icons:location" size="16" mode="svg" />
													No places found for "{{ placesSearchQuery }}"
												</div>
											</div>

											<!-- Placeholder content during typing transition to prevent flickering -->
											<div v-else-if="searchParams.cityName?.trim() && !placesSearchQuery" class="places-typing">
												<div class="places-loading">
													<Icon name="icons:clock" size="16" mode="svg" />
													Searching places...
												</div>
											</div>
										</div>
									</Transition>
								</div>

								<div class="input-group">
									<InputSearch
										v-model="dateRange"
										type="datePicker"
										icon="calendar"
										placeholder="Check-in and check-out dates"
									/>
								</div>

								<div class="input-group">
									<InputSearch
										v-model="passengers"
										type="passengers"
										icon="users"
										placeholder="Select guests"
									/>
								</div>

								<!-- :disabled="isLoading || !searchParams.cityName" -->
								<Button @click="handleSearch" label="Search" size="large" variant="primary">
									<Icon v-show="isLoading" name="lucide:loader-circle" size="24" mode="svg" />
									<Icon v-show="!isLoading" name="lucide:search" size="24" mode="svg" />
									<!-- {{ isLoading ? 'Searching...' : 'Search Hotels' }} -->
								</Button>

								<!-- Quick test button -->
								<!-- <Button @click="testQuickSearch" type="button" label="Test NYC" size="large" variant="danger" /> -->
							</div>
						</div>
					</div>
				</div>

				<!-- Recent Searches Section -->
				<div key="recent-searches" class="recent-searches-section">
					<div class="container">
						<h2 class="recent-searches-title">Your recent searches</h2>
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
								@click="handleRecentSearchClick"
							/>
						</div>
					</div>
				</div>

				<!-- Recently Viewed Properties Section -->
				<div key="recently-viewed" class="recently-viewed-section">
					<div class="container">
						<h2 class="recently-viewed-title">Your recently viewed properties</h2>
						<div class="recently-viewed-grid">
							<RecentlyViewedPropertyCard
								v-for="property in recentlyViewedProperties"
								:key="property.id"
								:hotel-name="property.hotelName"
								:rating="property.rating"
								:review-count="property.reviewCount"
								:image-url="property.imageUrl"
								:hotel-id="property.hotelId"
								:location="property.location"
								:is-favorite-initial="property.isFavoriteInitial"
								@click="handlePropertyClick"
								@favorite-toggle="handleFavoriteToggle"
							/>
						</div>
					</div>
				</div>
			</TransitionGroup>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted } from 'vue';
import { useHead, useRouter, useRoute, navigateTo } from 'nuxt/app';
import type { PassengersType } from '~/types/search';
import Button from '~/components/ui/button.vue';
import RecentSearchCard from '~/components/RecentSearchCard.vue';
import RecentlyViewedPropertyCard from '~/components/RecentlyViewedPropertyCard.vue';
import { usePlaces } from '~/composables/liteapi/data/places/usePlaces';

// Define HotelSearchParams interface inline
interface HotelSearchParams {
	cityName: string;
	checkin: string;
	checkout: string;
	adults: number;
}

definePageMeta({
	layout: 'header',
});

// SEO and meta
useHead({
	title: 'Search Hotels - Find Your Perfect Stay',
	meta: [{ name: 'description', content: 'Search and discover hotels worldwide with liteAPI.' }],
});

// Composables
const router = useRouter();
const route = useRoute();

// Reactive state
const isLoading = ref(false);
const error = ref('');

// Places dropdown state
const showPlacesDropdown = ref(false);
const placesSearchQuery = ref('');
const selectedPlaceIndex = ref(-1);
const isInputFocused = ref(false);
let searchTimeout: NodeJS.Timeout | null = null;

// Use places composable
const { places, isLoading: placesLoading } = usePlaces(placesSearchQuery);

// Search parameters
const searchParams = reactive<HotelSearchParams>({
	cityName: '',
	checkin: '',
	checkout: '',
	adults: 2,
});

// Add placeId to track selected place
const selectedPlaceId = ref('');

// Form inputs
const dateRange = ref('');
const passengers = ref<PassengersType>({
	adults: 2,
	children: [],
	infantsOnLap: 0,
	students: 0,
});

// Recent searches static data
const recentSearches = ref([
	{
		id: 1,
		title: 'Stays in London',
		dates: 'Wed, Jul 23 – Fri, Jul 25',
		travelers: '2 travelers',
		rooms: '1 room',
		destination: 'London',
		checkin: '2024-07-23',
		checkout: '2024-07-25',
		adults: 2,
		children: 0,
	},
	{
		id: 2,
		title: 'Stays in Paris',
		dates: 'Mon, Aug 5 – Wed, Aug 7',
		travelers: '1 traveler',
		rooms: '1 room',
		destination: 'Paris',
		checkin: '2024-08-05',
		checkout: '2024-08-07',
		adults: 1,
		children: 0,
	},
	{
		id: 3,
		title: 'Stays in New York',
		dates: 'Sat, Sep 14 – Sun, Sep 15',
		travelers: '4 travelers',
		rooms: '2 rooms',
		destination: 'New York',
		checkin: '2024-09-14',
		checkout: '2024-09-15',
		adults: 4,
		children: 0,
	},
	{
		id: 4,
		title: 'Stays in Tokyo',
		dates: 'Thu, Oct 10 – Mon, Oct 14',
		travelers: '2 travelers',
		rooms: '1 room',
		destination: 'Tokyo',
		checkin: '2024-10-10',
		checkout: '2024-10-14',
		adults: 2,
		children: 0,
	},
]);

// Recently viewed properties static data
const recentlyViewedProperties = ref([
	{
		id: 1,
		hotelName: 'Strand Palace Hotel',
		rating: 9.0,
		reviewCount: 4195,
		imageUrl: '/images/hotels.png',
		hotelId: 'strand-palace',
		location: 'London',
		isFavoriteInitial: false,
	},
	{
		id: 2,
		hotelName: "St. James' Court, A Taj Hotel, London",
		rating: 9.0,
		reviewCount: 1587,
		imageUrl: '/images/hotels.png',
		hotelId: 'st-james-court',
		location: 'London',
		isFavoriteInitial: true,
	},
	{
		id: 3,
		hotelName: 'The Ritz London',
		rating: 8.8,
		reviewCount: 2341,
		imageUrl: '/images/hotels.png',
		hotelId: 'ritz-london',
		location: 'London',
		isFavoriteInitial: false,
	},
	{
		id: 4,
		hotelName: 'Claridge\'s',
		rating: 9.2,
		reviewCount: 1876,
		imageUrl: '/images/hotels.png',
		hotelId: 'claridges',
		location: 'London',
		isFavoriteInitial: true,
	},
]);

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

	console.log('📅 Frontend: Parsed dates - checkin:', checkin, 'checkout:', checkout);

	// Update searchParams with the parsed dates
	searchParams.checkin = checkin;
	searchParams.checkout = checkout;
	searchParams.adults = passengers.value.adults || 2;

	// Prepare occupancy data
	const occupancy = {
		adults: passengers.value.adults || 2,
		children: passengers.value.children?.length || 0
	};

	// Prepare search parameters for the new API
	const searchData = {
		placeID: selectedPlaceId.value,
		destination: searchParams.cityName,
		checkin,
		checkout,
		occupancy
	};

	console.log('✅ Frontend: Search data prepared:', JSON.stringify(searchData, null, 2));
	isLoading.value = true;
	error.value = '';

	try {
		console.log('🔍 Frontend: Redirecting to search page with params:', searchData);

		// Redirect to search page with query parameters - add timestamp to prevent caching
		const query = {
			placeID: selectedPlaceId.value,
			destination: searchParams.cityName,
			checkin: searchParams.checkin,
			checkout: searchParams.checkout,
			adults: (passengers.value.adults || 2).toString(),
			children: (passengers.value.children?.length || 0).toString(),
			// Add timestamp to force fresh navigation and prevent caching issues
			t: Date.now().toString(),
		};

		// Use navigateTo with replace: true to avoid caching issues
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

// Clear error function
const clearError = () => {
	error.value = '';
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
		infantsOnLap: 0,
		students: 0,
	};
	error.value = '';
	// Reset to default dates
	setDefaultDates();
};

// No need for image error handler since it's in the component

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
		showPlacesDropdown.value = true;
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

// Handle place selection
const selectPlace = (place: any) => {
	searchParams.cityName = place.displayName;
	selectedPlaceId.value = place.placeId; // Store the placeId
	placesSearchQuery.value = '';
	showPlacesDropdown.value = false;
	selectedPlaceIndex.value = -1;
};

// Handle "Near me" selection
const selectNearMe = () => {
	// For now, just set a placeholder text
	searchParams.cityName = 'Near me';
	selectedPlaceId.value = ''; // Clear placeId for near me
	placesSearchQuery.value = '';
	showPlacesDropdown.value = false;
	selectedPlaceIndex.value = -1;
	// TODO: Implement geolocation functionality later
};

// Handle keyboard navigation in dropdown
const handleKeydown = (event: KeyboardEvent) => {
	if (!showPlacesDropdown.value) return;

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
			showPlacesDropdown.value = false;
			selectedPlaceIndex.value = -1;
			break;
	}
};

// Show dropdown on focus
const showDropdownOnFocus = () => {
	isInputFocused.value = true;
	showPlacesDropdown.value = true;
	// Set appropriate selection based on whether there's text in input
	if (searchParams.cityName?.trim()) {
		selectedPlaceIndex.value = -1; // No initial selection when there's text
		// Trigger search for existing text
		placesSearchQuery.value = searchParams.cityName;
	} else {
		selectedPlaceIndex.value = -1; // Select "Near me" if input is empty
	}
};

// Hide dropdown when clicking outside
const hidePlacesDropdown = () => {
	setTimeout(() => {
		isInputFocused.value = false;
		showPlacesDropdown.value = false;
		selectedPlaceIndex.value = -1;
	}, 150);
};

// Handle recent search click
const handleRecentSearchClick = (search: any) => {
	// Pre-fill the search form with the selected recent search
	searchParams.cityName = search.destination;
	selectedPlaceId.value = ''; // Clear placeId since we don't have it for static data
	dateRange.value = `${search.checkin} → ${search.checkout}`;
	passengers.value.adults = search.adults;
	passengers.value.children = search.children ? Array(search.children).fill({}) : [];

	// Optionally trigger the search automatically
	// handleSearch();
};

// Handle recently viewed property click
const handlePropertyClick = (property: any) => {
	// Navigate to hotel detail page or trigger search for this property
	console.log('Property clicked:', property);
	// TODO: Navigate to hotel detail page
};

// Handle favorite toggle
const handleFavoriteToggle = (hotelId: string, isFavorite: boolean) => {
	console.log(`Hotel ${hotelId} favorite status: ${isFavorite}`);
	// TODO: Save favorite status to backend/local storage
};

// Initialize with default dates
onMounted(() => {
	// Set default dates
	if (!dateRange.value) {
		setDefaultDates();
	}
});

// Clear form when page is activated (user navigates back)
// onActivated(() => {
// 	console.log('🔄 Index page activated - clearing form to prevent stale data');
// 	clearForm();
// });
</script>

<style scoped lang="scss">
.hotel-search-page {
	/* height: 100vh; */


	.container-wrapper {
		transition: all 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
		height: 100%;

		& > div {
			height: 100%;
		}
	}

	// Consistent 1200px container for all sections
	.container {
		max-width: 1200px;
		margin: 0 auto;
		padding: 0 24px;
		height: 100%;

		@media (max-width: $br-tablet) {
			padding: 0 20px;
		}

		@media (max-width: $br-mobile) {
			padding: 0 16px;
		}
	}

	// Section spacing
	.error-section {
		padding: 40px 0;

		@media (max-width: $br-tablet) {
			padding: 32px 0;
		}

		@media (max-width: $br-mobile) {
			padding: 24px 0;
		}
	}
}

// Recent searches section styles
.recent-searches-section {
	padding: 60px 0;
	/* background: var(--neutral-100); */
	width: 100%;

	@media (max-width: $br-tablet) {
		padding: 48px 0;
	}

	@media (max-width: $br-mobile) {
		padding: 40px 0;
	}

	.recent-searches-title {
		font-size: 28px;
		color: var(--headline-color);
		margin: 0 0 32px 0;
		text-align: center;
		font-family: var(--font-libre);

		@media (max-width: $br-tablet) {
			font-size: 28px;
			margin-bottom: 24px;
		}

		@media (max-width: $br-mobile) {
			font-size: 24px;
			margin-bottom: 20px;
		}
	}

	.recent-searches-grid {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 20px;
		justify-items: center;

		@media (max-width: $br-desktop) {
			grid-template-columns: repeat(2, 1fr);
			gap: 20px;
		}

		@media (max-width: $br-tablet) {
			grid-template-columns: repeat(2, 1fr);
			gap: 16px;
		}

		@media (max-width: $br-mobile) {
			grid-template-columns: 1fr;
			gap: 16px;
		}
	}
}

// Recently viewed properties section styles
.recently-viewed-section {
	padding: 60px 0;
	background: var(--white);
	width: 100%;

	@media (max-width: $br-tablet) {
		padding: 48px 0;
	}

	@media (max-width: $br-mobile) {
		padding: 40px 0;
	}

	.recently-viewed-title {
		font-size: 28px;
		color: var(--headline-color);
		margin: 0 0 32px 0;
		text-align: center;
		font-family: var(--font-libre);

		@media (max-width: $br-tablet) {
			font-size: 28px;
			margin-bottom: 24px;
		}

		@media (max-width: $br-mobile) {
			font-size: 24px;
			margin-bottom: 20px;
		}
	}

	.recently-viewed-grid {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 20px;
		justify-items: center;

		@media (max-width: $br-desktop) {
			grid-template-columns: repeat(2, 1fr);
			gap: 20px;
		}

		@media (max-width: $br-tablet) {
			grid-template-columns: repeat(2, 1fr);
			gap: 16px;
		}

		@media (max-width: $br-mobile) {
			grid-template-columns: 1fr;
			gap: 16px;
		}
	}
}

.search-header {
	width: 100%;
	height: 80vh;
	margin: 0 auto;
	min-height: 600px;
	display: flex;
	flex-direction: column;
	justify-content: center;
	align-items: center;
	transition: all 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);

	background-image: url('/images/hero-bg.png');
	background-size: contain;
	background-position: center;
	background-repeat: no-repeat;

	.container {
		height: 100%;
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
	}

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
		text-align: center;
		margin-bottom: 24px;

		@media (max-width: $br-tablet) {
			margin-bottom: 32px;
		}

		@media (max-width: $br-mobile) {
			margin-bottom: 24px;
		}

		h1 {
			font-family: var(--font-libre);
			font-size: 48px;
			font-weight: 700;
			color: var(--headline-color);
			/* margin-bottom: 12px; */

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
			color: var(--neutral-600);

			@media (max-width: $br-tablet) {
				font-size: 15px;
			}

			@media (max-width: $br-mobile) {
				font-size: 14px;
			}
		}
	}

	.search-form {
		z-index: 10;
		width: 80%;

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
			gap: 8px;
			align-items: end;
			padding: 24px;

			&::before {
				content: '';
				position: absolute;
				width: 100%;
				height: 100%;
				/* background: linear-gradient(
					90deg,
					rgba(255, 21, 68, 0.8) 15%,
					rgba(255, 134, 20, 0.8) 50%,
					rgba(237, 225, 9, 0.8) 100%
				); */
				background: linear-gradient(
					90deg,
					rgba(255, 255, 255, 0.2) 0%,
					rgba(255, 255, 255, 0.1) 100%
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
				background: rgba(255, 255, 255, 0.9);
				backdrop-filter: blur(4px);
				/* box-shadow:
					0px 2px 8px 0px rgba(39, 36, 41, 0.1),
					0px 0px 2px 0px rgba(39, 36, 41, 0.1); */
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

				// Destination input specific styles
				&:first-child {
					position: relative;

					.destination-input-wrapper {
						position: relative;
						display: flex;
						align-items: center;


						.destination-input {
							padding-right: 40px;

							&:focus {
								border-color: var(--primary-500);
								box-shadow: 0 0 0 3px rgba(3, 143, 163, 0.1);
							}
						}

						.destination-icon {
							position: absolute;
							right: 12px;
							color: var(--neutral-500);
							pointer-events: none;
						}
					}

					.places-dropdown-container {
						min-width: 300px;
						position: absolute;
						top: 100%;
						left: 0;
						right: 0;
						z-index: 1000;
						background: var(--white);
						border: 1px solid var(--neutral-300);
						border-radius: 12px;
						box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
						margin-top: 4px;
						max-height: 300px;
						overflow-y: auto;

						scrollbar-width: none;
						-ms-overflow-style: none;
						&::-webkit-scrollbar {
							display: none;
						}

						.near-me-option {
							padding: 16px;
							display: flex;
							align-items: center;
							gap: 12px;
							cursor: pointer;
							transition: background-color 0.2s ease;
							border-bottom: 1px solid var(--neutral-200);

							&:hover,
							&.is-selected {
								background-color: var(--primary-100);
							}

							.near-me-icon {
								width: 40px;
								height: 40px;
								border-radius: 12px;
								display: flex;
								align-items: center;
								justify-content: center;
								flex-shrink: 0;

								:deep(svg) {
									color: white;
								}
							}

							.near-me-content {
								flex: 1;

								.near-me-title {
									font-weight: 600;
									color: var(--neutral-900);
									font-size: 15px;
									margin-bottom: 2px;
								}

								.near-me-subtitle {
									font-size: 13px;
									color: var(--neutral-600);
									line-height: 1.2;
								}
							}
						}

						.search-results,
						.places-typing {
							// No additional padding needed
						}

						.places-loading,
						.places-no-results {
							padding: 16px;
							display: flex;
							align-items: center;
							gap: 8px;
							color: var(--neutral-600);
							font-size: 14px;
						}

						.places-loading {
							:deep(svg) {
								animation: spin 1s linear infinite;
							}
						}

						.places-no-results {
							:deep(svg) {
								color: var(--neutral-500);
							}
						}

						.places-list {
							list-style: none;
							padding: 8px;
							margin: 0;

							.place-item {
								padding: 12px 16px;
								cursor: pointer;
								transition: background-color 0.2s ease;
								border-radius: 8px;

								&:last-child {
									border-bottom: none;
								}

								&:hover,
								&.is-selected {
									background-color: var(--primary-100);
								}

								.place-main {
									display: flex;
									align-items: center;
									gap: 8px;
									margin-bottom: 4px;

									:deep(svg) {
										color: var(--primary-600);
										flex-shrink: 0;
									}

									.place-name {
										font-weight: 500;
										color: var(--neutral-900);
										font-size: 14px;
									}
								}

								.place-address {
									font-size: 12px;
									color: var(--neutral-600);
									margin-left: 24px;
									line-height: 1.3;
								}
							}
						}
					}
				}

				label {
					font-size: 14px;
					font-weight: 500;
					color: var(--neutral-900);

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

// Places dropdown transition styles
.places-dropdown-enter-active {
	transition: all 0.3s ease-out;
}

.places-dropdown-leave-active {
	transition: all 0.3s ease-in;
}

.places-dropdown-enter-from {
	opacity: 0;
	transform: translateY(-10px);
}

.places-dropdown-leave-to {
	opacity: 0;
	transform: translateY(10px);
}

.places-dropdown-enter-to,
.places-dropdown-leave-from {
	opacity: 1;
	transform: translateY(0);
}

// Animations
@keyframes spin {
	from {
		transform: rotate(0deg);
	}
	to {
		transform: rotate(360deg);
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
