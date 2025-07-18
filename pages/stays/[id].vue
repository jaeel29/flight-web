<template>
	<div class="hotel-details-page">
		<div class="container">
					<!-- Loading State -->
		<HotelDetailsSkeleton v-if="isLoading" />

			<!-- Error State -->
			<div v-if="error" class="error-message">
				<h3>Error Loading Hotel</h3>
				<p>{{ error }}</p>
				<Button @click="$router.go(-1)" label="Go Back" />
			</div>

			<!-- Hotel Details -->
			<div v-if="hotel && !isLoading && hotel.name" class="hotel-details">
				<!-- Back Navigation -->
				<div class="back-nav">
					<button @click="goBackToSearch" class="back-button">
						<Icon name="lucide:arrow-left" class="back-icon" size="14" />
						Go back to search
					</button>
				</div>

				<!-- Hotel Header -->
				<div class="hotel-header">
					<!-- Hotel Images Gallery -->
					<div class="hotel-images">
												<div class="main-image" @click="openImageCarousel(0)">
							<div class="image-container">
																<img
									:src="hotel.main_photo_url || '/images/hotels.png'"
									:alt="hotel.name || 'Hotel'"
									@error="onImageError"
									@load="onMainImageLoad"
									:class="{ loaded: !mainImageLoading }"
								/>
								<div v-if="mainImageLoading" class="skeleton-placeholder skeleton-shimmer"></div>
							</div>
						</div>
																		<div class="image-grid">
							<div v-for="(photo, index) in (hotel.photos || []).slice(0, 3)" :key="index" class="grid-image" @click="openImageCarousel(index + 1)">
								<div class="image-container">
									<img
										:src="photo"
										:alt="`${hotel.name || 'Hotel'} ${index + 1}`"
										@error="onImageError"
										@load="onGridImageLoad(index)"
										:class="{ loaded: !gridImagesLoading[index] }"
									/>
									<div v-if="gridImagesLoading[index]" class="skeleton-placeholder skeleton-shimmer"></div>
								</div>
							</div>
							<div class="more-photos" @click="showAllPhotos">
								<Icon name="lucide:plus" />
								<span>All photos ({{ hotel.photos?.length || 0 }})</span>
							</div>
						</div>
					</div>

					<!-- Hotel Information -->
					<div class="hotel-info">
						<div class="hotel-rating">
							<span class="stars">{{ '★'.repeat(hotel.star_rating) }}</span>
						</div>

						<div class="hotel-name-location">
							<h1>{{ hotel.name }}</h1>
							<div class="hotel-location">
								<Icon name="lucide:map-pin" />
								<span>{{ hotel.address }}, {{ hotel.city }}</span>
							</div>
						</div>

						<!-- Reviews Section -->
						<div class="reviews-section">
							<div class="review-score-badge">
								<span class="score">{{ hotel.reviews?.score || 8 }}</span>
							</div>

							<div class="review-text">
								<span class="rating-text">Good</span>
								<div class="review-link">
									<a href="#reviews" class="review-count">{{ hotel.reviews?.count || '7,445' }} reviews</a>
								</div>
							</div>
						</div>

						<!-- Price Alert -->
						<!-- <div class="price-alert">
							<div class="alert-toggle">
								<Icon name="lucide:bell" />
								<span>Alert me when the price changes</span>
								<input type="checkbox" class="toggle-switch">
							</div>
						</div> -->
					</div>
				</div>

				<!-- Amenities Section -->
				<div class="amenities-section" v-if="hotel.hotelFacilities && hotel.hotelFacilities.length > 0">
					<h2>Amenities</h2>
					<div class="amenities-grid">
						<div
							v-for="amenity in firstSixAmenities"
							:key="amenity"
							class="amenity-item"
						>
							<Icon :name="getAmenityIcon(amenity)" />
							<span>{{ amenity }}</span>
						</div>
					</div>
					<button
						class="show-all-amenities"
						v-if="hotel.hotelFacilities.length > 6"
					>
						Show all {{ hotel.hotelFacilities.length }} amenities
					</button>
				</div>

				<!-- Hotel Information Tabs -->
				<div class="hotel-tabs">
					<div class="tab-nav" ref="tabNavRef">
						<div
							class="tab-indicator"
							:style="backgroundStyle"
						></div>
						<button
							v-for="tab in tabs"
							:key="tab.id"
							@click="changeTab(tab.id)"
							:class="{ active: activeTab === tab.id }"
							class="tab-button"
						>
							{{ tab.label }}
						</button>
					</div>

					<div class="tab-content">
						<!-- Overview Tab -->
						<div v-if="activeTab === 'overview'" class="tab-panel">
							<div class="overview-grid">
								<div class="overview-item">
									<h3>Location</h3>
									<p>{{ hotel.address }}, {{ hotel.city }}, {{ hotel.country }}</p>
									<p v-if="hotel.zip_code">Zip Code: {{ hotel.zip_code }}</p>
									<p v-if="hotel.distance">Distance: {{ hotel.distance }}km from center</p>
								</div>

								<div class="overview-item" v-if="hotel.prices">
									<h3>Pricing</h3>
									<p>Base Price: {{ hotel.prices.currency }} {{ hotel.prices.base_price }}</p>
									<p>Taxes: {{ hotel.prices.currency }} {{ hotel.prices.taxes }}</p>
									<p>
										<strong>Total: {{ hotel.prices.currency }} {{ hotel.prices.price }}</strong>
									</p>
								</div>

								<div class="overview-item" v-if="hotel.web || hotel.phone">
									<h3>Contact</h3>
									<p v-if="hotel.phone">Phone: {{ hotel.phone }}</p>
									<p v-if="hotel.fax">Fax: {{ hotel.fax }}</p>
									<p v-if="hotel.email">Email: {{ hotel.email }}</p>
									<p v-if="hotel.web">
										<a :href="hotel.web" target="_blank" rel="noopener noreferrer"> Visit Website </a>
									</p>
								</div>
							</div>
						</div>

						<!-- Rooms Tab -->
						<div v-if="activeTab === 'rooms'" class="tab-panel">
							<RoomRates
								:hotel="hotel"
								:hotel-id="hotelId"
								:search-params="searchParams"
							/>
						</div>

						<!-- Pricing Tab -->
						<div v-if="activeTab === 'pricing'" class="tab-panel">
							<div v-if="hotel.prices" class="pricing-details">
								<div class="pricing-breakdown">
									<h3>Price Breakdown</h3>
									<div class="price-row">
										<span>Base Price:</span>
										<span>{{ hotel.prices.currency }} {{ hotel.prices.base_price }}</span>
									</div>
									<div class="price-row">
										<span>Taxes:</span>
										<span>{{ hotel.prices.currency }} {{ hotel.prices.taxes }}</span>
									</div>
									<div class="price-row total">
										<span>Total per night:</span>
										<span>{{ hotel.prices.currency }} {{ hotel.prices.price }}</span>
									</div>
								</div>

								<div v-if="hotel.prices.tax_data && hotel.prices.tax_data.length > 0" class="tax-details">
									<h3>Tax Details</h3>
									<div v-for="tax in hotel.prices.tax_data" :key="tax.tax_name" class="tax-item">
										<span>{{ tax.tax_name }}:</span>
										<span>{{ tax.tax_currency }} {{ tax.tax_amount }}</span>
									</div>
								</div>
							</div>
						</div>
					</div>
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
	</div>
