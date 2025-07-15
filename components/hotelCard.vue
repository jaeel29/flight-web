<template>
	<div class="hotel-card" @click.stop="$emit('view-details', hotel.id)" >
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
				<span class="rating-text">{{ hotel.star_rating }} Star</span>
			</div>
		</div>

		<div class="hotel-info">
			<div class="hotel-info-header">
				<h3>{{ hotel.name }}</h3>
				<p class="hotel-location">
					<Icon name="icons:location" size="18" />
					{{ hotel.address }}
					<span v-if="hotel.city">, {{ hotel.city }}</span>
					<span v-if="hotel.country">, {{ hotel.country }}</span>
				</p>

				<!-- <div class="hotel-details">
					<div v-if="hotel.phone" class="detail-item">
						<Icon name="icons:phone" />
						<span>{{ hotel.phone }}</span>
					</div>
					<div v-if="hotel.email" class="detail-item">
						<Icon name="icons:email" />
						<span>{{ hotel.email }}</span>
					</div>
				</div> -->
			</div>

			<!-- <div class="hotel-actions">
				<Button @click.stop="$emit('view-details', hotel.id)" variant="primary" size="medium" label="View Details" />
			</div> -->
		</div>
	</div>
</template>

<script lang="ts" setup>
import { ref } from 'vue';
import Button from '~/components/button.vue';
import type { Hotel } from '~/composables/useLiteAPI';

// Props
defineProps<{
	hotel: Hotel;
}>();

// Emits
defineEmits<{
	click: [];
	'view-details': [hotelId: string];
}>();

// Image loading state
const isImageLoading = ref(true);

// Handle image load
const onImageLoad = () => {
	isImageLoading.value = false;
};

// Handle image error
const onImageError = (event: Event) => {
	const target = event.target as HTMLImageElement;
	target.src = '/images/hotels.png';
	isImageLoading.value = false;
};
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

			.stars {
				color: #ffd700;
				margin-right: 4px;
			}
		}
	}

	.hotel-info {
		padding: 24px;
		flex: 1;
		display: flex;
		flex-direction: column;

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

		.hotel-actions {
			.cta {
				width: 100%;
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
</style>
