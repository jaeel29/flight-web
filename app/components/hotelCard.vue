<template>
	<!-- Only render if hotel has pricing data -->
	<Transition name="hotel-fade" appear v-if="props.batchPrice">
		<div class="hotel-card" @click.stop="handleCardClick" @auxclick.stop="handleCardClick">
			<div class="hotel-image">
				<!-- Shimmer placeholder -->
				<div v-if="isImageLoading" class="image-placeholder">
					<div class="shimmer-effect"></div>
				</div>

				<img
					:src="hotel.main_photo || '/images/hotels.png'"
					:alt="hotel.name"
					@error="onImageError"
					@load="onImageLoad"
					:class="{ 'image-loaded': !isImageLoading }"
				/>

				<!-- Save badge if there's a discount -->
				<div v-if="suggestedPrice && suggestedPrice.amount > props.batchPrice.amount" class="save-badge">
					<Icon name="lucide:crown" size="16" mode="svg" />
					<span>
						Save ${{ Math.round(suggestedPrice.amount - props.batchPrice.amount) }}
					</span>
				</div>

				<!-- Heart/Favorite icon -->
				<button class="favorite-btn" @click.stop="toggleFavorite" aria-label="Add to favorites">
					<Icon :name="isFavorite ? 'lucide:heart' : 'lucide:heart'"
						  :class="{ 'filled': isFavorite }"
						  size="20" />
				</button>

				<!-- Image pagination dots -->
				<div class="image-dots">
					<span v-for="dot in 5" :key="dot"
						  :class="['dot', { active: dot === 1 }]"></span>
				</div>

				<!-- Navigation arrows (placeholder for image carousel) -->
				<div class="image-nav">
					<button class="nav-btn nav-prev" aria-label="Previous image">
						<Icon name="lucide:chevron-left" size="20" />
					</button>
					<button class="nav-btn nav-next" aria-label="Next image">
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
						<span class="price-amount">${{ props.batchPrice.amount }} USD</span>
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
import type { PriceAmount } from '~/types/liteAPI/rates/hotels-rates';
import Rating from './Rating.vue';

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
	batchPrice?: PriceAmount | null; // Phase 2: Price from batch fetch
	suggestedPrice?: PriceAmount | null; // Suggested selling price from rates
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

// Computed properties
const suggestedPrice = computed(() => {
	return props.suggestedPrice;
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

// Helper methods
const getRatingLabel = (stars: number) => {
	if (stars >= 4.5) return 'Wonderful';
	if (stars >= 4.0) return 'Very Good';
	if (stars >= 3.5) return 'Good';
	if (stars >= 3.0) return 'Fair';
	return 'Poor';
};

const getReviewCount = () => {
	// Generate a realistic review count based on hotel rating
	const baseCount = Math.floor(Math.random() * 5000) + 500;
	return baseCount.toLocaleString();
};

const calculateTotalPrice = (pricePerNight?: number) => {
	const nightlyRate = pricePerNight || props.batchPrice?.amount || 0;
	// Assume a 3-night stay for total calculation
	const nights = 3;
	const subtotal = nightlyRate * nights;
	const taxesAndFees = subtotal * 0.15; // 15% taxes and fees
	return Math.round(subtotal + taxesAndFees);
};

const getDiscountPercentage = () => {
	if (!suggestedPrice.value || !props.batchPrice) return 0;
	const discount = ((suggestedPrice.value.amount - props.batchPrice.amount) / suggestedPrice.value.amount) * 100;
	return Math.round(discount);
};

// Computed - Phase 2: Show hotel only if it has pricing data
const displayPrice = computed(() => {
	return props.batchPrice;
});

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
	console.log('✅ Hotel card mounted with batch price:', props.batchPrice?.amount || 'No price');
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

			.dot {
				width: 8px;
				height: 8px;
				border-radius: 50%;
				background: rgba(255, 255, 255, 0.5);
				transition: all 0.2s ease;

				&.active {
					background: var(--white);
					width: 10px;
					height: 10px;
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

				&:hover {
					background: rgba(0, 0, 0, 0.8);
					transform: scale(1.1);
				}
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
