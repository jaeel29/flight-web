<template>
	<div class="property-card" @click="handleClick">
		<div class="property-image">
			<img :src="imageUrl" :alt="hotelName" />
			<button class="favorite-btn" @click.stop="toggleFavorite">
				<Icon :name="isFavorite ? 'icons:heart-filled' : 'icons:heart'" mode="svg" size="20" />
			</button>
		</div>
		<div class="property-content">
			<h3 class="property-name">{{ hotelName }}</h3>
			<div class="property-rating">
				<span class="rating-score">{{ rating }}/10</span>
				<span class="review-count">({{ reviewCount }})</span>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { ref } from 'vue';

interface Props {
	hotelName: string;
	rating: number;
	reviewCount: number;
	imageUrl: string;
	hotelId?: string;
	location?: string;
	isFavoriteInitial?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
	isFavoriteInitial: false,
});

const emit = defineEmits<{
	click: [property: Props];
	favoriteToggle: [hotelId: string, isFavorite: boolean];
}>();

const isFavorite = ref(props.isFavoriteInitial);

const handleClick = () => {
	emit('click', props);
};

const toggleFavorite = () => {
	isFavorite.value = !isFavorite.value;
	if (props.hotelId) {
		emit('favoriteToggle', props.hotelId, isFavorite.value);
	}
};
</script>

<style scoped lang="scss">
.property-card {
	background: var(--white);
	border-radius: 16px;
	overflow: hidden;
	cursor: pointer;
	transition: all 0.3s ease;
	box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
	width: 100%;
	max-width: 400px;

	&:hover {
		transform: translateY(-4px);
		box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
	}

	@media (max-width: $br-mobile) {
		max-width: none;
	}

	.property-image {
		position: relative;
		width: 100%;
		height: 200px;
		overflow: hidden;

		@media (max-width: $br-tablet) {
			height: 180px;
		}

		@media (max-width: $br-mobile) {
			height: 160px;
		}

		img {
			width: 100%;
			height: 100%;
			object-fit: cover;
			transition: transform 0.3s ease;
		}

		&:hover img {
			transform: scale(1.05);
		}

		.favorite-btn {
			position: absolute;
			top: 12px;
			right: 12px;
			width: 40px;
			height: 40px;
			background: var(--white);
			border: none;
			border-radius: 50%;
			display: flex;
			align-items: center;
			justify-content: center;
			cursor: pointer;
			transition: all 0.2s ease;
			box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

			&:hover {
				transform: scale(1.1);
				box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
			}

			:deep(svg) {
				transition: color 0.2s ease;
			}

			:deep(.heart-filled svg) {
				color: #ff385c;
			}

			:deep(.heart svg) {
				color: var(--neutral-600);
			}
		}
	}

	.property-content {
		padding: 20px;

		@media (max-width: $br-tablet) {
			padding: 16px;
		}

		@media (max-width: $br-mobile) {
			padding: 16px;
		}

		.property-name {
			font-size: 18px;
			font-weight: 600;
			color: var(--neutral-900);
			margin: 0 0 8px 0;
			line-height: 1.3;

			@media (max-width: $br-tablet) {
				font-size: 16px;
			}

			@media (max-width: $br-mobile) {
				font-size: 16px;
				margin-bottom: 6px;
			}
		}

		.property-rating {
			display: flex;
			align-items: center;
			gap: 6px;

			.rating-score {
				font-size: 16px;
				font-weight: 700;
				color: var(--neutral-900);

				@media (max-width: $br-mobile) {
					font-size: 15px;
				}
			}

			.review-count {
				font-size: 14px;
				color: var(--neutral-600);

				@media (max-width: $br-mobile) {
					font-size: 13px;
				}
			}
		}
	}
}
</style>