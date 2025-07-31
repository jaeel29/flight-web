<template>
	<div class="hotel-page-wrapper">
		<div class="hotel-details-page">
			<div class="loading-state" v-if="isLoading">
				<div class="loading-container">
					<HotelDetailsSkeleton />
				</div>
			</div>

			<div class="error-message" v-if="error">
				<div class="error-container">
					<h3>Error Loading Hotel</h3>
					<p>{{ error }}</p>
					<Button @click="$router.go(-1)" label="Go Back" />
				</div>
			</div>

			<!-- {{ hotel }} -->
			<!-- Hotel Details -->
			<div v-if="hotel && hotel.data?.name" class="hotel-details">
				<div class="hotel-details-container">
					<!-- Back Navigation -->
					<div class="back-nav-container">
						<div class="back-nav" @click="goBackToSearch">
							<button class="back-button">
								<Icon name="lucide:arrow-left" class="back-icon" size="14" />
								Go back to search
							</button>
						</div>
					</div>

					<!-- Hotel Header -->
					<HotelHeader 
						:hotel="hotel" 
						:retail-rate="retailRateFromSearch"
						@open-image-carousel="openImageCarousel" 
						@show-all-photos="showAllPhotos" 
						@open-reviews-modal="handleOpenReviewsModal"
						@scroll-to-rooms="scrollToRooms"
					/>

					<!-- Hotel Information Tabs -->
					<div ref="tabNavRef" class="tab-nav" :class="{ 'tab-nav--visible': showTabNav }">
						<div class="tab-indicator" :style="backgroundStyle"></div>
						<button
							v-for="tab in tabs"
							:key="tab.id"
							@click="scrollToSection(tab.id)"
							:class="{ active: activeTab === tab.id }"
							class="tab-button"
						>
							{{ tab.label }}
						</button>
					</div>

					<div class="divider"></div>

					<HotelDescription :description="hotel?.data?.hotelDescription" />

					<div class="divider"></div>

					<HotelAmenities
						v-if="hotel && hotel.data?.hotelFacilities && hotel.data.hotelFacilities.length > 0"
						:amenities="hotel.data.hotelFacilities"
					/>

					<RoomRates
						ref="roomRatesRef"
						:room-rates-data="roomRatesData"
						:room-rates-loading="roomRatesLoading"
						:room-rates-error="roomRatesError"
						:checkin="searchParams.checkin"
						:checkout="searchParams.checkout"
						:hotel-details="hotel?.data || null"
						@book-room="handleBookRoom"
					/>

					<HotelReviews
						:hotel-id="hotelId"
						:reviews="{
							score: hotel?.data?.rating || 0,
							count: hotel?.data?.reviewCount || 0,
						}"
						:display-reviews="displayReviews"
						:average-rating="reviewsAverageRating || null"
						:total-reviews-count="reviewsTotalCount"
						:rating-categories="ratingCategories"
						@open-reviews-modal="handleOpenReviewsModal"
					/>

					<div class="divider"></div>

					<!-- <HotelPolicies /> -->
				</div>
			</div>
		</div>

		<!-- Image Carousel Modal -->
		<ImageCarousel
			v-model:visible="showImageCarousel"
			:images="carouselImages"
			:initial-index="currentImageIndex"
			@close="closeImageCarousel"
		/>

		<!-- Reviews Modal -->
		<ReviewsModal
			v-model="showReviewsModal"
			:reviews="allReviews"
			:average-rating="reviewsAverageRating || 0"
			:total-reviews-count="reviewsTotalCount"
			:rating-categories="ratingCategories"
			:loading="isReviewsDataLoading"
			@update:model-value="closeReviewsModal"
		/>

		<!-- Booking Preview Modal -->
		<BookingPreviewModal
			v-model="showBookingPreview"
			:is-loading="isBookingDataLoading"
			:is-creating-prebook="isCreatingPrebook"
			:room-data="selectedRoomData"
			:hotel-data="hotel?.data"
			:booking-dates="{
				checkin: searchParams.checkin,
				checkout: searchParams.checkout,
			}"
			@close="closeBookingPreview"
			@proceed-with-booking="proceedWithBooking"
		/>

		<!-- Booking Error Modal -->
		<BookingErrorModal 
			v-model="showBookingErrorModal"
			:error-message="bookingErrorMessage"
			@refresh="handleRefreshPage"
			@update:model-value="(value) => { if (!value) bookingErrorMessage = ''; }"
		/>
	</div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue';
import { useHead, useRoute, useRouter, navigateTo } from 'nuxt/app';
import { useHotelDetails } from '~/composables/liteapi/data/hotels/useHotelDetails';
import { useHotelRates } from '~/composables/liteapi/rates/useHotelRates';
import { useHotelReviews } from '~/composables/liteapi/data/hotels/useHotelReviews';
import type { HotelData } from '~/types/liteAPI/rates/hotels-rates';
import type { HotelDetailResponse } from '~/types/liteAPI/hotel-data/hotels/hotel-details';
import ImageCarousel from '~/components/shared/ImageCarousel.vue';
import HotelDetailsSkeleton from '~/components/hotel/HotelDetailsSkeleton.vue';
import RoomRates from '~/components/hotel/RoomRates.vue';
import HotelHeader from '~/components/hotel/detail/HotelHeader.vue';
import HotelDescription from '~/components/hotel/detail/HotelDescription.vue';
import HotelAmenities from '~/components/hotel/detail/HotelAmenities.vue';
import HotelReviews from '~/components/hotel/detail/HotelReviews.vue';
// import HotelLocation from '~/components/hotel/detail/HotelLocation.vue';
import ReviewsModal from '~/components/modals/ReviewsModal.vue';
import BookingPreviewModal from '~/components/booking/BookingPreviewModal.vue';
import BookingErrorModal from '~/components/modals/BookingErrorModal.vue';
import Button from '~/components/ui/button.vue';
import { useBookingStore } from '~/stores/booking';
import { usePrebook } from '~/composables/liteapi/booking/usePrebook';

