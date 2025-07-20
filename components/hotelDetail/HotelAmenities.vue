<template>
	<div class="hotel-section" id="amenities">
		<h2>Amenities</h2>
		<div class="amenities-list">
			<div v-for="amenity in amenities.slice(0, 10)" :key="amenity" class="amenity-item">
				<Icon :name="getAmenityIcon(amenity)" size="22" mode="svg" />
				<span>{{ amenity }}</span>
			</div>
		</div>

		<button class="show-all-amenities" v-if="amenities.length > 10">
			<span>Show all {{ amenities.length }} amenities</span>
			<Icon name="lucide:chevron-right" size="14" mode="svg" />
		</button>
	</div>
</template>

<script lang="ts" setup>
// Props
interface Props {
	amenities: string[];
}

const props = defineProps<Props>();

// Method to get appropriate icon for each amenity
const getAmenityIcon = (amenity: string): string => {
	const amenityName = amenity.toLowerCase();

	// Map amenity names to Lucide icons
	const iconMap: { [key: string]: string } = {
		parking: 'lucide:car',
		restaurant: 'lucide:utensils',
		'non-smoking': 'lucide:cigarette-off',
		'air conditioning': 'lucide:air-vent',
		'air conditioned': 'lucide:air-vent',
		'disabled access': 'lucide:wheelchair',
		housekeeping: 'lucide:bed',
		wifi: 'lucide:wifi',
		pool: 'lucide:waves',
		gym: 'lucide:dumbbell',
		fitness: 'lucide:dumbbell',
		spa: 'lucide:sparkles',
		bar: 'lucide:wine',
		breakfast: 'lucide:coffee',
		laundry: 'lucide:shirt',
		'room service': 'lucide:room-service',
		concierge: 'lucide:bell',
		elevator: 'lucide:arrow-up-down',
		safe: 'lucide:shield-check',
		tv: 'lucide:tv',
		balcony: 'lucide:building',
		kitchen: 'lucide:chef-hat',
		'business center': 'lucide:briefcase',
		'meeting room': 'lucide:users',
		'pet friendly': 'lucide:dog',
		'luggage storage': 'lucide:luggage',
		garden: 'lucide:trees',
		beach: 'lucide:waves',
		shopping: 'lucide:shopping-bag',
		transport: 'lucide:bus',
		shuttle: 'lucide:bus',
		reception: 'lucide:phone',
		security: 'lucide:shield',
	};

	// Find matching icon or use default
	for (const [key, icon] of Object.entries(iconMap)) {
		if (amenityName.includes(key)) {
			return icon;
		}
	}

	// Default icon for unknown amenities
	return 'lucide:check-circle';
};
</script>

<style scoped lang="scss">
.hotel-section {
	max-width: 1000px;
	margin: 48px auto;

	h2 {
		font-family: var(--font-libre);
		font-size: 24px;
		color: var(--headline-color);
		margin-bottom: 24px;
		font-weight: 600;
	}
}

.amenities-list {
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
	gap: 20px;

	.amenity-item {
		display: flex;
		align-items: flex-start;
		gap: 12px;
		font-size: 16px;
		font-weight: 500;

		:deep(svg path),
		:deep(svg rect),
		:deep(svg circle) {
			stroke: var(--primary-500);
			fill: var(--primary-100);
		}

		span {
			font-size: 14px;
			font-weight: 400;
			color: var(--headline-color);
			flex: 1;
			line-height: 22px;
		}
	}

}

	.show-all-amenities {
		display: flex;
		align-items: center;
		gap: 6px;
		background: none;
		border: none;
		padding: 0;
		font-size: 14px;
		font-weight: 450;
		cursor: pointer;
		transition: color 0.3s ease;
		color: var(--primary-500);
		margin-top: 32px;

		:deep(svg path) {
			stroke: var(--primary-500);
			stroke-width: 2.5px;
		}

		&:hover {
			text-decoration: underline;
		}
	}


// Mobile styles
@media (max-width: 768px) {
	.amenities-list {
		grid-template-columns: 1fr;
		gap: 16px;
	}
}

// Tablet styles
@media (min-width: 769px) and (max-width: 1024px) {
	.amenities-list {
		grid-template-columns: repeat(2, 1fr);
		gap: 18px 30px;
	}
}
</style>
