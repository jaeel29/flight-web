<template>
	<div class="hotel-header">
		<!-- Hotel Images Gallery -->
		<div class="hotel-images" id="photos">
			<!-- Main Image - First hotel image -->
			<div class="main-image" @click="openImageCarousel(0)">
				<div class="image-container">
					<img
						v-if="hotel.data?.main_photo"
						:src="hotel.data.main_photo"
						:alt="hotel.data?.name || 'Hotel'"
						@error="handleImageError"
						loading="lazy"
					/>
					<img v-else src="/images/hotels.png" :alt="hotel.data?.name" />
				</div>
			</div>
			<!-- Grid Images - Remaining hotel images (2nd, 3rd, 5th) + Map Preview -->
			<div class="image-grid">
				<!-- Second hotel image -->
				<div
					v-if="(hotel.data?.hotelImages || []).length > 1"
					class="grid-image"
					@click="openImageCarousel(1)"
				>
					<div class="image-container">
						<img
							:src="hotel.data.hotelImages[1]?.url"
							:alt="`${hotel.data?.name || 'Hotel'} 2`"
							@error="handleImageError"
							loading="lazy"
						/>
					</div>
				</div>
				
				<!-- Map Preview (replaces top-right image) -->
				<div class="grid-image map-preview-container">
					<HotelMapPreview 
						:hotel="hotel" 
						@open-fullscreen="openMapModal" 
					/>
				</div>
				
				<!-- Third and fourth hotel images -->
				<div
					v-for="(photo, index) in (hotel.data?.hotelImages || []).slice(2, 4)"
					:key="`grid-${photo.url}-${index}`"
					class="grid-image"
					@click="openImageCarousel(index + 2)"
				>
					<div class="image-container">
						<img
							:src="photo.url"
							:alt="`${hotel.data?.name || 'Hotel'} ${index + 3}`"
							@error="handleImageError"
							loading="lazy"
						/>
					</div>
				</div>
			</div>
		</div>

		<!-- Hotel Information -->
		<div class="hotel-info">
			<div class="hotel-rating">
				<Rating :modelValue="hotel.data?.starRating || 0" :size="20" />
			</div>

			<div class="hotel-name-location">
				<div class="name-and-rate">
					<h1>{{ hotel.data?.name }} Lorem, ipsum dolor sit amet consectetur adipisicing elit. Cumque, vero!</h1>
					<div v-if="retailRate" class="retail-rate-section">
						<div class="rate-display">
							<!-- <span class="rate-label">from</span> -->
							<span class="rate-amount">${{ retailRate.amount }}</span>
							<span class="rate-currency">{{ retailRate.currency }}</span>
							<!-- <span class="rate-period">/ night</span> -->
						</div>
						<!-- <Button  @click="scrollToRooms" variant="primary">
							Reserve
						</Button> -->
					</div>
				</div>
				<div class="hotel-location">
					<Icon name="lucide:map-pin" />
					<span>{{ hotel.data?.address }}, {{ hotel.data?.city }}</span>
				</div>
			</div>

			<!-- Reviews Section -->
			<div class="reviews-section">
				<div class="review-score-badge">
					<span class="score">{{ hotel.data?.rating || 8 }}</span>
				</div>

				<div class="review-text">
					<span class="rating-text">Good</span>
					<p class="review-count" @click="openReviewsModal">{{ hotel.data?.reviewCount }} reviews</p>
				</div>
			</div>
		</div>
	</div>

	<!-- Fullscreen Map Modal -->
	<HotelFullscreenMap 
		:is-open="isMapModalOpen" 
		:hotel="hotel" 
		@close="closeMapModal" 
	/>
</template>

<script lang="ts" setup>
import Button from '~/components/ui/button.vue';
import HotelMapPreview from '~/components/hotel/detail/HotelMapPreview.vue';
import HotelFullscreenMap from '~/components/hotel/detail/HotelFullscreenMap.vue';
import type { HotelDetailResponse } from '~/types/liteAPI/hotel-data/hotels/hotel-details';

