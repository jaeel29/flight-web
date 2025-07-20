<template>
	<div class="hotel-section" id="location">
		<h2>Location</h2>
		<div class="location-content">
			<div class="location-info">
				<h3>Address</h3>
				<p>{{ hotel.address }}, {{ hotel.city }}, {{ hotel.country }}</p>
				<p v-if="hotel.zip_code">Zip Code: {{ hotel.zip_code }}</p>
				<p v-if="hotel.distance">Distance: {{ hotel.distance }}km from center</p>
			</div>
			<div class="map-placeholder">
				<p>Map integration coming soon</p>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
import type { Hotel } from '~/composables/useHotels';

// Props
interface Props {
	hotel: Hotel;
}

const props = defineProps<Props>();
</script>

<style scoped lang="scss">
.hotel-section {
	margin-bottom: 48px;
	scroll-margin-top: 120px; // Account for sticky header + tab nav

	h2 {
		font-family: var(--font-libre);
		font-size: 24px;
		color: var(--headline-color);
		margin-bottom: 24px;
		font-weight: 600;
	}
}

.location-content {
	display: grid;
	grid-template-columns: 1fr 1fr;
	gap: 32px;

	.location-info {
		h3 {
			color: var(--headline-color);
			margin-bottom: 16px;
		}

		p {
			color: var(--body-color);
			margin-bottom: 8px;

			&:last-child {
				margin-bottom: 0;
			}
		}
	}

	.map-placeholder {
		background: var(--neutral-100);
		padding: 40px;
		border-radius: 8px;
		text-align: center;
		color: var(--body-color);
		display: flex;
		align-items: center;
		justify-content: center;
	}
}

// Mobile styles
@media (max-width: 768px) {
	.location-content {
		grid-template-columns: 1fr;
		gap: 24px;
	}
}
</style>