</template>

<script lang="ts" setup>
import { ref, onMounted, onUnmounted, computed, nextTick, watch } from 'vue';
import { useHead, useRoute, useRouter } from '#imports';
import { useHotelDetails } from '~/composables/useHotelDetails';
import type { Hotel } from '~/composables/useHotels';
import ImageCarousel from '~/components/ImageCarousel.vue';
import HotelDetailsSkeleton from '~/components/HotelDetailsSkeleton.vue';
import RoomRates from '~/components/RoomRates.vue';

// Get route parameter
const route = useRoute();
const router = useRouter();
const hotelId = route.params.id as string;

// Composables
const { getHotelDetails } = useHotelDetails();

// Reactive state
const isLoading = ref(false);
const error = ref('');
const hotel = ref<Hotel | null>(null);
const activeTab = ref('overview');
const tabNavRef = ref<HTMLElement | null>(null);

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
  city: ''
});

// Add image loading states
const mainImageLoading = ref(true);
const gridImagesLoading = ref<boolean[]>([]);
const roomImagesLoading = ref<{[key: string]: boolean}>({});

// Image carousel state
const showImageCarousel = ref(false);
const currentImageIndex = ref(0);
const carouselImages = ref<string[]>([]);

// Tab configuration
const tabs = [
	// { id: 'overview', label: 'Overview' },
	{ id: 'rooms', label: 'Rooms' },
	{ id: 'pricing', label: 'Pricing' },
];