definePageMeta({
	layout: 'header-layout',
});

// ============================================================================
// ROUTE AND NAVIGATION SETUP
// ============================================================================
const route = useRoute();
const router = useRouter();
const hotelId = route.query.id as string;

// ============================================================================
// COMPOSABLES
// ============================================================================
// Hotel details composable - use new useAsyncData pattern
const {
	hotelDetails: hotelDetailsData,
	isLoading: hotelDetailsLoading,
	error: hotelDetailsError,
} = useHotelDetails(hotelId);

// Room rates composable - use new useAsyncData pattern
const roomRatesParams = ref({
	checkin: '',
	checkout: '',
	occupancies: [{ adults: 2 }],
	hotelIds: [hotelId],
	countryCode: '',
	currency: 'USD',
	guestNationality: 'US',
});

const {
	pending: roomRatesLoading,
	error: roomRatesAsyncError,
	refresh: refreshRoomRates,
	hotels: roomRatesHotels,
} = useHotelRates(roomRatesParams, {
	immediate: false,
	watch: false,
	server: false, // Client-side only for room rates
});

// Booking store
const bookingStore = useBookingStore();

// Prebook composable
const { createPrebook } = usePrebook();

// Hotel reviews composable
const { fetchHotelReviews, transformReviewForDisplay, getAverageRating } = useHotelReviews(hotelId);

// Template refs
const roomRatesRef = ref<InstanceType<typeof RoomRates> | null>(null);

// ============================================================================
// REACTIVE STATE
// ============================================================================
// Hotel details state (derived from composable)
const isLoading = computed(() => hotelDetailsLoading.value);
const error = computed(() => hotelDetailsError.value?.message || '');
const hotel = computed(() => {
	console.log('🏨 Hotel Detail: Hotel data computed:', {
		hasData: !!hotelDetailsData.value,
		raw: hotelDetailsData.value,
	});
	return hotelDetailsData.value as HotelDetailResponse | null;
});

// Room rates state (using composable states)
const roomRatesError = computed(() => roomRatesAsyncError.value?.message || '');
const roomRatesData = computed(() => {
	// Get the hotel data for current hotel from the rates response
	if (roomRatesHotels.value && roomRatesHotels.value.length > 0) {
		return roomRatesHotels.value.find((hotelData: HotelData) => hotelData.hotelId === hotelId) || null;
	}
	return null;
});

// Navigation state
const activeTab = ref('overview');
const tabNavRef = ref<HTMLElement | null>(null);

// Scroll navigation state
const isScrolling = ref(false);
const showTabNav = ref(false);

// Booking preview state
const showBookingPreview = ref(false);
const selectedRoomData = ref<{
	rate: any;
	roomType: any;
} | null>(null);
const isCreatingPrebook = ref(false);
const isBookingDataLoading = ref(false);

// Reviews modal state
const showReviewsModal = ref(false);
const isReviewsDataLoading = ref(false);

// Reviews data state
const apiReviews = ref<any[]>([]);
const reviewsAverageRating = ref<number | null>(null);
const reviewsTotalCount = ref<string | number | null>(null);

// Booking error modal state
const showBookingErrorModal = ref(false);
const bookingErrorMessage = ref('');

// Rating categories with icons and scores
const ratingCategories = [
	{ name: 'Cleanliness', icon: 'lucide:sparkles', score: 4.8 },
	{ name: 'Accuracy', icon: 'lucide:check-circle', score: 4.7 },
	{ name: 'Check-in', icon: 'lucide:key', score: 4.9 },
	{ name: 'Communication', icon: 'lucide:message-circle', score: 4.8 },
	{ name: 'Location', icon: 'lucide:map-pin', score: 4.6 },
	{ name: 'Value', icon: 'lucide:dollar-sign', score: 4.5 },
];

// Computed properties for reviews display
const displayReviews = computed(() => {
	if (apiReviews.value && apiReviews.value.length > 0) {
		// Filter out empty reviews and those with insufficient content
		const validReviews = apiReviews.value.filter((review) => {
			// Combine all review content
			const combinedContent = [review.headline || '', review.pros || '', review.cons || ''].join(' ').trim();
			// Must have content and be at least 20 characters long
			return combinedContent.length >= 20;
		});

		return validReviews
			.sort((a, b) => (b.averageScore || 0) - (a.averageScore || 0))
			.slice(0, 4)
			.map((review, index) => transformReviewForDisplay(review, index));
	}
	return [];
});

// All reviews for modal display
const allReviews = computed(() => {
	if (apiReviews.value && apiReviews.value.length > 0) {
		// Filter out empty reviews and those with insufficient content
		const validReviews = apiReviews.value.filter((review) => {
			// Combine all review content
			const combinedContent = [review.headline || '', review.pros || '', review.cons || ''].join(' ').trim();
			// Must have content and be at least 20 characters long
			return combinedContent.length >= 20;
		});

		return validReviews
			.sort((a, b) => (b.averageScore || 0) - (a.averageScore || 0))
			.map((review, index) => transformReviewForDisplay(review, index));
	}
	return [];
});


