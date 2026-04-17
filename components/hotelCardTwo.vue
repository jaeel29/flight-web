<template>
	<div class="hotel-card-wrapper">
		<div class="hotel-content">
			<div class="image" :style="{ backgroundImage: `url(${hotel.image})` }"></div>

			<div class="content">
				<h5 class="name">{{ hotel.name }}</h5>

				<div class="stars">
					<span v-for="n in hotel.rating" :key="n">★</span>
				</div>

				<div class="location">
					<Icon name="icons:pin" size="20" mode="svg" />
					<p>{{ hotel.location }}</p>
				</div>

				<div class="reviews">
					<span class="score">{{ hotel.reviewScore }}</span>
					<span class="label">Wonderful</span>
					<span class="count">({{ hotel.reviewCount }} reviews)</span>
				</div>

				<div class="pricing">
					<p class="price">{{ formatPrice(hotel.price) }} MAD</p>
					<p class="per-night">per night</p>
				</div>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
import type { Hotel } from '~/data/hotelsData';

const props = defineProps<{
	hotel: Hotel;
}>();

const formatPrice = (value: number) => value.toLocaleString('en-US', { maximumFractionDigits: 0 });
</script>

<style lang="scss" scoped>
.hotel-card-wrapper {
	border-radius: 16px;
	overflow: hidden;
	background-color: #fff;
	box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
	transition: transform 0.3s;
	width: 320px;
	flex-shrink: 0;

	/* &:hover {
		transform: translateY(-4px);
	} */
}

.hotel-content {
	display: flex;
	flex-direction: column;
	width: 100%;
	height: 100%;
}

.image {
	height: 180px;
	background-size: cover;
	background-position: center;
	background-color: var(--neutral-100);
}

.content {
	padding: 20px;
	display: flex;
	flex-direction: column;
	gap: 6px;
	flex: 1;
}

.name {
	font-size: 16px;
	font-weight: 600;
	margin: 0;
}

.stars {
	color: #f59e0b; // Amber
	font-size: 14px;
}

.location {
	font-size: 13px;
	color: #666;
	margin-top: -2px;
	display: flex;
	align-items: center;
	gap: 4px;
}

.reviews {
	display: flex;
	align-items: center;
	gap: 6px;
	font-size: 13px;
	color: #444;

	.score {
		background-color: #22c55e;
		color: white;
		padding: 2px 6px;
		border-radius: 4px;
		font-weight: bold;
		font-size: 12px;
	}
}

.pricing {
	margin-top: auto;

	.price {
		font-size: 18px;
		font-weight: bold;
	}

	.per-night {
		font-size: 12px;
		color: #888;
	}
}
</style>
