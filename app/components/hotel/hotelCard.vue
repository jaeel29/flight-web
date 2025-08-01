<template>
	<Transition name="hotel-fade" appear v-if="displayPrice">
		<div class="hotel-card"
			@click="handleCardClick"
			@mouseenter="isImageNavVisible = true"
			@mouseleave="isImageNavVisible = false"
		>
			<div class="hotel-card-content">
				<div class="hotel-image">

					<!-- Sliding carousel container -->
					<div class="carousel-container">
						<div 
							class="carousel-track" 
							:style="{ transform: `translateX(-${currentImageIndex * 100}%)` }"
						>
							<div 
								v-for="(image, index) in hotelImages" 
								:key="index" 
								class="carousel-slide"
							>
								<div v-if="shouldLoadImage(index) && !loadedImages.has(index)" class="image-placeholder-slide">
									<div class="shimmer-effect"></div>
								</div>
								
								<img
									v-if="shouldLoadImage(index)"
									:src="image"
									:alt="`${hotel.name} - Image ${index + 1}`"
									@error="(event) => onImageError(event, index)"
									@load="(event) => onImageLoad(event, index)"
									:class="{ 'image-loaded': loadedImages.has(index) }"
									:style="{ opacity: loadedImages.has(index) ? '1' : '0' }"
								/>
								
								<div v-else class="image-empty-placeholder"></div>
							</div>
						</div>
					</div>

					<!-- Save badge if there's a discount -->
					<div v-if="suggestedPrice && suggestedPrice.amount > displayPrice.amount" class="save-badge">
						<Icon name="lucide:crown" size="16" mode="svg" />
						<span>
							Save ${{ Math.round(suggestedPrice.amount - displayPrice.amount) }}
						</span>
					</div>

					<button class="favorite-btn" @click.stop="toggleFavorite" aria-label="Add to favorites">
						<Icon name="lucide:heart" :class="{ 'filled': isFavorite }" size="20" mode="svg" />
					</button>

					<div class="image-dots" v-if="shouldShowDots">
						<span v-for="(dotIndex, position) in visibleDots" :key="dotIndex"
							  :class="['dot', {
								  'first-dot': position === 0 && visibleDots.length > 2,
							  	'last-dot': position === visibleDots.length - 1 && visibleDots.length > 2,
								'active': dotIndex === currentImageIndex,
							}]"
							  @click.stop="goToImage(dotIndex)"></span>
					</div>

					<!-- Navigation arrows (placeholder for image carousel) -->
					<div class="image-nav" v-if="isImageNavVisible">
						<button 
							class="nav-btn nav-prev" 
							aria-label="Previous image" 
							@click.stop.prevent="prevImage" 
							v-if="showPrevArrow"
							:disabled="isTransitioning"
							@focus="isImageNavVisible = true"
							@blur="isImageNavVisible = false"
						>
							<Icon name="lucide:chevron-left" size="20" mode="svg" />
						</button>
						<button 
							class="nav-btn nav-next" 
							aria-label="Next image" 
							@click.stop.prevent="nextImage" 
							v-if="showNextArrow"
							:disabled="isTransitioning"
							@focus="isImageNavVisible = true"
							@blur="isImageNavVisible = false"
						>
							<Icon name="lucide:chevron-right" size="20" mode="svg" />
						</button>
					</div>
				</div>

				<div class="hotel-content">
					<!-- Star Rating Section -->
					<div class="hotel-rating-stars">
						<Rating
							:model-value="hotel.stars || 0"
							:size="20"
							:show-label="false"
							:interactive="false"
							:precision="0.5"
						/>
					</div>

					<!-- Hotel Details -->
					<div class="hotel-details">
						<h3 class="hotel-name">{{ hotel.name }}</h3>
						<p class="hotel-location">
							<Icon name="lucide:map-pin" size="16" mode="svg" />
							<span>
								{{ hotel?.address }}, {{ hotel?.city }}
							</span>
						</p>
					</div>

					<!-- Pricing -->
					<div class="hotel-pricing">
						<div class="price-main">
							<span class="price-amount">Retail: ${{ retailPrice.amount }} USD</span>
							<span class="price-amount">Suggested: ${{ suggestedPrice.amount }} USD</span>
							<span class="price-amount">Initial: ${{ initialPrice.amount }} USD</span>
							<span class="price-period">Per nights</span>
						</div>
					</div>
				</div>
			</div>
		</div>
	</Transition>