// Props
interface Props {
	hotel: HotelDetailResponse;
	retailRate?: {
		amount: number;
		currency: string;
	} | null;
}

const props = defineProps<Props>();

// Modal state
const isMapModalOpen = ref(false);

// Emits
const emit = defineEmits<{
	openImageCarousel: [index: number];
	showAllPhotos: [];
	openReviewsModal: [];
	scrollToRooms: [];
}>();

// Simple error handler for failed images
const handleImageError = (event: Event) => {
	const target = event.target as HTMLImageElement;
	console.log('🖼️ Image failed to load, using fallback:', target.src);
	target.src = '/images/hotels.png';
};

const openImageCarousel = (index: number) => {
	emit('openImageCarousel', index);
};

const openReviewsModal = () => {
	emit('openReviewsModal');
};

const scrollToRooms = () => {
	emit('scrollToRooms');
};

// Map modal handlers
const openMapModal = () => {
	isMapModalOpen.value = true;
};

const closeMapModal = () => {
	isMapModalOpen.value = false;
};
</script>

<style scoped lang="scss">
.hotel-header {
	display: flex;
	flex-direction: column;
	gap: 16px;
	padding: 0 16px;
	max-width: 1000px;
	margin: 0 auto 24px auto;
	
	@media (min-width: $br-tablet-sm) {
		gap: 24px;
		padding: 0 24px;
		margin-bottom: 32px;
	}
	
	@media (min-width: $br-desktop) {
		gap: 32px;
		padding: 0;
		margin-bottom: 48px;
	}

	.hotel-images {
		display: grid;
		grid-template-columns: 2fr 1fr 1fr;
		grid-template-rows: 250px 250px;
		gap: 8px;
		width: 100%;

		.main-image {
			grid-row: 1 / 3;
			grid-column: 1 / 2;
			cursor: pointer;
			transition: transform 0.3s ease;

			.image-container {
				position: relative;
				width: 100%;
				height: 100%;
				overflow: hidden;
				border-radius: 12px;
				background: var(--neutral-200);

				img {
					width: 100%;
					height: 100%;
					object-fit: cover;
					transition: all 0.3s ease;
					display: block;

					&:hover {
						transform: scale(1.05);
					}
				}
			}
		}

		.image-grid {
			display: contents;
			.grid-image {
				position: relative;
				cursor: pointer;
				transition: transform 0.3s ease;

				.image-container {
					position: relative;
					width: 100%;
					height: 100%;
					overflow: hidden;
					border-radius: 8px;
					background: var(--neutral-200);
					img {
						width: 100%;
						height: 100%;
						object-fit: cover;
						transition: all 0.3s ease;
						display: block;

						&:hover {
							transform: scale(1.05);
						}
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

				&:nth-child(4) {
					grid-row: 2;
					grid-column: 3;
				}
			}
			
			// Map preview container styling
			.map-preview-container {
				cursor: pointer;
				overflow: hidden;
				border-radius: 8px;

				:deep(.hotel-map-preview) {
					transition: all 0.3s ease;

					&:hover {
						transform: scale(1.05);
					}
				}

				&:nth-child(2) {
					grid-row: 1;
					grid-column: 3;
				}
				
				// Override image container styles for map
				.image-container {
					display: none; // Hide if it exists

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
			gap: 12px;
			
			.name-and-rate {
				display: flex;
				align-items: flex-start;
				justify-content: space-between;
				gap: 64px;
				flex-wrap: wrap;
				
				@media (max-width: $br-tablet) {
					flex-direction: column;
					align-items: flex-start;
					gap: 12px;
				}
			}

			h1 {
				font-family: 'Onest', sans-serif;
				font-size: 24px;
				color: var(--headline-color);
				font-weight: 550;
				line-height: 1.3;
				font-feature-settings: normal;
				flex: 1;
				min-width: 0;
			}

			.retail-rate-section {
				display: flex;
				align-items: center;
				gap: 16px;
				
				@media (max-width: $br-mobile) {
					flex-direction: column;
					align-items: flex-start;
					gap: 8px;
				}
				
				.rate-display {
					display: flex;
					align-items: baseline;
					gap: 4px;
					
					.rate-label {
						font-size: 14px;
						color: var(--primary-500);
						font-weight: 400;
					}
					
					.rate-amount {
						font-size: 24px;
						color: var(--primary-500);
						font-weight: 600;
					}
					
					.rate-currency {
						font-size: 24px;
						color: var(--primary-500);
						font-weight: 400;
					}
					
					.rate-period {
						font-size: 14px;
						color: var(--primary-500);
						font-weight: 400;
					}
				}
				
				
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
				border-bottom-right-radius: 4px;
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
}

// Mobile styles
@media (max-width: $br-mobile) {
	.hotel-header {
		.hotel-images {
			grid-template-columns: 1fr 1fr;
			grid-template-rows: 200px 100px;
			gap: 6px;

			.main-image {
				grid-row: 1;
				grid-column: 1 / 3;
				
				.image-container {
					border-radius: 8px;
				}
			}

			.image-grid {
				.grid-image {
					&:first-child {
						grid-row: 2;
						grid-column: 1;
					}

					&:nth-child(3),
					&:nth-child(4) {
						display: none;
					}
					
					.image-container {
						border-radius: 6px;
					}
				}
				
				// Map preview in mobile - position in second column
				.map-preview-container {
					grid-row: 2;
					grid-column: 2;
				}
			}
		}

		.hotel-info {
			text-align: left;
			gap: 16px;

			.hotel-name-location {
				gap: 4px;
				
				.name-and-rate {
					flex-direction: column;
					gap: 8px;
				}
				
				h1 {
					font-size: 20px;
					line-height: 1.2;
				}
				
				.retail-rate-section {
					display: none;
				}
				
				.hotel-location {
					font-size: 14px;
				}
			}

			.reviews-section {
				gap: 10px;
				
				.review-score-badge {
					width: 28px;
					height: 28px;

					.score {
						font-size: 10px;
					}
				}
				
				.review-text {
					.rating-text {
						font-size: 13px;
					}
					
					.review-count {
						font-size: 11px;
					}
				}
			}
		}
	}
}

// Small tablet styles
@media (min-width: $br-tablet-sm) and (max-width: $br-tablet) {
	.hotel-header {
		.hotel-images {
			grid-template-columns: 1fr 1fr;
			grid-template-rows: 220px 140px;
			gap: 8px;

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

					&:nth-child(3),
					&:nth-child(4) {
						display: none;
					}
				}
				
				// Map preview in small tablet - position in second column  
				.map-preview-container {
					grid-row: 2;
					grid-column: 2;
				}
			}
		}

		.hotel-info {
			.hotel-name-location {
				.name-and-rate {
					flex-direction: column;
					align-items: flex-start;
					gap: 10px;
				}
				
				h1 {
					font-size: 24px;
				}
				
				.retail-rate-section {
					display: none;
				}
			}
		}
	}
}

// Tablet styles
@media (min-width: $br-tablet) and (max-width: $br-desktop) {
	.hotel-header {
		.hotel-images {
			grid-template-columns: 2fr 1fr;
			grid-template-rows: 240px 220px;
			max-height: 460px;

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

					&:nth-child(3),
					&:nth-child(4) {
						display: none;
					}
				}
				
				// Map preview in tablet - position at bottom right
				.map-preview-container {
					grid-row: 2;
					grid-column: 2;
				}
			}
		}

		.hotel-info {
			.hotel-name-location {
				.name-and-rate {
					flex-direction: row;
					align-items: flex-start;
					gap: 16px;
				}
				
				h1 {
					font-size: 26px;
				}
				
				.retail-rate-section {
					display: none;
				}
			}
		}
	}
}
</style>
