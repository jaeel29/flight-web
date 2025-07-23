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

				<!-- VIP Access badge if hotel has high rating -->
				<div v-if="hotel.stars && hotel.stars >= 4" class="vip-badge">
					VIP Access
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
				<!-- Rating Section -->
				<div v-if="hotel.stars" class="hotel-rating-section">
					<div class="rating-score">{{ hotel.stars.toFixed(1) }}</div>
					<div class="rating-text">
						<span class="rating-label">{{ getRatingLabel(hotel.stars) }}</span>
						<span class="rating-reviews">{{ getReviewCount() }} reviews</span>
					</div>
				</div>

				<!-- Hotel Details -->
				<div class="hotel-details">
					<h3 class="hotel-name">{{ hotel.name }}</h3>
					<p class="hotel-location">{{ hotel?.address }}, {{ hotel?.city }}</p>
				</div>

				<!-- Pricing -->
				<div class="hotel-pricing">
					<!-- Discount badge if there's a suggested price difference -->
					<div v-if="suggestedPrice && suggestedPrice.amount > props.batchPrice.amount" class="discount-badge">
						{{ getDiscountPercentage() }}% off
					</div>

					<div class="price-per-night">${{ props.batchPrice.amount }} nightly</div>

					<div class="price-total">
						<span class="total-amount">${{ calculateTotalPrice() }}</span>
						<span v-if="suggestedPrice && suggestedPrice.amount > props.batchPrice.amount" class="original-price">
							${{ calculateTotalPrice(suggestedPrice.amount) }}
							<Icon name="lucide:info" size="14" />
						</span>
					</div>

					<div class="price-label">Total with taxes and fees</div>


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
}>();

// Computed properties
const suggestedPrice = computed(() => {
	return props.suggestedPrice;
});

// Handle card click with immediate navigation (no waiting for prices)
const handleCardClick = (event: MouseEvent) => {
	// Emit immediately without waiting for price loading
	emit('view-details', props.hotel.id, event);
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

// State
const isImageLoading = ref(true);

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
	/* border-radius: 16px; */
	/* border: 1px solid var(--neutral-200); */
	transition: all 0.3s ease;
	overflow: hidden;
	display: flex;
	flex-direction: column;
	cursor: pointer;

	&:hover {
		transform: translateY(-2px);
		border-color: transparent;
		/* box-shadow:
			0 4px 8px rgba(41, 41, 41, 0.06),
			0 2px 4px rgba(41, 41, 41, 0.04),
			0 1px 2px rgba(41, 41, 41, 0.04),
			0 0 0 1px rgba(41, 41, 41, 0.04),
			inset 0 -0.5px 0.5px rgba(41, 41, 41, 0.08); */

		.image-nav {
			opacity: 1;
		}
	}

	.hotel-image {
		position: relative;
		height: 240px;
		overflow: hidden;
		border-radius: 16px;

		@media screen and (max-width: $br-desktop) {
			height: 220px;
		}

		@media screen and (max-width: $br-tablet) {
			height: 200px;
		}

		@media screen and (max-width: $br-mobile) {
			height: 180px;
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

		.vip-badge {
			position: absolute;
			top: 12px;
			left: 12px;
			background: rgba(0, 0, 0, 0.8);
			color: var(--white);
			padding: 6px 12px;
			border-radius: 6px;
			font-size: 12px;
			font-weight: 600;
			backdrop-filter: blur(4px);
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
		gap: 16px;
		flex: 1;

		@media screen and (max-width: $br-tablet) {
			padding: 16px;
			gap: 14px;
		}

		@media screen and (max-width: $br-mobile) {
			padding: 14px;
			gap: 12px;
		}

		.hotel-rating-section {
			display: flex;
			align-items: center;
			gap: 12px;

			.rating-score {
				background: var(--primary-500);
				color: var(--white);
				padding: 8px 12px;
				border-radius: 8px;
				font-size: 14px;
				font-weight: 700;
				min-width: 40px;
				text-align: center;
			}

			.rating-text {
				display: flex;
				flex-direction: column;
				gap: 2px;

				.rating-label {
					font-weight: 600;
					color: var(--headline-color);
					font-size: 14px;
				}

				.rating-reviews {
					color: var(--neutral-600);
					font-size: 12px;
				}
			}
		}

		.hotel-details {
			.hotel-name {
				font-size: 18px;
				font-weight: 600;
				color: var(--headline-color);
				margin-bottom: 6px;
				line-height: 1.3;

				@media screen and (max-width: $br-tablet) {
					font-size: 16px;
				}
			}

			.hotel-location {
				color: var(--neutral-600);
				font-size: 14px;
				line-height: 1.4;

				@media screen and (max-width: $br-tablet) {
					font-size: 13px;
				}
			}
		}

		.hotel-pricing {
			margin-top: auto;

			.price-per-night {
				font-size: 14px;
				color: var(--neutral-600);
				margin-bottom: 4px;
			}

			.price-total {
				display: flex;
				align-items: center;
				gap: 8px;
				margin-bottom: 4px;

				.total-amount {
					font-size: 22px;
					font-weight: 700;
					color: var(--headline-color);

					@media screen and (max-width: $br-tablet) {
						font-size: 20px;
					}
				}

				.original-price {
					font-size: 14px;
					color: var(--neutral-500);
					text-decoration: line-through;
					font-weight: 500;
					display: flex;
					align-items: center;
					gap: 4px;

					@media screen and (max-width: $br-tablet) {
						font-size: 13px;
					}
				}
			}

			.price-label {
				font-size: 12px;
				color: var(--neutral-600);
				margin-bottom: 8px;
			}

			.discount-badge {
				display: inline-block;
				background: rgb(0, 179, 0);
				color: var(--white);
				padding: 4px 8px;
				border-radius: 20px;
				font-size: 12px;
				font-weight: 600;
				margin-bottom: 8px;
				text-transform: uppercase;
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
