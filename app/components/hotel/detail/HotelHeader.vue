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
			<!-- Grid Images - Remaining hotel images (2nd, 3rd, 4th, 5th) -->
			<div class="image-grid">
				<div
					v-for="(photo, index) in (hotel.data?.hotelImages || []).slice(1, 5)"
					:key="`grid-${photo.url}-${index}`"
					class="grid-image"
					@click="openImageCarousel(index + 1)"
				>
					<div class="image-container">
						<img
							:src="photo.url"
							:alt="`${hotel.data?.name || 'Hotel'} ${index + 2}`"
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
				<h1>{{ hotel.data?.name }}</h1>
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
					<p class="review-count">{{ hotel.data?.reviewCount }} reviews</p>
				</div>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
import type { HotelDetailResponse } from '~/types/liteAPI/hotel-data/hotels/hotel-details';

// Props
interface Props {
	hotel: HotelDetailResponse;
}

const props = defineProps<Props>();

// Emits
const emit = defineEmits<{
	openImageCarousel: [index: number];
	showAllPhotos: [];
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
</script>

<style scoped lang="scss">
.hotel-header {
	display: flex;
	flex-direction: column;
	gap: 32px;
	padding: 0;
	margin-bottom: 40px;
	max-width: 1000px;
	margin: 0 auto;
	margin-bottom: 48px;

	.hotel-images {
		display: grid;
		grid-template-columns: 2fr 1fr 1fr;
		grid-template-rows: 200px 300px;
		gap: 8px;
		width: 100%;
		/* max-height: 400px; */

		.main-image {
			grid-row: 1 / 3;
			grid-column: 1 / 2;
			cursor: pointer;
			transition: transform 0.3s ease;

			&:hover {
				transform: scale(1.02);
			}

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
				}
			}
		}

		.image-grid {
			display: contents;

			.grid-image {
				position: relative;
				cursor: pointer;
				transition: transform 0.3s ease;

				&:hover {
					transform: scale(1.02);
				}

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
@media (max-width: 768px) {
	.hotel-header {
		gap: 20px;
		margin-bottom: 24px;

		.hotel-images {
			grid-template-columns: 1fr 1fr;
			grid-template-rows: 180px 120px;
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
						grid-row: 2;
						grid-column: 2;
					}

					&:nth-child(3),
					&:nth-child(4) {
						display: none;
					}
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
	}
}

// Tablet styles
@media (min-width: 769px) and (max-width: 1024px) {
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

					&:nth-child(3),
					&:nth-child(4) {
						display: none;
					}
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
}
</style>