// Ensure first tab is selected by default
activeTab.value = tabs[0].id;

// Background styling (similar to headerSearch.vue)
const backgroundStyle = ref({
	transform: 'translateX(0px)',
	width: '0px',
	height: '0px',
	opacity: '1'
});

// Computed property for first 6 amenities
const firstSixAmenities = computed(() => {
	const amenities = hotel.value?.hotelFacilities?.slice(0, 6) || [];
	console.log('Computed firstSixAmenities:', amenities);

	// Fallback amenities for testing if API doesn't return any
	if (amenities.length === 0) {
		console.log('No amenities from API, using fallback');
		return ['Wi-Fi', 'Parking', 'Restaurant', 'Pool', 'Gym', 'Spa'];
	}

	return amenities;
});

// Method to get appropriate icon for each amenity
const getAmenityIcon = (amenity: string): string => {
	const amenityName = amenity.toLowerCase();

	// Map amenity names to Lucide icons
	const iconMap: { [key: string]: string } = {
		'parking': 'lucide:car',
		'restaurant': 'lucide:utensils',
		'non-smoking': 'lucide:cigarette-off',
		'air conditioning': 'lucide:air-vent',
		'air conditioned': 'lucide:air-vent',
		'disabled access': 'lucide:wheelchair',
		'housekeeping': 'lucide:bed',
		'wifi': 'lucide:wifi',
		'pool': 'lucide:waves',
		'gym': 'lucide:dumbbell',
		'fitness': 'lucide:dumbbell',
		'spa': 'lucide:sparkles',
		'bar': 'lucide:wine',
		'breakfast': 'lucide:coffee',
		'laundry': 'lucide:shirt',
		'room service': 'lucide:room-service',
		'concierge': 'lucide:bell',
		'elevator': 'lucide:arrow-up-down',
		'safe': 'lucide:shield-check',
		'tv': 'lucide:tv',
		'balcony': 'lucide:building',
		'kitchen': 'lucide:chef-hat',
		'business center': 'lucide:briefcase',
		'meeting room': 'lucide:users',
		'pet friendly': 'lucide:dog',
		'luggage storage': 'lucide:luggage',
		'garden': 'lucide:trees',
		'beach': 'lucide:waves',
		'shopping': 'lucide:shopping-bag',
		'transport': 'lucide:bus',
		'shuttle': 'lucide:bus',
		'reception': 'lucide:phone',
		'security': 'lucide:shield'
	};

	// Find matching icon or use default
	for (const [key, icon] of Object.entries(iconMap)) {
		if (amenityName.includes(key)) {
			return icon;
		}
	}

	// Default icon for unknown amenities
	return 'lucide:check-circle';
};

// Get active tab index
const getActiveTabIndex = () => {
	return tabs.findIndex(tab => tab.id === activeTab.value);
};

// Update tab indicator position (similar to headerSearch.vue)
const updateTabIndicator = () => {
	nextTick(() => {
		const container = tabNavRef.value;
		if (!container) {
			console.warn('Container not found');
			return;
		}

		const tabButtons = container.querySelectorAll('.tab-button');
		const activeIndex = getActiveTabIndex();
		const activeButton = tabButtons[activeIndex] as HTMLElement;

		console.log('Tab indicator update:', {
			activeTab: activeTab.value,
			activeIndex,
			buttonsCount: tabButtons.length
		});

		if (!activeButton) {
			console.warn('No active button found for index:', activeIndex);
			return;
		}

		const containerRect = container.getBoundingClientRect();
		const buttonRect = activeButton.getBoundingClientRect();

		// Calculate position relative to the indicator's initial left: 4px position
		const translateX = buttonRect.left - containerRect.left - 4;
		const width = buttonRect.width;
		const height = buttonRect.height;

		console.log('Updating tab indicator:', { activeIndex, translateX, width, height });

		backgroundStyle.value = {
			transform: `translateX(${translateX}px)`,
			width: `${width}px`,
			height: `${height}px`,
			opacity: '1'
		};
	});
};

// Handle tab change
const changeTab = (tabId: string) => {
	activeTab.value = tabId;
	updateTabIndicator();
};