// ============================================================================
// SEARCH PARAMETERS STATE
// ============================================================================
// Search parameters passed from hotel search page
const searchParams = ref<{
	checkin: string;
	checkout: string;
	adults: number;
	currency: string;
	guestNationality: string;
	countryCode: string;
	city: string;
}>({
	checkin: '',
	checkout: '',
	adults: 2,
	currency: 'USD',
	guestNationality: 'US',
	countryCode: '',
	city: '',
});

// Retail rate from search page
const retailRateFromSearch = ref<{
	amount: number;
	currency: string;
} | null>(null);

// ============================================================================
// IMAGE AND CAROUSEL STATE
// ============================================================================
// Image loading states for rooms (other image states moved to HotelHeader component)
const roomImagesLoading = ref<{ [key: string]: boolean }>({});

// Image carousel modal state
const showImageCarousel = ref(false);
const currentImageIndex = ref(0);
const carouselImages = ref<string[]>([]);

// Tab configuration
const tabs = [
	// { id: 'overview', label: 'Overview' },
	{ id: 'photos', label: 'Photos' },
	{ id: 'amenities', label: 'Amenities' },
	{ id: 'rooms', label: 'Rooms' },
	{ id: 'reviews', label: 'Guest Reviews' },
	// { id: 'policies', label: 'Policies' },
	// { id: 'location', label: 'Location' },
];

// Ensure first tab is selected by default
activeTab.value = tabs[0]?.id || 'photos';

// Background styling (similar to headerSearch.vue)
const backgroundStyle = ref({
	transform: 'translateX(0px)',
	width: '0px',
	height: '0px',
	opacity: '1',
});

// Get active tab index
const getActiveTabIndex = () => {
	return tabs.findIndex((tab) => tab.id === activeTab.value);
};

// Update tab indicator position
const updateTabIndicator = () => {
	nextTick(() => {
		const container = tabNavRef.value;
		if (!container) {
			return;
		}

		const tabButtons = container.querySelectorAll('.tab-button');
		const activeIndex = getActiveTabIndex();
		const activeButton = tabButtons[activeIndex] as HTMLElement;

		if (!activeButton || activeIndex === -1) {
			return;
		}

		// Get the position of the active button relative to the container
		const containerRect = container.getBoundingClientRect();
		const buttonRect = activeButton.getBoundingClientRect();

		// Calculate offset from container padding (12px)
		const translateX = buttonRect.left - containerRect.left - 12;
		const width = buttonRect.width;
		const height = buttonRect.height;

		backgroundStyle.value = {
			transform: `translateX(${translateX}px)`,
			width: `${width}px`,
			height: `${height}px`,
			opacity: '1',
		};
	});
};

