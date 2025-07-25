<template>
	<!-- Only render if hotel has pricing data -->
	<Transition name="hotel-fade" appear v-if="displayPrice">
		<div class="hotel-card" @click.stop="handleCardClick" @auxclick.stop="handleCardClick">
			<!-- {{ hotelImages }} -->

			<div class="hotel-image">
				<!-- Shimmer placeholder -->
				<div v-if="isImageLoading" class="image-placeholder">
					<div class="shimmer-effect"></div>
				</div>

				<img
					:src="currentImage"
					:alt="hotel.name"
					@error="onImageError"
					@load="onImageLoad"
					:class="{ 'image-loaded': !isImageLoading }"
				/>

				<!-- Save badge if there's a discount -->
				<div v-if="suggestedPrice && suggestedPrice.amount > displayPrice.amount" class="save-badge">
					<Icon name="lucide:crown" size="16" mode="svg" />
					<span>
						Save ${{ Math.round(suggestedPrice.amount - displayPrice.amount) }}
					</span>
				</div>

				<!-- Heart/Favorite icon -->
				<button class="favorite-btn" @click.stop="toggleFavorite" aria-label="Add to favorites">
					<Icon :name="isFavorite ? 'lucide:heart' : 'lucide:heart'"
						  :class="{ 'filled': isFavorite }"
						  size="20" />
				</button>

				<!-- Image pagination dots (show only after interaction and max 5) -->
				<div class="image-dots" v-if="shouldShowDots">
					<span v-for="(dotIndex, position) in visibleDots" :key="dotIndex"
						  :class="['dot', {
						  	active: dotIndex === currentImageIndex,
						  	'first-dot': position === 0 && visibleDots.length > 2,
						  	'last-dot': position === visibleDots.length - 1 && visibleDots.length > 2
						  }]"
						  @click.stop="goToImage(dotIndex)"></span>
				</div>

				<!-- Navigation arrows (placeholder for image carousel) -->
				<div class="image-nav">
					<button class="nav-btn nav-prev" aria-label="Previous image" @click.stop="prevImage" v-if="showPrevArrow">
						<Icon name="lucide:chevron-left" size="20" />
					</button>
					<button class="nav-btn nav-next" aria-label="Next image" @click.stop="nextImage" v-if="showNextArrow">
						<Icon name="lucide:chevron-right" size="20" />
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
	</Transition>
</template>

<script lang="ts" setup>
import { ref, onMounted, computed, watch } from 'vue';
import type { HotelData } from '~/types/liteAPI/hotel-data/hotels/hotels-list';
import { useHotelRates } from '~/composables/liteapi/rates/useHotelRates';
import { useHotelDetails } from '~/composables/liteapi/data/hotels/useHotelDetails';
import type { PriceAmount } from '~/types/liteAPI/rates/hotels-rates';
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
const isImageLoading = ref(true);
const isFavorite = ref(false);
const currentImageIndex = ref(0);
const hasInteracted = ref(false); // Track if user has interacted with carousel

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

const currentImage = computed(() => {
	return hotelImages.value[currentImageIndex.value] || '/images/hotels.png';
});

const showPrevArrow = computed(() => {
	return hotelImages.value.length > 1;
});

const showNextArrow = computed(() => {
	return hotelImages.value.length > 1;
});

// Always show dots when there are multiple images, limit to 5 dots max
const shouldShowDots = computed(() => {
	return hotelImages.value.length > 1;
});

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
	// Emit immediately without waiting for price loading
	emit('view-details', props.hotel.id, event);
};

// Toggle favorite
const toggleFavorite = () => {
	isFavorite.value = !isFavorite.value;
	emit('toggle-favorite', props.hotel.id);
};

// Image carousel navigation with circular navigation
const prevImage = () => {
	if (hotelImages.value.length <= 1) return;

	hasInteracted.value = true; // Mark as interacted

	if (currentImageIndex.value > 0) {
		currentImageIndex.value--;
	} else {
		// Go to last image when at first image
		currentImageIndex.value = hotelImages.value.length - 1;
	}
};

const nextImage = () => {
	if (hotelImages.value.length <= 1) return;

	hasInteracted.value = true; // Mark as interacted

	if (currentImageIndex.value < hotelImages.value.length - 1) {
		currentImageIndex.value++;
	} else {
		// Go to first image when at last image
		currentImageIndex.value = 0;
	}
};

const goToImage = (index: number) => {
	if (index >= 0 && index < hotelImages.value.length) {
		hasInteracted.value = true; // Mark as interacted
		currentImageIndex.value = index;
	}
};


// Methods
const onImageLoad = () => {
	isImageLoading.value = false;
};

const onImageError = (event: Event) => {
	const target = event.target as HTMLImageElement;
	console.log(`🖼️ Image failed to load for ${props.hotel.name}: ${target.src}`);
	target.src = '/images/hotels.png';
	isImageLoading.value = false;
};

// Lifecycle
onMounted(() => {
	console.log('✅ Hotel card mounted with display price:', displayPrice.value?.amount || 'No price');
});

// Watch for hotel changes and reset image index
watch(() => props.hotel.id, () => {
	currentImageIndex.value = 0;
	isImageLoading.value = true;
	hasInteracted.value = false; // Reset interaction state
}, { immediate: true });

// Watch for image changes and reset loading state
watch(() => currentImage.value, () => {
	isImageLoading.value = true;
});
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

		.image-placeholder {
			position: absolute;
			top: 0;
			left: 0;
			right: 0;
			bottom: 0;
			background: var(--neutral-200);
			z-index: 1;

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

		img {
			width: 100%;
			height: 100%;
			object-fit: cover;
			opacity: 0;
			transition: opacity 0.3s ease;

			&.image-loaded {
				opacity: 1;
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
				background: var(--white);
				transform: scale(1.1);
			}

			.filled {
				color: #ff4757;
			}
		}

		.image-dots {
			position: absolute;
			bottom: 16px;
			left: 50%;
			transform: translateX(-50%);
			display: flex;
			gap: 6px;
			z-index: 2;
			justify-content: center;
			align-items: center;
			transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);

			.dot {
				width: 8px;
				height: 8px;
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
					background: var(--white);
					width: 10px;
					height: 10px;
				}

				&.first-dot,
				&.last-dot {
					width: 6px;
					height: 6px;
					opacity: 0.7;

					&.active {
						width: 8px;
						height: 8px;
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
			opacity: 0;
			transition: opacity 0.3s ease;
			pointer-events: none;

			.nav-btn {
				width: 36px;
				height: 36px;
				border-radius: 50%;
				background: rgba(0, 0, 0, 0.6);
				border: none;
				color: var(--white);
				display: flex;
				align-items: center;
				justify-content: center;
				cursor: pointer;
				transition: all 0.2s ease;
				pointer-events: auto;
				backdrop-filter: blur(4px);

				&:hover {
					background: rgba(0, 0, 0, 0.8);
					transform: scale(1.1);
				}

				&:active {
					transform: scale(0.95);
				}
			}
		}

		// Show navigation on hover
		&:hover .image-nav {
			opacity: 1;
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
