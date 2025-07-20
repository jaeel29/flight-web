<template>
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
		<div v-if="hotel && !isLoading && hotel.data?.name" class="hotel-details">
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
				<HotelHeader :hotel="hotel" @open-image-carousel="openImageCarousel" @show-all-photos="showAllPhotos" />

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

				<RoomRates :hotel="hotel" :hotel-id="hotelId" :search-params="searchParams" />

				<HotelReviews
					:hotel-id="hotelId"
					:reviews="{
						score: hotel?.data?.rating || 0,
						count: hotel?.data?.reviewCount || 0
					}"
				/>

				<div class="divider"></div>

				<HotelPolicies />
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
</template>

<script lang="ts" setup>
import { ref, onMounted, onUnmounted, nextTick, watch } from 'vue';
import { useHead, useRoute, useRouter } from '#imports';
import { useHotelDetails } from '~/composables/liteapi';
import type { HotelDetailResponse } from '~/types/liteAPI/hotel-data/hotels/hotel-details';
import ImageCarousel from '~/components/ImageCarousel.vue';
import HotelDetailsSkeleton from '~/components/HotelDetailsSkeleton.vue';
import RoomRates from '~/components/RoomRates.vue';
import HotelHeader from '~/components/hotelDetail/HotelHeader.vue';
import HotelDescription from '~/components/hotelDetail/HotelDescription.vue';
import HotelAmenities from '~/components/hotelDetail/HotelAmenities.vue';
import HotelReviews from '~/components/hotelDetail/HotelReviews.vue';
// import HotelLocation from '~/components/hotelDetail/HotelLocation.vue';
import HotelPolicies from '~/components/hotelDetail/HotelPolicies.vue';

// Get route parameter
const route = useRoute();
const router = useRouter();
const hotelId = route.query.id as string;

// Composables
const { fetchHotelDetails } = useHotelDetails();

// Reactive state
const isLoading = ref(true);
const error = ref('');
const hotel = ref<HotelDetailResponse | null>(null);
const activeTab = ref('overview');
const tabNavRef = ref<HTMLElement | null>(null);

// Scroll state
const isScrolling = ref(false);
const showTabNav = ref(false);

// Search params for room rates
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

// Image loading states for rooms (other image states moved to HotelHeader component)
const roomImagesLoading = ref<{ [key: string]: boolean }>({});

// Image carousel state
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
	{ id: 'location', label: 'Location' },
	{ id: 'policies', label: 'Policies' },
];