// Handle scrolling to sections
const scrollToSection = (sectionId: string) => {
	isScrolling.value = true;

	// Special handling for first tab - scroll to top of page
	if (sectionId === tabs[0]?.id) {
		window.scrollTo({
			top: 0,
			behavior: 'smooth',
		});
	} else {
		// For other tabs, scroll to section with offset
		const element = document.getElementById(sectionId);
		if (element) {
			const elementTop = element.offsetTop;
			const offset = 80; // Adjust this value to control spacing from previous section
			const scrollToPosition = elementTop - offset;

			window.scrollTo({
				top: Math.max(0, scrollToPosition), // Ensure we don't scroll above page top
				behavior: 'smooth',
			});
		}
	}

	activeTab.value = sectionId;
	updateTabIndicator();

	// Reset scrolling flag after animation
	setTimeout(() => {
		isScrolling.value = false;
	}, 1000);
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================
/**
 * Initialize room images loading states
 * Creates loading state tracking for each room's photos
 */
const initializeRoomImagesLoading = () => {
	if (hotel.value?.data?.rooms) {
		const loadingStates: { [key: string]: boolean } = {};
		hotel.value.data.rooms.forEach((room: any) => {
			if (room.photos && room.photos.length > 0) {
				loadingStates[room.id] = true;
			}
		});
		roomImagesLoading.value = loadingStates;
	}
};

// ============================================================================
// HOTEL DETAILS FETCHING LOGIC
// ============================================================================
// Watch for hotel details data to set page metadata
watch(
	hotel,
	(newHotel) => {
		if (newHotel?.data) {
			console.log('✅ Hotel Detail: Data loaded from useAsyncData for:', hotelId);

			initializeRoomImagesLoading();

			// Set page title
			useHead({
				title: `${newHotel.data.name} - Hotel Details`,
				meta: [
					{
						name: 'description',
						content: `Book ${newHotel.data.name} in ${newHotel.data.city}, ${newHotel.data.country}. ${newHotel.data.starRating} star hotel.`,
					},
				],
			});

			// Ensure first tab is active after data is loaded
			nextTick(() => {
				ensureFirstTabActive();
			});
		}
	},
	{ immediate: true }
);

// Hotel details fetching is now handled automatically by useAsyncData composable

// ============================================================================
// ROOM RATES FETCHING LOGIC
// ============================================================================
/**
 * Fetches room rates for the current hotel
 * Uses the improved composable for better state management
 */
const fetchRoomRates = async () => {
	const searchData = searchParams.value;

	console.log('🏨 Hotel Detail: Starting room rates fetch with params:', {
		hotelId: hotelId,
		searchData,
		hotelData: hotel.value?.data
			? {
					city: hotel.value.data.city,
					country: hotel.value.data.country,
				}
			: null,
	});

	// Validate required parameters
	if (!hotelId || !searchData.checkin || !searchData.checkout || !hotel.value?.data) {
		console.log('⚠️ Hotel Detail: Missing required parameters for room rates');
		console.log('Missing:', {
			hotelId: !hotelId,
			checkin: !searchData.checkin,
			checkout: !searchData.checkout,
			hotelData: !hotel.value?.data,
			hasCountryCode: !!searchData.countryCode,
		});
		return;
	}

	// Extract location data from loaded hotel
	const countryCode = searchData.countryCode || 'US';
	console.log('🌍 Hotel Detail: Using country code:', countryCode);

	try {
		// Update parameters for the composable
		roomRatesParams.value = {
			checkin: searchData.checkin,
			checkout: searchData.checkout,
			countryCode: countryCode,
			currency: searchData.currency,
			guestNationality: searchData.guestNationality,
			occupancies: [{ adults: searchData.adults }],
			hotelIds: [hotelId],
		};

		console.log('📡 Hotel Detail: Room rates request payload:', roomRatesParams.value);

		// Refresh rates with new parameters
		await refreshRoomRates();

		console.log('✅ Hotel Detail: Room rates fetch completed');
	} catch (error: any) {
		console.error('💥 Hotel Detail: Error fetching room rates:', error);
	}
};

/**
 * Show all hotel photos in carousel modal
 */
const showAllPhotos = () => {
	openImageCarousel(0);
};

/**
 * Open image carousel modal with specified image index
 * @param imageIndex - Index of the image to show initially
 */
const openImageCarousel = (imageIndex: number = 0) => {
	if (hotel.value?.data?.hotelImages && hotel.value.data.hotelImages.length > 0) {
		carouselImages.value = hotel.value.data.hotelImages.map((img: any) => img.url);
		currentImageIndex.value = Math.max(0, Math.min(imageIndex, hotel.value.data.hotelImages.length - 1));
		showImageCarousel.value = true;
	} else {
		console.warn('No photos available for carousel');
	}
};

/**
 * Close image carousel modal
 */
const closeImageCarousel = () => {
	showImageCarousel.value = false;
};

/**
 * Navigate back to search page with preserved search parameters
 * Forces full page navigation to ensure search component is re-mounted
 */
const goBackToSearch = () => {
	// Check if we have search parameters in the current route
	const currentQuery = route.query;

	if (currentQuery.city || currentQuery.checkin || currentQuery.checkout) {
		// Force a full page navigation instead of SPA navigation
		// This ensures the search page component is completely re-mounted
		const searchUrl = `/hotel/search?city=${currentQuery.city}&checkin=${currentQuery.checkin}&checkout=${currentQuery.checkout}&adults=${currentQuery.adults}&currency=${currentQuery.currency}&guestNationality=${currentQuery.guestNationality}&countryCode=${currentQuery.countryCode || ''}`;

		console.log('🔄 Hotel Detail: Forcing full page navigation to:', searchUrl);
		window.location.href = searchUrl;
	} else {
		// Fallback to regular back navigation
		router.go(-1);
	}
};

/**
 * Scroll to the room rates section
 */
const scrollToRooms = () => {
	scrollToSection('rooms');
};

// ============================================================================
// TAB NAVIGATION LOGIC
// ============================================================================
/**
 * Watch for activeTab changes to update tab indicator position
 */
watch(activeTab, () => {
	updateTabIndicator();
});

/**
 * Ensure first tab is visually active with proper indicator position
 */
const ensureFirstTabActive = () => {
	if (activeTab.value === tabs[0]?.id) {
		updateTabIndicator();
	}
};

/**
 * Handle scroll detection for active tab updates and tab navigation visibility
 * Updates active tab based on scroll position and shows/hides floating tab nav
 */
const handleScroll = () => {
	// Check if we should show the tab navigation
	const hotelImagesSection = document.getElementById('photos');
	if (hotelImagesSection) {
		const imagesSectionBottom = hotelImagesSection.offsetTop + hotelImagesSection.offsetHeight;
		const shouldShow = window.scrollY > imagesSectionBottom - 100;

		if (shouldShow !== showTabNav.value) {
			showTabNav.value = shouldShow;
		}
	}

	if (isScrolling.value || !showTabNav.value) return;

	const scrollPosition = window.scrollY + 150; // Offset for sticky header
	let newActiveTab = tabs[0]?.id || 'photos';

	for (const tab of tabs) {
		const element = document.getElementById(tab.id);
		if (element && element.offsetTop <= scrollPosition) {
			newActiveTab = tab.id;
		}
	}

	if (newActiveTab !== activeTab.value) {
		activeTab.value = newActiveTab;
		updateTabIndicator();
	}
};

// ============================================================================
// BOOKING HANDLING
// ============================================================================

/**
 * Handle book room event from RoomRates component
 * Directly navigates to checkout without showing modal
 */
const handleBookRoom = async (bookingData: { rate: any; roomType: any }) => {
	console.log('🏨 Hotel page received book room event:', bookingData);

	// Store the selected room data
	selectedRoomData.value = bookingData;

	// Directly proceed with booking without showing modal
	await proceedWithBooking();
};

/**
 * Proceed with booking - creates prebook first, then navigates to checkout
 */
const proceedWithBooking = async () => {
	if (!selectedRoomData.value || !hotel.value) {
		console.error('❌ Missing booking data or hotel info');
		return;
	}

	isCreatingPrebook.value = true;

	try {
		console.log('🔄 Creating prebook using composable...');

		// Create prebook request
		const prebookRequestData = {
			offerId: selectedRoomData.value.roomType.offerId,
			sessionId: roomRatesData.value?.sessionId,
		};

		// Use the prebook composable
		const prebookResponse = await createPrebook(prebookRequestData);

		console.log('✅ Prebook created successfully via composable:', prebookResponse);

		// Prepare complete booking data for checkout
		const bookingData = {
			// Prebook data
			prebookId: prebookResponse.data.prebookId,
			offerId: prebookResponse.data.offerId,

			// Hotel information for summary
			hotel: {
				id: hotel.value.data?.id || hotelId,
				name: hotel.value.data?.name || '',
				starRating: hotel.value.data?.starRating || 4,
				rating: hotel.value.data?.rating || null,
				address: hotel.value.data?.address || `${hotel.value.data?.city}, ${hotel.value.data?.country}`,
				imageUrl: hotel.value.data?.hotelImages?.[0]?.url || '/images/hotels.png',
			},
			// Selected room information
			room: {
				name: selectedRoomData.value.rate.name,
				adultCount: selectedRoomData.value.rate.adultCount,
				boardName: selectedRoomData.value.rate.boardName,
				price: {
					amount: selectedRoomData.value.rate.retailRate.total[0]?.amount || 0,
					currency: selectedRoomData.value.rate.retailRate.total[0]?.currency || 'USD',
				},
				offerId: selectedRoomData.value.roomType.offerId,
			},
			// Booking parameters
			searchParams: {
				checkin: searchParams.value.checkin,
				checkout: searchParams.value.checkout,
				adults: searchParams.value.adults,
				currency: searchParams.value.currency || 'USD',
				guestNationality: searchParams.value.guestNationality,
				countryCode: searchParams.value.countryCode,
				city: searchParams.value.city,
			},
			// Prebook response data
			prebookData: prebookResponse.data,
		};

		// Store booking data in Pinia store
		bookingStore.setBookingData(bookingData);

		console.log('✅ Navigating to checkout with prebook created');

		// Close the booking preview modal before navigation
		showBookingPreview.value = false;

		// Prepare checkout URL parameters for better structure and tracking
		const checkoutParams = {
			prebookId: prebookResponse.data.prebookId,
			checkin: searchParams.value.checkin,
			checkout: searchParams.value.checkout,
			adults: searchParams.value.adults.toString(),
			children: '0', // Default to 0 children for now, can be enhanced later
			rooms: '1', // Default to 1 room, can be enhanced based on occupancies
			hotelId: hotel.value.data?.id || hotelId,
			placeId: searchParams.value.countryCode || '', // Use countryCode as fallback for placeId
			currency: searchParams.value.currency || 'USD',
			language: 'en', // Default language
			trackingId: `booking-${Date.now()}`, // Generate a simple tracking ID
		};

		// Navigate to checkout page with parameters
		await navigateTo({
			path: '/checkout',
			query: checkoutParams,
		});

		// Reset loading state after successful navigation
		if (roomRatesRef.value && selectedRoomData.value) {
			roomRatesRef.value.resetBookingLoading(selectedRoomData.value.rate, selectedRoomData.value.roomType);
		}
		} catch (error: any) {
		console.error('❌ Failed to create prebook:', error);

		// Reset loading state after error
		if (roomRatesRef.value && selectedRoomData.value) {
			roomRatesRef.value.resetBookingLoading(selectedRoomData.value.rate, selectedRoomData.value.roomType);
		}

		// Safely extract error message using utility function
		const errorMessage = extractErrorMessage(error, 'Unknown error');

		// Show error message to user using modal
		bookingErrorMessage.value = errorMessage;
		showBookingErrorModal.value = true;
	} finally {
		isCreatingPrebook.value = false;
	}
};

/**
 * Close booking preview modal
 */
const closeBookingPreview = () => {
	showBookingPreview.value = false;
	selectedRoomData.value = null;
	isBookingDataLoading.value = false; // Reset loading state
};

/**
 * Extract error message from error object
 */
const extractErrorMessage = (error: any, fallback: string = 'Unknown error'): string => {
	if (typeof error === 'string') return error;
	if (error?.message) return error.message;
	if (error?.data?.message) return error.data.message;
	if (error?.statusMessage) return error.statusMessage;
	return fallback;
};

/**
 * Handle opening reviews modal
 * Opens modal immediately with smooth animation and shows loading state inside
 */
const handleOpenReviewsModal = async () => {
	console.log('🔍 Hotel page received open reviews modal event');

	// Set loading state before opening to ensure stable content during animation
	isReviewsDataLoading.value = true;

	// Small delay to ensure loading state is rendered
	await nextTick();

	// Open modal with smooth animation
	showReviewsModal.value = true;

	// Wait for modal animation to complete (modal slide takes 0.4s)
	await new Promise(resolve => setTimeout(resolve, 500));

	// Simulate data preparation time (you can replace this with actual data fetching)
	await new Promise(resolve => setTimeout(resolve, 800));

	// Hide loading state to show the reviews content
	isReviewsDataLoading.value = false;
};

/**
 * Close reviews modal
 */
const closeReviewsModal = () => {
	showReviewsModal.value = false;
	isReviewsDataLoading.value = false; // Reset loading state
};


/**
 * Handle refresh page action from booking error modal
 */
const handleRefreshPage = () => {
	window.location.reload();
};

// ============================================================================
// COMPONENT LIFECYCLE
// ============================================================================
/**
 * Initialize component on mount
 * Loads hotel details, sets up search parameters, and initializes UI
 */
onMounted(async () => {
	console.log('🚀 Hotel Detail: Component mounting for hotel ID:', hotelId);

	// Validate hotel ID presence
	if (!hotelId) {
		console.error('❌ Hotel Detail: No hotel ID available');
		// Error handling is now done by the composable
		return;
	}

	// Extract and set search parameters from URL query
	const query = route.query;
	console.log('🏨 Hotel Detail: Route query parameters:', query);

	if (query.checkin && query.checkout && query.countryCode) {
		searchParams.value = {
			checkin: query.checkin as string,
			checkout: query.checkout as string,
			adults: parseInt(query.adults as string) || 2,
			currency: (query.currency as string) || 'USD',
			guestNationality: (query.guestNationality as string) || 'US',
			countryCode: query.countryCode as string,
			city: (query.city as string) || '',
		};
		console.log('✅ Hotel Detail: Search params configured:', searchParams.value);
	} else {
		console.log('⚠️ Hotel Detail: Missing required search parameters:', {
			hasCheckin: !!query.checkin,
			hasCheckout: !!query.checkout,
			hasCountryCode: !!query.countryCode,
			query,
		});
	}

	// Extract retail rate from search page if available
	if (query.retailRate && query.retailCurrency) {
		retailRateFromSearch.value = {
			amount: parseFloat(query.retailRate as string),
			currency: query.retailCurrency as string,
		};
		console.log('✅ Hotel Detail: Retail rate from search:', retailRateFromSearch.value);
	}

	// Hotel details are loaded automatically by the useAsyncData composable
	console.log('🏨 Hotel Detail: Hotel details will be loaded by composable');

	// Load room rates only after hotel details are loaded successfully
	if (hotel.value?.data && searchParams.value.checkin && searchParams.value.checkout) {
		console.log('🛏️ Hotel Detail: Loading room rates...');
		await fetchRoomRates();
	} else {
		console.log('⚠️ Hotel Detail: Skipping room rates - missing requirements:', {
			hasHotelData: !!hotel.value?.data,
			hasCheckin: !!searchParams.value.checkin,
			hasCheckout: !!searchParams.value.checkout,
		});
	}

	// Load hotel reviews
	try {
		console.log('🔄 Hotel Detail: Loading reviews for hotel:', hotelId);
		const reviewsResponse = await fetchHotelReviews(hotelId);

		if (reviewsResponse && reviewsResponse.data) {
			apiReviews.value = reviewsResponse.data;
			reviewsAverageRating.value = getAverageRating.value;
			reviewsTotalCount.value = reviewsResponse.total?.toString() || reviewsResponse.data.length.toString();
			console.log('✅ Hotel Detail: Reviews loaded successfully:', {
				count: reviewsResponse.data.length,
				averageRating: reviewsAverageRating.value,
			});
		} else {
			console.log('⚠️ Hotel Detail: No reviews data received, using fallback');
		}
	} catch (err) {
		console.error('❌ Hotel Detail: Error loading reviews:', err);
		// Keep using fallback data on error
	}

	// Initialize tab indicator after DOM is ready
	const initializeIndicator = () => {
		if (tabNavRef.value) {
			updateTabIndicator();
		} else {
			setTimeout(initializeIndicator, 50);
		}
	};

	nextTick(() => {
		setTimeout(initializeIndicator, 100);
	});

	// Set up event listeners for UI interactions
	window.addEventListener('resize', updateTabIndicator);
	window.addEventListener('scroll', handleScroll);
});

/**
 * Cleanup event listeners on component unmount
 */
onUnmounted(() => {
	window.removeEventListener('resize', updateTabIndicator);
	window.removeEventListener('scroll', handleScroll);
});
</script>

<style scoped lang="scss">
.hotel-page-wrapper {
	// Wrapper to fix Vue transition error
	width: 100%;
	min-height: 100vh;
	min-height: 100dvh; // Dynamic viewport height for mobile browsers
}

.hotel-details-page {
	min-height: 100vh;
	min-height: 100dvh; // Dynamic viewport height for mobile browsers
	/* background-color: var(--neutral-100); */
	padding: 0;
	padding-bottom: env(safe-area-inset-bottom); // Safe area for mobile browsers
}

.container {
	max-width: 1200px;
	width: 100%;
	margin: 0px auto;
	padding: 0 16px;
	
	@media (min-width: $br-tablet-sm) {
		padding: 0 24px;
	}
	
	@media (min-width: $br-desktop) {
		padding: 0;
	}
}

.loading-state {
	width: 100%;
	height: 100%;

	.loading-container {
		max-width: 1200px;
		margin: 0 auto;
		height: 100%;
	}
}

.error-message {
	width: 100%;
	height: 100%;

	.error-container {
		max-width: 1200px;
		margin: 32px auto;
		height: 400px;
		background-color: var(--white);
		border-radius: 16px;

		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
	}

	h3 {
		margin-bottom: 16px;
	}

	.back-button {
		margin-top: 16px;
		background-color: var(--neutral-900);
		color: var(--white);
		border: none;
		padding: 8px 16px;
		border-radius: 4px;
		cursor: pointer;
	}
}

.hotel-details {
	background-color: var(--neutral-100);

	.hotel-details-container {
		padding: 16px 0;
		background-color: var(--white);
		
		@media (min-width: $br-tablet-sm) {
			padding: 24px 0;
		}
		
		@media (min-width: $br-tablet) {
			padding: 32px 0;
		}
	}
}

.hotel-content {
	background: var(--bg-surface);
	border-radius: 16px;
	overflow: visible;
	box-shadow: none;
	padding: 24px;
	margin: 0 auto;
	max-width: 1152px;
}

.back-nav-container {
	max-width: 1000px;
	margin: 0 auto;
	width: 100%;
	padding: 0 16px;

	@media (min-width: $br-tablet-sm) {
		padding: 0 24px;
	}
	
	@media (min-width: $br-desktop) {
		padding: 0;
	}

	.back-nav {
		border: 1px solid var(--neutral-300);
		background-color: var(--white);
		margin-bottom: 16px;
		border-radius: 10px;
		padding: 8px 12px 8px 8px;
		display: inline-block;
		cursor: pointer;
		
		@media (min-width: $br-tablet-sm) {
			margin-bottom: 24px;
		}

		&:hover {
			background-color: var(--neutral-200);
		}

		.back-button {
			display: flex;
			align-items: center;
			gap: 8px;
			background: none;
			border: none;
			color: var(--neutral-900);
			font-size: 12px;
			cursor: pointer;
			
			@media (min-width: $br-tablet-sm) {
				font-size: 14px;
			}
		}
	}
}

// Hotel header styles moved to HotelHeader component

.amenities-section {
	padding: 0;
	background: transparent;
	clear: both;

	h2 {
		font-family: var(--font-libre);
		font-size: 24px;
		color: var(--headline-color);
		margin-bottom: 20px;
		font-weight: 600;
	}

	.amenities-grid {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 20px;
		margin-bottom: 32px;

		.amenity-item {
			display: flex;
			align-items: flex-start;
			gap: 12px;
			font-size: 16px;
			font-weight: 500;

			:deep(svg path),
			:deep(svg rect),
			:deep(svg circle) {
				stroke: var(--primary-500);
				fill: var(--primary-100);
			}

			span {
				font-size: 14px;
				font-weight: 400;
				color: var(--headline-color);
				flex: 1;
				line-height: 22px;
			}
		}
	}
}

.tab-nav {
	display: flex;
	align-items: center;
	gap: 2px;
	position: fixed;
	top: 0;
	left: 50%;
	transform: translateX(-50%) translateY(-100%);
	background: var(--bg-surface);
	backdrop-filter: blur(8px);
	border-radius: 50px;
	margin-bottom: 40px;
	padding: 8px;
	z-index: 100;
	border: 1px solid var(--neutral-200);
	box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
	will-change: transform;
	width: fit-content;
	max-width: calc(100vw - 32px);
	opacity: 0;
	visibility: hidden;
	transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
	overflow-x: auto;
	scrollbar-width: none;
	-ms-overflow-style: none;
	
	&::-webkit-scrollbar {
		display: none;
	}

	@media (min-width: $br-tablet-sm) {
		gap: 4px;
		padding: 12px;
		max-width: none;
	}

	&--visible {
		transform: translateX(-50%) translateY(12px);
		opacity: 1;
		visibility: visible;
	}

	.tab-indicator {
		position: absolute;
		top: 8px;
		left: 8px;
		background: var(--primary-500);
		border-radius: 50px;
		transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
		z-index: 1;
		pointer-events: none;
		will-change: transform;
		
		@media (min-width: $br-tablet-sm) {
			top: 12px;
			left: 12px;
		}
	}

	.tab-button {
		border: none;
		background: none;
		padding: 6px 12px;
		cursor: pointer;
		color: var(--body-color);
		font-size: 12px;
		font-weight: 500;
		transition: all 0.3s ease;
		border-radius: 50px;
		position: relative;
		z-index: 2;
		white-space: nowrap;
		flex-shrink: 0;

		@media (min-width: $br-tablet-sm) {
			padding: 8px 16px;
			font-size: 14px;
		}

		&.active {
			color: var(--white);
		}

		&:hover:not(.active) {
			color: var(--headline-color);
		}
	}
}

.tab-content {
	/* padding: 24px; */
	flex: 1;
}

.amenities-list {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
	gap: 20px;

	.amenity-item {
		display: flex;
		align-items: flex-start;
		gap: 12px;
		font-size: 16px;
		font-weight: 500;

		:deep(svg path),
		:deep(svg rect),
		:deep(svg circle) {
			stroke: var(--primary-500);
			fill: var(--primary-100);
		}

		span {
			font-size: 14px;
			font-weight: 400;
			color: var(--headline-color);
			flex: 1;
			line-height: 22px;
		}
	}
}

.reviews-content {
	.review-summary {
		display: flex;
		align-items: center;
		gap: 20px;
		margin-bottom: 32px;

		.review-score-large {
			width: 80px;
			height: 80px;
			background-color: #4caf50;
			border-radius: 40px;
			border-top-right-radius: 8px;
			display: flex;
			align-items: center;
			justify-content: center;

			.score {
				font-size: 24px;
				font-weight: 700;
				color: var(--white);
			}
		}

		.review-details {
			h3 {
				font-size: 20px;
				color: var(--headline-color);
				margin-bottom: 4px;
			}

			p {
				font-size: 14px;
				color: var(--body-color);
			}
		}
	}

	.reviews-placeholder {
		background: var(--neutral-100);
		padding: 40px;
		border-radius: 8px;
		text-align: center;
		color: var(--body-color);
	}
}

.location-content {
	display: grid;
	grid-template-columns: 1fr 1fr;
	gap: 32px;

	.location-info {
		h3 {
			color: var(--headline-color);
			margin-bottom: 16px;
		}

		p {
			color: var(--body-color);
			margin-bottom: 8px;

			&:last-child {
				margin-bottom: 0;
			}
		}
	}

	.map-placeholder {
		background: var(--neutral-100);
		padding: 40px;
		border-radius: 8px;
		text-align: center;
		color: var(--body-color);
		display: flex;
		align-items: center;
		justify-content: center;
	}
}

.policies-content {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
	gap: 24px;

	.policy-section {
		h3 {
			color: var(--headline-color);
			margin-bottom: 12px;
		}

		p {
			color: var(--body-color);
			margin-bottom: 8px;

			&:last-child {
				margin-bottom: 0;
			}
		}
	}

	.policies-placeholder {
		grid-column: 1 / -1;
		background: var(--neutral-100);
		padding: 40px;
		border-radius: 8px;
		text-align: center;
		color: var(--body-color);
		margin-top: 24px;
	}
}

.overview-grid {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
	gap: 24px;

	.overview-item {
		h3 {
			color: var(--headline-color);
			margin-bottom: 12px;
		}

		p {
			color: var(--body-color);
			margin-bottom: 8px;

			&:last-child {
				margin-bottom: 0;
			}
		}

		a {
			color: var(--neutral-900);
			text-decoration: none;

			&:hover {
				text-decoration: underline;
			}
		}
	}
}

.pricing-details {
	.pricing-breakdown {
		background: var(--neutral-100);
		padding: 20px;
		border-radius: 8px;
		margin-bottom: 24px;

		h3 {
			color: var(--headline-color);
			margin-bottom: 16px;
		}

		.price-row {
			display: flex;
			justify-content: space-between;
			margin-bottom: 8px;
			padding-bottom: 8px;

			&.total {
				border-top: 1px solid var(--neutral-400);
				padding-top: 8px;
				font-weight: 600;
				color: var(--headline-color);
			}
		}
	}

	.tax-details {
		h3 {
			color: var(--headline-color);
			margin-bottom: 16px;
		}

		.tax-item {
			display: flex;
			justify-content: space-between;
			padding: 8px 0;
			border-bottom: 1px solid var(--neutral-300);

			&:last-child {
				border-bottom: none;
			}
		}
	}
}

.no-rooms {
	text-align: center;
	padding: 40px;
	color: var(--body-color);
}

.skeleton-placeholder {
	position: absolute;
	top: 0;
	left: 0;
	width: 100%;
	height: 100%;
	background: var(--neutral-200);
	border-radius: 8px;
	z-index: 1;
}

// Hotel images styles moved to HotelHeader component

.divider {
	height: 1px;
	width: 100%;
	background-color: var(--neutral-200);
	margin: 24px auto;
	max-width: 1000px;
	
	@media (min-width: $br-tablet-sm) {
		margin: 32px auto;
	}
	
	@media (min-width: $br-tablet) {
		margin: 40px auto;
	}
}

// Mobile styles
@media (max-width: $br-mobile) {
	.hotel-page-wrapper {
		padding-bottom: env(safe-area-inset-bottom, 20px);
	}
	
	.hotel-details-container {
		padding-bottom: calc(32px + env(safe-area-inset-bottom, 20px));
	}

	.amenities-section {
		.amenities-grid {
			grid-template-columns: 1fr;
			gap: 16px;
		}
	}

	.overview-grid {
		grid-template-columns: 1fr;
		gap: 16px;
	}

	.location-content {
		grid-template-columns: 1fr;
		gap: 20px;
	}

	.policies-content {
		grid-template-columns: 1fr;
		gap: 16px;
	}

	.amenities-list {
		grid-template-columns: 1fr;
		gap: 16px;
	}
}

// Small tablet styles
@media (min-width: $br-tablet-sm) and (max-width: $br-tablet) {
	.amenities-section {
		.amenities-grid {
			grid-template-columns: repeat(2, 1fr);
			gap: 18px;
		}
	}

	.overview-grid {
		grid-template-columns: repeat(2, 1fr);
		gap: 20px;
	}

	.location-content {
		grid-template-columns: 1fr;
		gap: 24px;
	}

	.policies-content {
		grid-template-columns: repeat(2, 1fr);
		gap: 20px;
	}

	.amenities-list {
		grid-template-columns: repeat(2, 1fr);
		gap: 18px;
	}
}

// Tablet styles
@media (min-width: $br-tablet) {
	.amenities-section {
		.amenities-grid {
			grid-template-columns: repeat(3, 1fr);
			gap: 20px;
		}
	}

	.overview-grid {
		grid-template-columns: repeat(2, 1fr);
		gap: 24px;
	}

	.location-content {
		grid-template-columns: 1fr 1fr;
		gap: 32px;
	}

	.policies-content {
		grid-template-columns: repeat(3, 1fr);
		gap: 24px;
	}

	.amenities-list {
		grid-template-columns: repeat(3, 1fr);
		gap: 20px;
	}
}

// Desktop styles
@media (min-width: $br-desktop) {
	.overview-grid {
		grid-template-columns: repeat(3, 1fr);
	}
}



</style>
