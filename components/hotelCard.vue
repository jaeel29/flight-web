<template>
	<Transition name="hotel-fade" appear>
		<div v-if="shouldShowHotel" class="hotel-card" @click.stop="handleCardClick" @auxclick.stop="handleCardClick">
		<div class="hotel-image">
			<!-- Shimmer placeholder -->
			<div v-if="isImageLoading" class="image-placeholder">
				<div class="shimmer-effect"></div>
			</div>

			<img
				:src="hotel.main_photo_url || '/images/hotels.png'"
				:alt="hotel.name"
				@error="onImageError"
				@load="onImageLoad"
				:class="{ 'image-loaded': !isImageLoading }"
			/>

			<div v-if="hotel.star_rating" class="hotel-rating">
				<span class="stars">{{ '★'.repeat(hotel.star_rating) }}</span>
				<!-- <span class="rating-text">{{ hotel.star_rating }}</span> -->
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
				<Transition name="price-transition" mode="out-in">
					<div v-if="isPriceLoading" key="skeleton" class="price-skeleton">
						<div class="skeleton-price">
							<div class="shimmer-effect"></div>
						</div>
					</div>
					<div v-else-if="displayPrice" key="price" class="price-info">
						<span class="price-value">
							${{ displayPrice.amount }}
						</span>
						<span class="price-label">Price per night</span>
						<span v-if="priceError" class="price-error">{{ priceError }}</span>
					</div>
					<div v-else key="no-price" class="price-info">
						<span v-if="priceError" class="price-error">{{ priceError }}</span>
					</div>
				</Transition>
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
import Button from '~/components/button.vue';
import type { Hotel } from '~/composables/useLiteAPI';
import type { PriceAmount } from '~/types/hotels';
import { useHotelRates } from '~/composables/useHotelRates';

// Props
const props = defineProps<{
	hotel: Hotel;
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
}>();

// Emits
const emit = defineEmits<{
	click: [];
	'view-details': [hotelId: string, event?: MouseEvent];
	'hotel-hidden': [hotelId: string];
}>();

// Handle card click with event
const handleCardClick = (event: MouseEvent) => {
	emit('view-details', props.hotel.id, event);
};

// Composables
const { fetchSingleHotelRate } = useHotelRates();

// State
const isImageLoading = ref(true);
const isPriceLoading = ref(false);
const hotelPrice = ref<PriceAmount | null>(null);
const priceError = ref<string | null>(null);

// Computed
const displayPrice = computed(() => {
	if (hotelPrice.value) {
		return {
			amount: hotelPrice.value.amount,
			currency: hotelPrice.value.currency
		};
	}
	// Return null when no price is available
	return null;
});

// Computed property to determine if hotel should be visible
const shouldShowHotel = computed(() => {
	// If there's no search params, show the hotel (no price fetch attempted)
	if (!props.searchParams) {
		return true;
	}
	// If price is loading, show the hotel
	if (isPriceLoading.value) {
		return true;
	}
	// If there's a price, show the hotel
	if (hotelPrice.value) {
		return true;
	}
	// If there's a price error OR no price after loading completed, hide the hotel
	if (priceError.value || (!isPriceLoading.value && !hotelPrice.value)) {
		return false;
	}
	// Default to showing the hotel (fallback case)
	return true;
});



// Methods
const onImageLoad = () => {
	isImageLoading.value = false;
};

const onImageError = (event: Event) => {
	const target = event.target as HTMLImageElement;
	target.src = '/images/hotels.png';
	isImageLoading.value = false;
};

const fetchPrice = async () => {
	if (!props.searchParams) {
		console.log('No search params provided for hotel rates');
		return;
	}

	try {
		isPriceLoading.value = true;
		priceError.value = null;

		const ratesRequest = {
			checkin: props.searchParams.checkin,
			checkout: props.searchParams.checkout,
			currency: props.searchParams.currency || 'USD',
			guestNationality: props.searchParams.guestNationality || 'US',
			countryCode: props.searchParams.countryCode || 'US',
			occupancies: [
				{
					adults: props.searchParams.adults,
					...(props.searchParams.children && props.searchParams.children > 0
						? { children: props.searchParams.children }
						: {}
					)
				}
			]
		};

		const price = await fetchSingleHotelRate(props.hotel.id, ratesRequest);
		hotelPrice.value = price;

	} catch (error: any) {
		console.error('Error fetching hotel rates:', error);
		priceError.value = error.message || 'Failed to load price';
	} finally {
		isPriceLoading.value = false;
	}
};

// Watch for hotel visibility changes
watch(shouldShowHotel, (newValue, oldValue) => {
	// If hotel was visible and now is hidden, emit the event
	if (oldValue === true && newValue === false) {
		emit('hotel-hidden', props.hotel.id);
	}
}, { immediate: false });

// Lifecycle
onMounted(() => {
	if (props.searchParams) {
		fetchPrice();
	}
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
			background: rgba(0, 0, 0, 0.8);
			color: var(--white);
			padding: 6px 10px;
			border-radius: 6px;
			font-size: 12px;
			backdrop-filter: blur(4px);
			z-index: 2;

			// Mobile styles (below tablet breakpoint)
			@media screen and (max-width: $br-tablet) {
				top: 10px;
				right: 10px;
				padding: 4px 8px;
				font-size: 11px;
			}

			.stars {
				color: #ffd700;
				font-size: 12px;
				/* margin-right: 4px; */

				// Mobile styles (below tablet breakpoint)
				@media screen and (max-width: $br-tablet) {
					font-size: 11px;
				}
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

			.price-skeleton {
				display: flex;
				flex-direction: column;
				align-items: flex-end;
				gap: 8px;

				.skeleton-price {
					position: relative;
					width: 80px;
					height: 26px;
					background: var(--neutral-200);
					border-radius: 40px;
					overflow: hidden;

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


			}

			.price-info {
				display: flex;
				flex-direction: column;
				align-items: flex-end;

				// Mobile styles (below tablet breakpoint)
				@media screen and (max-width: $br-tablet) {
					align-items: flex-start;
				}

				.price-label {
					font-size: 12px;
					color: var(--neutral-600);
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

				.price-error {
					font-size: 11px;
					color: var(--error-color, #dc2626);
					margin-top: 2px;
				}
			}

			// Transition styles
			.price-transition-enter-active,
			.price-transition-leave-active {
				transition: all 0.4s ease;
			}

			.price-transition-enter-from {
				opacity: 0;
				filter: blur(8px);
				transform: translateY(8px);
			}

			.price-transition-leave-to {
				opacity: 0;
				filter: blur(8px);
				transform: translateY(-8px);
			}

			.price-transition-enter-to,
			.price-transition-leave-from {
				opacity: 1;
				filter: blur(0px);
				transform: translateY(0);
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