</template>

<script lang="ts" setup>
import { ref, onMounted, computed, watch } from 'vue';
import type { HotelData } from '~/types/liteAPI/hotel-data/hotels/hotels-list';
import { useHotelDetails } from '~/composables/liteapi/data/hotels/useHotelDetails';
import Rating from '~/components/shared/Rating.vue';

// Props
const props = defineProps<{
	hotel: HotelData;
	searchParams?: {
		checkin: string;
		checkout: string;
		adults: number;
		children?: number;
		currency?: string;
		guestNationality?: string;
		countryCode?: string;
		city?: string;
	};
	// Price extraction functions from useHotelRates
	getOfferRetailRate?: (hotelData: any) => any;
	getSuggestedSellingPrice?: (hotelData: any) => any;
	getOfferInitialPrice?: (hotelData: any) => any;
	// Raw hotel rate data for this specific hotel
	hotelRateData?: any;
}>();

// Emits
const emit = defineEmits<{
	click: [];
	'view-details': [hotelId: string, event?: MouseEvent];
	'hotel-hidden': [hotelId: string];
	'toggle-favorite': [hotelId: string];
}>();

// State
const isFavorite = ref(false);
const currentImageIndex = ref(0);
const hasInteracted = ref(false); // Track if user has interacted with carousel
const isTransitioning = ref(false); // Track if carousel is currently transitioning
const loadedImages = ref(new Set<number>()); // Track which images have loaded
const lastClickTime = ref(0); // Track last click time to prevent rapid clicking
const isImageNavVisible = ref(false); // Track if nav arrows should be visible

// Fetch hotel details for images
const { getAllImages } = useHotelDetails(props.hotel.id);

// Computed properties for images
const hotelImages = computed(() => {
	const apiImages = getAllImages.value || [];
	const images = [];

	// Use API images if available
	if (apiImages.length > 0) {
		images.push(...apiImages.map(img => img.urlHd || img.url));
	} else {
		// Fallback to basic hotel data
		if (props.hotel.main_photo) {
			images.push(props.hotel.main_photo);
		}
		if (props.hotel.thumbnail && props.hotel.thumbnail !== props.hotel.main_photo) {
			images.push(props.hotel.thumbnail);
		}
	}

	// If still no images, use placeholder
	if (images.length === 0) {
		images.push('/images/hotels.png');
	}

	return images;
});

const hasMultipleImages = computed(() => hotelImages.value.length > 1);

const showPrevArrow = computed(() => hasMultipleImages.value);
const showNextArrow = computed(() => hasMultipleImages.value);
const shouldShowDots = computed(() => hasMultipleImages.value);

const visibleDots = computed(() => {
	const maxDots = 5;
	const totalImages = hotelImages.value.length;

	if (totalImages <= maxDots) {
		return hotelImages.value.map((_, index) => index);
	}

	// Show 5 dots with current image in the middle when possible
	const current = currentImageIndex.value;
	let start = Math.max(0, current - 2);
	let end = Math.min(totalImages - 1, start + maxDots - 1);

	// Adjust start if we're near the end
	if (end - start < maxDots - 1) {
		start = Math.max(0, end - maxDots + 1);
	}

	const dots = [];
	for (let i = start; i <= end; i++) {
		dots.push(i);
	}
	return dots;
});


// Computed properties
const suggestedPrice = computed(() => {
	if (!props.hotelRateData || !props.getSuggestedSellingPrice) return null;
	return props.getSuggestedSellingPrice(props.hotelRateData);
});

const retailPrice = computed(() => {
	if (!props.hotelRateData || !props.getOfferRetailRate) return null;
	return props.getOfferRetailRate(props.hotelRateData);
});

const initialPrice = computed(() => {
	if (!props.hotelRateData || !props.getOfferInitialPrice) return null;
	return props.getOfferInitialPrice(props.hotelRateData);
});

// Use retail price as the main display price (equivalent to old batchPrice)
const displayPrice = computed(() => {
	return retailPrice.value;
});

