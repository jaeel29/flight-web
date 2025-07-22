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

			<div v-if="hotel.stars" class="hotel-rating">
				<Rating :modelValue="hotel.stars" :size="16" />
			</div>
		</div>

		<div class="hotel-info">
			<div class="hotel-info-header">
				<h3>{{ hotel.name }}</h3>
				<p class="hotel-location">
					<Icon name="icons:location" size="18" />
					{{ hotel.address }}, {{ hotel?.city }}
				</p>
			</div>

			<div class="price-container">
				<div class="price-info">
					<div class="price-main">
						<span class="price-value">
							${{ props.batchPrice.amount }}
						</span>
						<span class="price-label">per night</span>
					</div>

					<!-- Show suggested selling price if it's different and higher -->
					<div v-if="suggestedPrice && suggestedPrice.amount > props.batchPrice.amount" class="price-comparison">
						<span class="suggested-price">
							${{ suggestedPrice.amount }}
						</span>
						<span class="savings-badge">
							Save ${{ (suggestedPrice.amount - props.batchPrice.amount).toFixed(0) }}
						</span>
					</div>
				</div>
			</div>

			<!-- <div class="hotel-actions">
				<Button @click.stop="$emit('view-details', hotel.id)" variant="primary" size="medium" label="View Details" />
			</div> -->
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

// Note: Now using batch pricing from parent component instead of individual fetching
// const { rates, getMinimumPrice, fetchHotelRates } = useHotelRates();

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
	background: var(--white);
	border-radius: 16px;
	overflow: hidden;
	/* box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1); */
	border: 1px solid var(--neutral-200);
	transition: all 0.3s ease;
	display: flex;
	flex-direction: column;
	cursor: pointer;

	&:hover {
		transform: translateY(-4px);
		border-color: transparent;
		box-shadow:
			0 4px 8px rgba(41, 41, 41, 0.06),
			0 2px 4px rgba(41, 41, 41, 0.04),
			0 1px 2px rgba(41, 41, 41, 0.04),
			0 0 0 1px rgba(41, 41, 41, 0.04),
			inset 0 -0.5px 0.5px rgba(41, 41, 41, 0.08);
	}

	.hotel-image {
		position: relative;
		height: 220px;
		overflow: hidden;

		// Tablet styles (below desktop breakpoint)
		@media screen and (max-width: $br-desktop) {
			height: 200px;
		}

		// Mobile styles (below tablet breakpoint)
		@media screen and (max-width: $br-tablet) {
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

		.hotel-rating {
			position: absolute;
			top: 12px;
			right: 12px;
			z-index: 2;
			padding: 8px 12px;
			border-radius: 40px;
			background: rgba(0, 0, 0, 0.7);
			backdrop-filter: blur(4px);

			// Mobile styles (below tablet breakpoint)
			@media screen and (max-width: $br-tablet) {
				top: 10px;
				right: 10px;
				padding: 4px 8px;
				font-size: 11px;
			}
		}
	}

	.hotel-info {
		padding: 24px;
		flex: 1;
		display: flex;
		/* flex-direction: column; */
		gap: 24px;


		.hotel-info-header {
			flex: 1;
		}

		h3 {
			font-size: 20px;
			font-weight: 600;
			color: var(--headline-color);
			margin-bottom: 12px;
			line-height: 1.3;
		}

		.hotel-location {
			display: flex;
			align-items: flex-start;
			gap: 6px;
			color: var(--body-color);
			font-size: 14px;
			line-height: 1.4;
			font-weight: 400;
		}

		// Tablet styles (below desktop breakpoint)
		@media screen and (max-width: $br-desktop) {
			padding: 20px;
			gap: 20px;

			h3 {
				font-size: 18px;
				margin-bottom: 10px;
			}

			.hotel-location {
				font-size: 13px;
			}
		}

		// Mobile styles (below tablet breakpoint)
		@media screen and (max-width: $br-tablet) {
			padding: 16px;
			gap: 16px;
			flex-direction: column;

			h3 {
				font-size: 16px;
				margin-bottom: 8px;
			}

			.hotel-location {
				font-size: 12px;
				gap: 4px;
			}
		}

		.hotel-details {
			margin-bottom: 20px;

			.detail-item {
				display: flex;
				align-items: center;
				gap: 8px;
				margin-bottom: 8px;
				font-size: 13px;
				color: var(--neutral-600);

				&:last-child {
					margin-bottom: 0;
				}
			}
		}

		.price-container {
			// Mobile styles (below tablet breakpoint)
			@media screen and (max-width: $br-tablet) {
				align-self: flex-start;
			}

			.price-info {
				display: flex;
				flex-direction: column;
				align-items: flex-end;
				gap: 8px;

				// Mobile styles (below tablet breakpoint)
				@media screen and (max-width: $br-tablet) {
					align-items: flex-start;
				}

				.price-main {
					display: flex;
					flex-direction: column;
					align-items: flex-end;

					// Mobile styles (below tablet breakpoint)
					@media screen and (max-width: $br-tablet) {
						align-items: flex-start;
					}

					.price-value {
						font-size: 22px;
						font-weight: 600;
						color: var(--headline-color);
						transition: opacity 0.3s ease;

						// Tablet styles (below desktop breakpoint)
						@media screen and (max-width: $br-desktop) {
							font-size: 20px;
						}

						// Mobile styles (below tablet breakpoint)
						@media screen and (max-width: $br-tablet) {
							font-size: 18px;
						}
					}

					.price-label {
						font-size: 12px;
						color: var(--neutral-600);
					}
				}

				.price-comparison {
					display: flex;
					flex-direction: column;
					align-items: flex-end;
					gap: 4px;

					// Mobile styles (below tablet breakpoint)
					@media screen and (max-width: $br-tablet) {
						align-items: flex-start;
					}

					.suggested-price {
						font-size: 14px;
						color: var(--neutral-500);
						text-decoration: line-through;
						font-weight: 500;

						// Mobile styles (below tablet breakpoint)
						@media screen and (max-width: $br-tablet) {
							font-size: 13px;
						}
					}

					.savings-badge {
						background: var(--primary-500);
						color: var(--white);
						font-size: 11px;
						font-weight: 600;
						padding: 4px 8px;
						border-radius: 20px;
						white-space: nowrap;

						// Mobile styles (below tablet breakpoint)
						@media screen and (max-width: $br-tablet) {
							font-size: 10px;
							padding: 3px 6px;
						}
					}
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
