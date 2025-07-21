<template>
	<div class="hotel-header">
		<!-- Hotel Images Gallery -->
		<div class="hotel-images" id="photos">
			<div class="main-image" @click="openImageCarousel(0)">
				<div class="image-container">
					<img
						:src="hotel.data?.main_photo || hotel.data?.hotelImages?.[0]?.url || '/images/hotels.png'"
						:alt="hotel.data?.name || 'Hotel'"
						@error="onImageError"
						@load="onMainImageLoad"
						:class="{ loaded: !mainImageLoading }"
					/>
					<div v-if="mainImageLoading" class="skeleton-placeholder skeleton-shimmer"></div>
				</div>
			</div>
			<div class="image-grid">
				<div
					v-for="(photo, index) in (hotel.data?.hotelImages || []).slice(0, 4)"
					:key="index"
					class="grid-image"
					@click="openImageCarousel(index + 1)"
				>
					<div class="image-container">
						<img
							:src="photo.url"
							:alt="`${hotel.data?.name || 'Hotel'} ${index + 1}`"
							@error="onImageError"
							@load="onGridImageLoad(index)"
							:class="{ loaded: !gridImagesLoading[index] }"
						/>
						<div v-if="gridImagesLoading[index]" class="skeleton-placeholder skeleton-shimmer"></div>
					</div>
				</div>
				<!-- <div class="more-photos" @click="showAllPhotos"> -->
					<!-- <Icon name="lucide:plus" /> -->
					<!-- <span>All photos ({{ hotel.data?.hotelImages?.length || 0 }})</span> -->
				<!-- </div> -->
			</div>
		</div>

		<!-- Hotel Information -->
		<div class="hotel-info">
			<div class="hotel-rating">
				<Rating :modelValue="hotel.data?.starRating || 0" :size="24" />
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
					<div class="review-link">
						<a href="#reviews" class="review-count">{{ hotel.data?.reviewCount || '7,445' }} reviews</a>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { ref, watch } from 'vue';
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

// Image loading states
const mainImageLoading = ref(true);
const gridImagesLoading = ref<boolean[]>([]);

// Initialize grid images loading states
const initializeGridImagesLoading = () => {
	const photosCount = props.hotel?.data?.hotelImages?.length || 0;
	const imagesToShow = Math.min(photosCount, 4);
	gridImagesLoading.value = Array(imagesToShow).fill(true);
};

// Initialize when hotel data changes
watch(() => props.hotel, () => {
	if (props.hotel) {
		mainImageLoading.value = true;
		initializeGridImagesLoading();
	}
}, { immediate: true });

// Event handlers
const onImageError = (event: Event) => {
	const target = event.target as HTMLImageElement;
	target.src = '/images/hotels.png';
};

const onMainImageLoad = () => {
	mainImageLoading.value = false;
};

const onGridImageLoad = (index: number) => {
	if (gridImagesLoading.value[index] !== undefined) {
		gridImagesLoading.value[index] = false;
	}
};

const openImageCarousel = (index: number) => {
	emit('openImageCarousel', index);
};

const showAllPhotos = () => {
	emit('showAllPhotos');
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
		grid-template-rows: 200px 190px;
		gap: 8px;
		width: 100%;
		max-height: 400px;

		.main-image {
			grid-row: 1 / 3;
			grid-column: 1 / 2;
			cursor: pointer;
			transition: transform 0.3s ease;

			&:hover .image-container img {
				transform: scale(1.02);
			}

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
				cursor: pointer;
				transition: transform 0.3s ease;

				&:hover .image-container img {
					transform: scale(1.02);
				}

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

				&:nth-child(4) {
					grid-row: 2;
					grid-column: 3;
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
				transition: all 0.3s ease;
				position: relative;

				&:hover {
					background: rgba(0, 0, 0, 0.8);
					transform: scale(1.05);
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
	}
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

// Mobile styles
@media (max-width: 768px) {
	.hotel-header {
		gap: 20px;
		margin-bottom: 24px;

		.hotel-images {
			grid-template-columns: 1fr 1fr;
			grid-template-rows: 180px 120px;
			/* max-height: 270px; */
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

					&:nth-child(4) {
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

					&:nth-child(3) {
						display: none;
					}

					&:nth-child(4) {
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
}
</style>