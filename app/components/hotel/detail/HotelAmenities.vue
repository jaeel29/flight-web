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
	margin: 24px auto;
	padding: 0 16px;

	@media (min-width: $br-tablet-sm) {
		margin: 32px auto;
		padding: 0 24px;
	}
	
	@media (min-width: $br-desktop) {
		margin: 48px auto;
		padding: 0;
	}

	h2 {
		font-family: var(--font-libre);
		font-size: 20px;
		color: var(--headline-color);
		margin-bottom: 16px;
		font-weight: 600;
		
		@media (min-width: $br-tablet-sm) {
			font-size: 22px;
			margin-bottom: 20px;
		}
		
		@media (min-width: $br-desktop) {
			font-size: 24px;
			margin-bottom: 24px;
		}
	}
}

.amenities-list {
	display: grid;
	grid-template-columns: 1fr;
	gap: 16px;
	
	@media (min-width: $br-tablet-sm) {
		grid-template-columns: repeat(2, 1fr);
		gap: 18px;
	}
	
	@media (min-width: $br-tablet) {
		grid-template-columns: repeat(3, 1fr);
		gap: 20px;
	}
	
	@media (min-width: $br-desktop-lg) {
		grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
	}

	.amenity-item {
		display: flex;
		align-items: flex-start;
		gap: 10px;
		font-size: 14px;
		font-weight: 500;
		padding: 8px 0;
		
		@media (min-width: $br-tablet-sm) {
			gap: 12px;
			font-size: 15px;
			padding: 10px 0;
		}
		
		@media (min-width: $br-desktop) {
			font-size: 16px;
			padding: 12px 0;
		}

		:deep(svg path),
		:deep(svg rect),
		:deep(svg circle) {
			stroke: var(--primary-500);
			fill: var(--primary-100);
		}

		span {
			font-size: 13px;
			font-weight: 400;
			color: var(--headline-color);
			flex: 1;
			line-height: 1.4;
			
			@media (min-width: $br-tablet-sm) {
				font-size: 14px;
				line-height: 1.5;
			}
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
	font-size: 13px;
	font-weight: 450;
	cursor: pointer;
	transition: color 0.3s ease;
	color: var(--primary-500);
	margin-top: 20px;
	
	@media (min-width: $br-tablet-sm) {
		font-size: 14px;
		margin-top: 28px;
	}
	
	@media (min-width: $br-desktop) {
		margin-top: 32px;
	}

	:deep(svg path) {
		stroke: var(--primary-500);
		stroke-width: 2.5px;
	}

	&:hover {
		text-decoration: underline;
	}
}


// Additional responsive adjustments
@media (max-width: $br-mobile) {
	.hotel-section {
		margin: 16px auto;
	}
	
	.amenities-list {
		.amenity-item {
			padding: 6px 0;
			
			:deep(svg) {
				width: 18px;
				height: 18px;
			}
		}
	}
	
	.show-all-amenities {
		margin-top: 16px;
	}
}
</style>