// Handle card click with immediate navigation (no waiting for prices)
const handleCardClick = (event: MouseEvent) => {
  if (event.defaultPrevented) return;
  
  const target = event.target as HTMLElement;
  
  // Check if the click is inside any navigation element
  const isInsideNavigation = 
    target.closest('.nav-btn') || 
    target.closest('.dot') || 
    target.closest('.favorite-btn') ||
    target.closest('.image-nav') ||
    target.closest('.image-dots');
    
  if (isInsideNavigation) {
    console.log('Click blocked - inside navigation element:', target);
    return;
  }
  
  console.log('Card click allowed - emitting view-details');
  emit('view-details', props.hotel.id, event);
};
// Toggle favorite
const toggleFavorite = () => {
	isFavorite.value = !isFavorite.value;
	emit('toggle-favorite', props.hotel.id);
};

// Image carousel navigation with circular navigation and transition management
const prevImage = (event?: Event) => {
	// Aggressive event prevention
	if (event) {
		event.stopPropagation();
		event.preventDefault();
		event.stopImmediatePropagation();
	}

	// Debounce rapid clicks (minimum 150ms between clicks)
	const now = Date.now();
	if (now - lastClickTime.value < 150) {
		return;
	}
	lastClickTime.value = now;

	if (hotelImages.value.length <= 1 || isTransitioning.value) return;

	hasInteracted.value = true; // Mark as interacted
	isTransitioning.value = true;

	if (currentImageIndex.value > 0) {
		currentImageIndex.value--;
	} else {
		// Go to last image when at first image
		currentImageIndex.value = hotelImages.value.length - 1;
	}

	// Reset transition flag after animation completes
	setTimeout(() => {
		isTransitioning.value = false;
	}, 400); // Match CSS transition duration
};

const nextImage = (event?: Event) => {
	// Aggressive event prevention
	if (event) {
		event.stopPropagation();
		event.preventDefault();
		event.stopImmediatePropagation();
	}

	// Debounce rapid clicks (minimum 150ms between clicks)
	const now = Date.now();
	if (now - lastClickTime.value < 150) {
		return;
	}
	lastClickTime.value = now;

	if (hotelImages.value.length <= 1 || isTransitioning.value) return;

	hasInteracted.value = true; // Mark as interacted
	isTransitioning.value = true;

	if (currentImageIndex.value < hotelImages.value.length - 1) {
		currentImageIndex.value++;
	} else {
		// Go to first image when at last image
		currentImageIndex.value = 0;
	}

	// Reset transition flag after animation completes
	setTimeout(() => {
		isTransitioning.value = false;
	}, 400); // Match CSS transition duration
};

const goToImage = (index: number) => {
	const now = Date.now();
	if (now - lastClickTime.value < 150) return;
	lastClickTime.value = now;

	if (index >= 0 && index < hotelImages.value.length && !isTransitioning.value) {
		hasInteracted.value = true;
		isTransitioning.value = true;
		currentImageIndex.value = index;

		setTimeout(() => {
			isTransitioning.value = false;
		}, 400);
	}
};


// Performance optimization: intelligently load images based on interaction
const shouldLoadImage = (index: number) => {
	// Always load the first image immediately
	if (index === 0) return true;
	
	// Always load current image regardless of interaction
	if (index === currentImageIndex.value) return true;
	
	// If user hasn't interacted, only load first image and current image
	if (!hasInteracted.value) {
		return index === 0 || index === currentImageIndex.value;
	}
	
	// After interaction, load current image and 2 on each side for smooth navigation
	const range = 2;
	return Math.abs(index - currentImageIndex.value) <= range;
};

// Methods
const onImageLoad = (event: Event, index: number) => {
	loadedImages.value.add(index);
	console.log(`✅ Image ${index} loaded for ${props.hotel.name}`);
};

const onImageError = (event: Event, index: number) => {
	const target = event.target as HTMLImageElement;
	console.log(`🖼️ Image ${index} failed to load for ${props.hotel.name}: ${target.src}`);
	target.src = '/images/hotels.png';
	loadedImages.value.add(index); // Mark as loaded even with fallback
};

// Lifecycle
onMounted(() => {
	console.log('✅ Hotel card mounted with display price:', displayPrice.value?.amount || 'No price');
	// Force first image to start loading immediately
	if (hotelImages.value.length > 0) {
		console.log('🖼️ Starting to load first image for hotel:', props.hotel.name);
	}
});