// Fetch hotel details
const fetchHotelDetails = async () => {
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
		const response = await getHotelDetails(hotelId);

		// Log performance metrics
		const endTime = performance.now();
		const loadTime = endTime - startTime;
		console.log(`⚡ Hotel details loaded in ${loadTime.toFixed(2)}ms`);

		hotel.value = response;

		// Initialize image loading states
		console.log('Initializing image loading states');
		console.log('Hotel photos:', response.photos);
		console.log('Main photo URL:', response.main_photo_url);
		mainImageLoading.value = true;
		initializeGridImagesLoading();
		initializeRoomImagesLoading();

		// Debug: Check amenities data
		console.log('Hotel data:', response);
		console.log('Hotel hotelFacilities:', response.hotelFacilities);
		console.log('HotelFacilities length:', response.hotelFacilities?.length);

		// Set page title
		useHead({
			title: `${response.name} - Hotel Details`,
			meta: [
				{
					name: 'description',
					content: `Book ${response.name} in ${response.city}, ${response.country}. ${response.star_rating} star hotel.`,
				},
			],
		});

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
			loadTime: performance.now() - startTime
		});
	} finally {
		isLoading.value = false;
	}
};





// Handle image error
const onImageError = (event: Event) => {
	const target = event.target as HTMLImageElement;
	target.src = '/images/hotels.png';
};

// Handle main image load
const onMainImageLoad = () => {
	console.log('Main image loaded');
	mainImageLoading.value = false;
};

// Handle grid image load
const onGridImageLoad = (index: number) => {
	console.log(`Grid image ${index} loaded`);
	if (gridImagesLoading.value[index] !== undefined) {
		gridImagesLoading.value[index] = false;
	}
};

// Initialize grid images loading states
const initializeGridImagesLoading = () => {
	const photosCount = hotel.value?.photos?.length || 0;
	const imagesToShow = Math.min(photosCount, 3);
	console.log(`Initializing ${imagesToShow} grid images loading states`);
	gridImagesLoading.value = Array(imagesToShow).fill(true);
};

// Handle room image load
const onRoomImageLoad = (roomId: string) => {
	roomImagesLoading.value[roomId] = false;
};