// Ensure first tab is selected by default
activeTab.value = tabs[0].id;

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
	if (sectionId === tabs[0].id) {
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

// Fetch hotel details
const loadHotelDetails = async () => {
	if (!hotelId) {
		error.value = 'Hotel ID not provided';
		return;
	}

	// Add performance monitoring
	const startTime = performance.now();
	console.log('⏱️ Starting hotel details fetch at:', new Date().toISOString());

	isLoading.value = true;
	error.value = '';

	try {
		const response = await fetchHotelDetails(hotelId);

		// Log performance metrics
		const endTime = performance.now();
		const loadTime = endTime - startTime;
		console.log(`⚡ Hotel details loaded in ${loadTime.toFixed(2)}ms`);

		hotel.value = response;

		// Initialize room image loading states
		console.log('Initializing room image loading states');
		initializeRoomImagesLoading();

		// Debug: Check amenities data
		console.log('Hotel data:', response);
		if (response?.data) {
			console.log('Hotel hotelFacilities:', response.data.hotelFacilities);
			console.log('HotelFacilities length:', response.data.hotelFacilities?.length);
		}

		// Set page title
		if (response?.data) {
			useHead({
				title: `${response.data.name} - Hotel Details`,
				meta: [
					{
						name: 'description',
						content: `Book ${response.data.name} in ${response.data.city}, ${response.data.country}. ${response.data.starRating} star hotel.`,
					},
				],
			});
		}

		// Ensure first tab is active after data is loaded
		nextTick(() => {
			ensureFirstTabActive();
		});
	} catch (err: any) {
		// Log error performance
		const endTime = performance.now();
		const loadTime = endTime - startTime;
		console.error(`❌ Hotel details failed after ${loadTime.toFixed(2)}ms`);

		// Handle different types of errors with user-friendly messages
		if (err.statusCode === 504) {
			error.value = 'Hotel details are taking longer than expected to load. Please try again.';
		} else if (err.statusCode === 503) {
			error.value = 'Unable to connect to the hotel service. Please check your internet connection and try again.';
		} else if (err.statusCode === 404) {
			error.value = `Hotel not found. The hotel with ID "${hotelId}" may have been removed or the link is invalid.`;
		} else if (err.statusCode === 400) {
			error.value = 'Invalid hotel ID. Please check the URL and try again.';
		} else if (err.statusCode === 401) {
			error.value = 'Authentication failed. Please try again later.';
		} else {
			error.value = err.message || 'Failed to load hotel details. Please try again.';
		}
		console.error('💥 Frontend: Hotel details error:', {
			statusCode: err.statusCode,
			message: err.message,
			hotelId: hotelId,
			loadTime: performance.now() - startTime,
		});
	} finally {
		isLoading.value = false;
	}
};

// Initialize room images loading states
const initializeRoomImagesLoading = () => {
	if (hotel.value?.data?.rooms) {
		const loadingStates: { [key: string]: boolean } = {};
		hotel.value.data.rooms.forEach((room) => {
			if (room.photos && room.photos.length > 0) {
				loadingStates[room.id] = true;
			}
		});
		roomImagesLoading.value = loadingStates;
	}
};

// Show all photos modal
const showAllPhotos = () => {
	openImageCarousel(0);
};

// Image carousel functions
const openImageCarousel = (imageIndex: number = 0) => {
	if (hotel.value?.data?.hotelImages && hotel.value.data.hotelImages.length > 0) {
		carouselImages.value = hotel.value.data.hotelImages.map(img => img.url);
		currentImageIndex.value = Math.max(0, Math.min(imageIndex, hotel.value.data.hotelImages.length - 1));
		showImageCarousel.value = true;
	} else {
		console.warn('No photos available for carousel');
	}
};

const closeImageCarousel = () => {
	showImageCarousel.value = false;
};

// Navigate back to search page with preserved search parameters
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

// Watch for activeTab changes to update indicator
watch(activeTab, () => {
	updateTabIndicator();
});

// Ensure first tab is visually active
const ensureFirstTabActive = () => {
	if (activeTab.value === tabs[0].id) {
		updateTabIndicator();
	}
};

// Handle scroll detection for active tab updates and tab nav visibility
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
	let newActiveTab = tabs[0].id;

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

// Initialize on mount
onMounted(() => {
	loadHotelDetails();

	// Check for search parameters in query string
	const query = route.query;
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

	// Event listeners
	window.addEventListener('resize', updateTabIndicator);
	window.addEventListener('scroll', handleScroll);
});

// Cleanup on unmount
onUnmounted(() => {
	window.removeEventListener('resize', updateTabIndicator);
	window.removeEventListener('scroll', handleScroll);
});
</script>

<style scoped lang="scss">
.hotel-details-page {
	min-height: 100vh;
	background-color: var(--neutral-100);
	padding: 0;
}

.container {
	max-width: 1200px;
	width: 100%;
	margin: 0px auto;
	/* border: 1px solid red; */
}

.loading-state {
	width: 100%;
	height: 100%;

	.loading-container {
		max-width: 1200px;
		margin: 32px auto;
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
		padding: 32px 0;
		/* padding: 24px; */
		/* max-width: 1000px; */
		/* margin: 32px auto; */
		/* border-radius: 20px; */
		background-color: var(--white);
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

	.back-nav {
		border: 1px solid var(--neutral-300);
		background-color: var(--white);
		margin-bottom: 24px;
		border-radius: 10px;
		padding: 8px 12px 8px 8px;
		display: inline-block;
		cursor: pointer;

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
	gap: 4px;
	position: fixed;
	top: 0;
	left: 50%;
	transform: translateX(-50%) translateY(-100%);
	background: var(--bg-surface);
	backdrop-filter: blur(8px);
	border-radius: 50px;
	margin-bottom: 40px;
	padding: 12px;
	z-index: 100;
	border: 1px solid var(--neutral-200);
	box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
	will-change: transform;
	width: fit-content;
	opacity: 0;
	visibility: hidden;
	transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

	&--visible {
		transform: translateX(-50%) translateY(12px);
		opacity: 1;
		visibility: visible;
	}

	.tab-indicator {
		position: absolute;
		top: 12px;
		left: 12px;
		background: var(--primary-500);
		border-radius: 50px;
		transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
		z-index: 1;
		pointer-events: none;
		will-change: transform;
	}

	.tab-button {
		border: none;
		background: none;
		padding: 8px 16px;
		cursor: pointer;
		color: var(--body-color);
		font-size: 14px;
		font-weight: 500;
		transition: all 0.3s ease;
		border-radius: 50px;
		position: relative;
		z-index: 2;
		white-space: nowrap;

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
	margin: 40px 0;
	max-width: 1000px;
	margin: 0 auto;
}

// Mobile styles
@media (max-width: $br-mobile) {
	.container {
		padding: 16px;
	}

	.hotel-header {
		gap: 20px;
		margin-bottom: 24px;

		.hotel-images {
			grid-template-columns: 1fr 1fr;
			grid-template-rows: 180px 90px;
			max-height: 270px;
			width: 100%;

			.main-image {
				grid-row: 1;
				grid-column: 1 / 3;
			}

			.image-grid {
				.grid-image {
					&:first-child {
						grid-row: 2;
						grid-column: 1;
					}

					&:nth-child(2) {
						display: none;
					}

					&:nth-child(3) {
						display: none;
					}
				}

				.more-photos {
					grid-row: 2;
					grid-column: 2;
					font-size: 11px;
					padding: 8px;
				}
			}
		}

		.hotel-info {
			text-align: left;

			.hotel-name-location {
				h1 {
					font-size: 22px;
				}
			}

			.reviews-section {
				.review-score-badge {
					width: 32px;
					height: 32px;

					.score {
						font-size: 11px;
					}
				}
			}
		}

		.hotel-pricing {
			.price-cards {
				.price-card {
					.card-content {
						flex-direction: column;
						align-items: flex-start;
						gap: 12px;

						.provider {
							justify-content: flex-start;
						}

						.price-details {
							text-align: left;
						}
					}
				}
			}
		}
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

	.hotel-tabs {
		margin-top: 24px;

		.tab-nav {
			.tab-button {
				padding: 6px 12px;
				font-size: 13px;
			}
		}
	}
}

// Tablet styles
@media (min-width: #{$br-mobile + 1px}) and (max-width: $br-tablet) {
	.container {
		padding: 24px;
	}

	.hotel-header {
		.hotel-images {
			grid-template-columns: 2fr 1fr;
			grid-template-rows: 220px 200px;
			max-height: 420px;

			.main-image {
				grid-row: 1 / 3;
				grid-column: 1 / 2;
			}

			.image-grid {
				.grid-image {
					&:first-child {
						grid-row: 1;
						grid-column: 2;
					}

					&:nth-child(2) {
						grid-row: 2;
						grid-column: 2;
					}

					&:nth-child(3) {
						display: none;
					}
				}

				.more-photos {
					display: none;
				}
			}
		}

		.hotel-info {
			.hotel-name-location {
				h1 {
					font-size: 26px;
				}
			}
		}
	}

	.amenities-section {
		.amenities-grid {
			grid-template-columns: repeat(2, 1fr);
			gap: 18px 30px;
		}
	}

	.overview-grid {
		grid-template-columns: repeat(2, 1fr);
		gap: 20px;
	}
}
</style>