// Watch for hotel changes and reset image index
watch(() => props.hotel.id, () => {
	currentImageIndex.value = 0;
	hasInteracted.value = false; // Reset interaction state
	loadedImages.value.clear(); // Clear loaded images cache
	lastClickTime.value = 0; // Reset click timing
	isTransitioning.value = false; // Reset transition state
}, { immediate: true });

// Watch for current image index changes for any additional logic if needed
watch(() => currentImageIndex.value, () => {
	// Carousel handles transitions automatically via CSS transform
	// No need to reset loading states during navigation
});

// Watch for hotelImages changes to ensure first image loads
watch(() => hotelImages.value, (newImages) => {
	if (newImages.length > 0) {
		console.log('🖼️ Hotel images updated for:', props.hotel.name, '- Images count:', newImages.length);
	}
}, { immediate: true });
</script>

<style scoped lang="scss">
.hotel-card {
	/* background: var(--white); */
	border-radius: 16px;
	/* border: 1px solid var(--neutral-200); */
	transition: all 0.3s ease;
	overflow: hidden;
	display: flex;
	flex-direction: column;
	cursor: pointer;
	/* box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1); */

	&:hover {
		/* transform: translateY(-4px); */
		/* border-color: transparent; */
		/* box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15); */

		.image-nav {
			opacity: 1;
		}
	}

	.hotel-card-content {
		display: flex;
		flex-direction: column;
		height: 100%;
	}

	.hotel-image {
		position: relative;
		height: 280px;
		overflow: hidden;
		border-radius: 16px;

		@media screen and (max-width: $br-desktop) {
			height: 250px;
		}

		@media screen and (max-width: $br-tablet) {
			height: 220px;
		}

		@media screen and (max-width: $br-mobile) {
			height: 200px;
		}

		// Removed old image-placeholder - now using per-slide loading

		.carousel-container {
			width: 100%;
			height: 100%;
			overflow: hidden;
			position: relative;
		}

		.carousel-track {
			display: flex;
			width: 100%;
			height: 100%;
			transition: transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
			will-change: transform; // Optimize for animations
		}

		.carousel-slide {
			min-width: 100%;
			height: 100%;
			position: relative;

			img {
				width: 100%;
				height: 100%;
				object-fit: cover;

				&.image-loaded {
					opacity: 1;
				}
			}

			.image-placeholder-slide {
				position: absolute;
				top: 0;
				left: 0;
				width: 100%;
				height: 100%;
				background: var(--neutral-200);
				z-index: 2;

				.shimmer-effect {
					position: absolute;
					top: 0;
					left: 0;
					right: 0;
					bottom: 0;
					background: linear-gradient(
						90deg,
						transparent,
						rgba(255, 255, 255, 0.6),
						transparent
					);
					animation: shimmer 1.5s infinite;
				}
			}

			.image-empty-placeholder {
				width: 100%;
				height: 100%;
				background: var(--neutral-100);
			}
		}

		.save-badge {
			position: absolute;
			top: 16px;
			left: 16px;
			background: var(--white);
			color: #ff6b35;
			padding: 8px 12px;
			border-radius: 20px;
			font-size: 13px;
			z-index: 2;
			display: flex;
			align-items: center;
			gap: 6px;
		}

		.favorite-btn {
			position: absolute;
			top: 16px;
			right: 16px;
			width: 40px;
			height: 40px;
			border-radius: 50%;
			background: rgba(255, 255, 255, 0.9);
			border: none;
			display: flex;
			align-items: center;
			justify-content: center;
			cursor: pointer;
			transition: all 0.2s ease;
			backdrop-filter: blur(4px);
			z-index: 2;

			&:hover {
				transition: all 0.2s ease;
				background: var(--white);
			}

			.filled  {
				transition: all 0.2s ease;
				transform: scale(1.2);
				
				
				:deep(path) {
					transition: all 0.2s ease;
					fill: #ff4757;
					stroke: #ff4757;
					stroke-width: 2px;
				}
			}
		}

		.image-dots {
			position: absolute;
			bottom: 16px;
			left: 50%;
			transform: translateX(-50%);
			display: flex;
			gap: 5px;
			z-index: 2;
			justify-content: center;
			align-items: center;
			transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
			background-color: rgba(0, 0, 0, 0.4);
			padding: 5px;
			border-radius: 10px;

			.dot {
				width: 5px;
				height: 5px;
				border-radius: 50%;
				background: rgba(255, 255, 255, 0.5);
				transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
				cursor: pointer;
				transform-origin: center;

				&:hover {
					background: rgba(255, 255, 255, 0.8);
					transform: scale(1.2);
				}

				&.active {
					background: var(--white) !important;
					width: 14px !important;
					height: 6px !important;
					border-radius: 20px !important;
				}

				&.first-dot,
				&.last-dot {
					width: 4px;
					height: 4px;
					// opacity: 0.7;

					&.active {
						width: 4px;
						height: 4px;
					}
				}
			}
		}

		.image-nav {
			position: absolute;
			top: 50%;
			left: 0;
			right: 0;
			transform: translateY(-50%);
			display: flex;
			justify-content: space-between;
			padding: 0 12px;
			opacity: 1;
			transition: opacity 0.3s ease;
			pointer-events: auto;
			// border: 1px solid red;

			.nav-btn {
				width: 36px;
				height: 36px;
				border-radius: 50%;
				background: rgba(0, 0, 0, 0.7);
				border: none;
				color: var(--white);
				display: flex;
				align-items: center;
				justify-content: center;
				cursor: pointer;
				transition: all 0.2s ease;
				pointer-events: auto;
				backdrop-filter: blur(4px);
				box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);

				&:hover:not(:disabled) {
					background: rgba(0, 0, 0, 0.9);
					transform: scale(1.1);
					box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
				}

				&:active:not(:disabled) {
					transform: scale(0.95);
				}

				&:disabled {
					opacity: 0.5;
					cursor: not-allowed;
					pointer-events: none;
				}
			}
		}

		// Enhanced visibility on hover
		&:hover .image-nav {
			.nav-btn {
				background: rgba(0, 0, 0, 0.8);
			}
		}
	}

	.hotel-content {
		padding: 20px 0;
		display: flex;
		flex-direction: column;
		gap: 12px;
		flex: 1;

		@media screen and (max-width: $br-tablet) {
			padding: 16px;
			gap: 10px;
		}

		@media screen and (max-width: $br-mobile) {
			padding: 14px;
			gap: 8px;
		}

		.hotel-rating-stars {
			display: flex;
			align-items: center;
		}

		.hotel-details {
			.hotel-name {
				font-size: 18px;
				font-weight: 550;
				color: var(--headline-color);
				margin-bottom: 6px;
				line-height: 1.3;
				width: 90%;

				@media screen and (max-width: $br-tablet) {
					font-size: 18px;
				}
			}

			.hotel-location {
				color: var(--neutral-600);
				font-size: 14px;
				line-height: 1.4;
				display: flex;
				align-items: center;
				gap: 6px;

				@media screen and (max-width: $br-tablet) {
					font-size: 13px;
				}
			}
		}

		.hotel-pricing {
			margin-top: auto;

			.price-main {
				display: flex;
				flex-direction: column;
				gap: 2px;

				.price-amount {
					font-size: 20px;
					font-weight: 600;
					color: var(--headline-color);

					@media screen and (max-width: $br-tablet) {
						font-size: 22px;
					}
				}

				.price-period {
					font-size: 14px;
					color: var(--neutral-600);
					font-weight: 400;
				}
			}
		}
	}
}

// Shimmer animation
@keyframes shimmer {
	0% {
		transform: translateX(-100%);
	}
	100% {
		transform: translateX(100%);
	}
}

// Hotel fade transition with blur effect
.hotel-fade-enter-active {
	transition: all 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.hotel-fade-leave-active {
	transition: all 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.hotel-fade-enter-from {
	opacity: 0;
	transform: translateY(20px) scale(0.95);
	filter: blur(8px);
}

.hotel-fade-leave-to {
	opacity: 0;
	transform: translateY(-10px) scale(0.98);
	filter: blur(12px);
}

.hotel-fade-enter-to,
.hotel-fade-leave-from {
	opacity: 1;
	transform: translateY(0) scale(1);
	filter: blur(0px);
}
</style>