// Initialize room images loading states
const initializeRoomImagesLoading = () => {
	if (hotel.value?.rooms) {
		const loadingStates: {[key: string]: boolean} = {};
		hotel.value.rooms.forEach(room => {
			if (room.room_photos && room.room_photos.length > 0) {
				loadingStates[room.room_id] = true;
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
	if (hotel.value?.photos && hotel.value.photos.length > 0) {
		carouselImages.value = hotel.value.photos;
		currentImageIndex.value = Math.max(0, Math.min(imageIndex, hotel.value.photos.length - 1));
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
		// Navigate to search page with preserved parameters
		router.push({
			path: '/stays',
			query: {
				city: currentQuery.city,
				checkin: currentQuery.checkin,
				checkout: currentQuery.checkout,
				adults: currentQuery.adults,
				currency: currentQuery.currency,
				guestNationality: currentQuery.guestNationality,
				countryCode: currentQuery.countryCode
			}
		});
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

// Initialize on mount
onMounted(() => {
	fetchHotelDetails();

	// Check for search parameters in query string
	const query = route.query;
	if (query.checkin && query.checkout && query.countryCode) {
		searchParams.value = {
			checkin: query.checkin as string,
			checkout: query.checkout as string,
			adults: parseInt(query.adults as string) || 2,
			currency: query.currency as string || 'USD',
			guestNationality: query.guestNationality as string || 'US',
			countryCode: query.countryCode as string,
			city: query.city as string || ''
		};


	}

	// Initialize tab indicator after DOM is ready with multiple attempts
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

	// Update tab indicator on window resize
	window.addEventListener('resize', updateTabIndicator);
});

// Cleanup on unmount
onUnmounted(() => {
	window.removeEventListener('resize', updateTabIndicator);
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
	margin: 0 auto;
	padding: 32px;
}





.error-message {
	color: var(--headline-color);
	padding: 32px;
	border-radius: 8px;
	text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 16px;
    min-height: 400px;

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
	background: var(--bg-surface);
	border-radius: 16px;
	overflow: visible;
	box-shadow: none;
	padding: 24px;
}

.back-nav {
	border: 1px solid var(--neutral-300);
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

		.back-icon {
		}
	}
}

.hotel-header {
	display: flex;
	flex-direction: column;
	gap: 32px;
	padding: 0;
	margin-bottom: 40px;

	.hotel-images {
		display: grid;
		grid-template-columns: 2fr 1fr 1fr;
		grid-template-rows: 200px 190px;
		gap: 8px;
		width: 100%;
		max-height: 400px;

		.main-image {
			grid-row: 1 / 3;
			grid-column: 1 / 2;

			.image-container {
				position: relative;
				width: 100%;
				height: 100%;
				overflow: hidden;
				border-radius: 12px;

				img {
					width: 100%;
					height: 100%;
					object-fit: cover;
					transition: opacity 0.3s ease;
					z-index: 2;
					position: relative;
					transition: all 0.3s ease;

					&.loaded {
						opacity: 1;
					}

					&:not(.loaded) {
						opacity: 0;
					}
				}

				.skeleton-placeholder {
					border-radius: 12px;
				}
			}
		}

		.image-grid {
			display: contents;

			.grid-image {
				position: relative;

				.image-container {
					position: relative;
					width: 100%;
					height: 100%;
					overflow: hidden;
					border-radius: 8px;

					img {
						width: 100%;
						height: 100%;
						object-fit: cover;
						transition: opacity 0.3s ease;
						z-index: 2;
						position: relative;
						transition: all 0.3s ease;

						&.loaded {
							opacity: 1;
						}

						&:not(.loaded) {
							opacity: 0;
						}
					}

					.skeleton-placeholder {
						border-radius: 8px;
					}
				}

				&:first-child {
					grid-row: 1;
					grid-column: 2;
				}

				&:nth-child(2) {
					grid-row: 1;
					grid-column: 3;
				}

				&:nth-child(3) {
					grid-row: 2;
					grid-column: 2;
				}
			}

			.more-photos {
				grid-row: 2;
				grid-column: 3;
				display: flex;
				flex-direction: column;
				align-items: center;
				justify-content: center;
				background: rgba(0, 0, 0, 0.7);
				color: var(--white);
				border-radius: 8px;
				cursor: pointer;
				padding: 12px;
				font-size: 12px;
				text-align: center;
				transition: background-color 0.3s ease;
				position: relative;

				&:hover {
					background: rgba(0, 0, 0, 0.8);
				}

				svg {
					width: 24px;
					height: 24px;
					margin-bottom: 4px;
				}
			}
		}
	}

	.hotel-info {
		display: flex;
		flex-direction: column;
		gap: 20px;

		.hotel-name-location {
			display: flex;
			flex-direction: column;
			gap: 6px;


			h1 {
				font-family: var(--font-libre);
				font-size: 28px;
				color: var(--headline-color);
			}

			.hotel-location {
				display: flex;
				align-items: center;
				gap: 8px;
				color: var(--body-color);

				svg {
					width: 16px;
					height: 16px;
					flex-shrink: 0;
				}
			}
		}

		.hotel-rating {
			display: flex;
			align-items: center;
			gap: 8px;

			.stars {
				color: var(--primary-500);
				font-size: 18px;
			}

			.rating-text {
				color: var(--body-color);
				font-size: 14px;
			}
		}

		.reviews-section {
			display: flex;
			align-items: center;
			gap: 12px;

			.review-score-badge {
				width: 36px;
				height: 36px;
				background-color: #4caf50;
				border-radius: 20px;
				border-top-right-radius: 4px;
				display: flex;
				align-items: center;
				justify-content: center;

				.score {
					font-size: 12px;
					font-weight: 700;
					color: var(--white);
				}
			}

			.review-text {
				.rating-text {
					font-size: 14px;
					font-weight: 600;
					color: var(--headline-color);
				}

				.review-link {
					margin: 0;
					padding: 0;

					.review-count {
						font-size: 12px;
						color: var(--body-color);
						text-decoration: underline;
						cursor: pointer;

						&:hover {
							color: var(--primary-500);
						}
					}
				}
			}
		}

		.price-alert {
			.alert-toggle {
				display: flex;
				align-items: center;
				gap: 12px;
				background-color: var(--neutral-200);
				padding: 12px 16px;
				border-radius: 8px;
				border: 1px solid var(--neutral-300);

				svg {
					width: 18px;
					height: 18px;
					flex-shrink: 0;
				}

				.toggle-switch {
					width: 20px;
					height: 20px;
					accent-color: var(--neutral-900);
					margin-left: auto;
				}
			}
		}
	}

	.hotel-pricing {
		.price-cards {
			display: flex;
			flex-direction: column;
			gap: 8px;

			.price-card {
				background: var(--bg-surface);
				border: 1px solid var(--neutral-300);
				border-radius: 12px;
				padding: 0;
				overflow: hidden;
				transition: box-shadow 0.3s ease;

				&:hover {
					box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
				}

				&.featured {
					background: linear-gradient(135deg, var(--primary-500) 0%, var(--primary-700) 100%);
					color: var(--white);

					.card-content {
						color: var(--white);

						.provider-name {
							color: var(--white);
						}

						.price-details {
							color: var(--white);

							.price,
							.total,
							.per-night,
							.tax-info {
								color: var(--white);
							}
						}
					}

					.view-rooms-button {
						background-color: var(--white);
						color: var(--primary-500);

						&:hover {
							background-color: var(--neutral-100);
						}
					}
				}

				.card-content {
					display: flex;
					justify-content: space-between;
					align-items: center;
					padding: 16px;

					.provider {
						display: flex;
						align-items: center;
						gap: 8px;
						min-width: 120px;

						.vio-logo,
						.hotels-logo,
						.expedia-logo {
							width: 24px;
							height: 24px;
							display: flex;
							align-items: center;
							justify-content: center;
							border-radius: 4px;
							background: var(--neutral-200);
							font-size: 12px;
						}

						.provider-name {
							font-size: 14px;
							font-weight: 600;
							color: var(--body-color);
						}
					}

					.price-details {
						text-align: right;

						.price {
							font-size: 20px;
							font-weight: 700;
							color: var(--headline-color);
							display: block;
						}

						.total {
							font-size: 12px;
							color: var(--body-color);
							opacity: 0.7;
						}

						.per-night {
							font-size: 12px;
							color: var(--body-color);
							opacity: 0.7;
							display: block;
						}

						.tax-info {
							font-size: 11px;
							color: var(--body-color);
							opacity: 0.6;
							display: block;
						}
					}
				}

				.view-rooms-button {
					background-color: var(--primary-500);
					color: var(--white);
					border: none;
					padding: 12px 16px;
					width: 100%;
					font-size: 14px;
					font-weight: 600;
					cursor: pointer;
					transition: background-color 0.3s ease;

					&:hover {
						background-color: var(--primary-600);
					}
				}
			}
		}
	}
}

.amenities-section {
	padding: 0;
	background: transparent;
	margin-top: 40px;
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
		gap: 20px 40px;
		margin-bottom: 24px;

		.amenity-item {
			display: flex;
			align-items: center;
			gap: 12px;
			color: var(--headline-color);
			font-size: 16px;
			font-weight: 500;

			svg {
				width: 24px;
				height: 24px;
				flex-shrink: 0;
				color: var(--neutral-700);
			}
		}
	}

	.show-all-amenities {
		background: none;
		color: var(--headline-color);
		border: none;
		padding: 0;
		font-size: 16px;
		font-weight: 500;
		cursor: pointer;
		text-decoration: underline;
		transition: color 0.3s ease;

		&:hover {
			color: var(--primary-500);
		}
	}
}

.hotel-tabs {
	margin-top: 40px;
	clear: both;
    min-height: 300px;
    display: flex;
    flex-direction: column;
    gap: 24px;

	.tab-nav {
        display: flex;
        align-items: center;
        gap: 4px;
        position: relative;

        .tab-indicator {
            position: absolute;
            top: 0px;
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



// Make hotel images clickable
.hotel-images {
	.main-image,
	.grid-image {
		cursor: pointer;
		transition: transform 0.3s ease;

		&:hover .image-container img {
			transform: scale(1.02);
		}
	}

	.more-photos {
		cursor: pointer;
		transition: all 0.3s ease;

		&:hover .image-container img {
			transform: scale(1.05);
		}
	}
}

// Import breakpoints
@import '@/assets/css/breakpoints.scss';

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

// Desktop styles
@media (min-width: #{$br-desktop + 1px}) {
	.container {
		max-width: 1400px;
		padding: 40px;
	}

	.hotel-header {
		.hotel-images {
			max-height: 450px;
			grid-template-rows: 220px 220px;
		}

		.hotel-info {
			.hotel-name-location {
				h1 {
					font-size: 32px;
				}
			}
		}
	}

	.amenities-section {
		.amenities-grid {
			grid-template-columns: repeat(4, 1fr);
			gap: 24px 50px;
		}
	}

	.overview-grid {
		grid-template-columns: repeat(3, 1fr);
		gap: 32px;
	}
}
</style>
