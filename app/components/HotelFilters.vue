<template>
	<Modal v-model="isModalOpen">
		<div class="filters-modal">
			<!-- Header -->
			<div class="filters-header">
				<h2>{{ showSortOptions ? 'All filters' : 'Filters' }}</h2>
				<button @click="closeModal" class="close-btn">
					<Icon name="lucide:x" size="24" />
				</button>
			</div>

			<div class="filters-content">
				<!-- Sort by section (when showSortOptions is true) -->
				<div v-if="showSortOptions" class="filter-section">
					<h3>Sort by</h3>
					<div class="sort-options">
						<label
							v-for="option in sortOptions"
							:key="option.id"
							class="sort-option"
						>
							<input
								v-model="selectedSortOption"
								:value="option.id"
								type="radio"
								name="sort"
							/>
							<span class="radio-mark"></span>
							<span>{{ option.label }}</span>
						</label>
					</div>
				</div>

				<!-- Popular filters section (when showSortOptions is true) -->
				<div v-if="showSortOptions" class="filter-section">
					<h3>Popular filters</h3>
					<div class="popular-filters-grid">
						<button
							v-for="filter in popularFilters"
							:key="filter.id"
							:class="['popular-filter-chip', { active: selectedPopularFilters.includes(filter.id) }]"
							@click="togglePopularFilter(filter.id)"
						>
							<Icon :name="filter.icon" size="20" />
							<span>{{ filter.label }}</span>
						</button>
					</div>
				</div>

				<!-- Recommended for you (when showSortOptions is false) -->
				<div v-if="!showSortOptions" class="filter-section">
					<h3>Recommended for you</h3>
					<div class="amenity-grid">
						<button
							v-for="amenity in recommendedAmenities"
							:key="amenity.id"
							:class="['amenity-chip', { active: selectedAmenities.includes(amenity.id) }]"
							@click="toggleAmenity(amenity.id)"
						>
							<Icon :name="amenity.icon" size="24" />
							<span>{{ amenity.label }}</span>
						</button>
					</div>
				</div>

				<!-- Property Type (when showSortOptions is false) -->
				<div v-if="!showSortOptions" class="filter-section">
					<h3>Type of place</h3>
					<div class="property-type-buttons">
						<button
							v-for="type in propertyTypes"
							:key="type.id"
							:class="['property-type-btn', { active: selectedPropertyType === type.id }]"
							@click="selectPropertyType(type.id)"
						>
							{{ type.label }}
						</button>
					</div>
				</div>

								<!-- Price Range (when showSortOptions is false) -->
				<div v-if="!showSortOptions" class="filter-section">
					<h3>Price range</h3>
					<p class="price-subtitle">Trip price, includes all fees</p>

					<!-- Price Chart Visualization -->
					<div class="price-chart">
						<div class="price-bars">
							<div
								v-for="(bar, index) in priceDistribution"
								:key="index"
								:class="['price-bar', {
									selected: index >= selectedPriceRange.min && index <= selectedPriceRange.max
								}]"
								:style="{ height: `${bar.height}%` }"
								@click="selectPriceRange(index)"
							></div>
						</div>

						<!-- Range Slider Overlay -->
						<div class="range-slider-overlay">
							<div
								class="range-slider"
								ref="rangeSliderRef"
								@mousedown="startDrag"
								@touchstart="startDrag"
							>
								<div class="range-track"></div>
								<div
									class="range-fill"
									:style="rangeFillStyle"
								></div>
								<div
									class="range-thumb range-thumb-min"
									:style="{ left: minThumbPosition }"
									@mousedown="startDragThumb($event, 'min')"
									@touchstart="startDragThumb($event, 'min')"
								></div>
								<div
									class="range-thumb range-thumb-max"
									:style="{ left: maxThumbPosition }"
									@mousedown="startDragThumb($event, 'max')"
									@touchstart="startDragThumb($event, 'max')"
								></div>
							</div>
						</div>
					</div>

					<!-- Price Range Inputs -->
					<div class="price-inputs">
						<div class="price-input">
							<input
								v-model="priceRange.min"
								type="number"
								:min="minPrice"
								:max="priceRange.max"
								@input="updatePriceFromInput"
							/>
						</div>
						<div class="price-input">
							<input
								v-model="priceRange.max"
								type="number"
								:min="priceRange.min"
								:max="maxPrice"
								@input="updatePriceFromInput"
							/>
						</div>
					</div>
				</div>

				<!-- Rooms and Beds (when showSortOptions is false) -->
				<div v-if="!showSortOptions" class="filter-section">
					<h3>Rooms and beds</h3>

					<div class="room-bed-section">
						<div class="room-bed-item">
							<label>Bedrooms</label>
							<div class="counter-controls">
								<button
									@click="decrementBedrooms"
									:disabled="bedrooms <= 0"
									class="counter-btn"
								>
									<Icon name="lucide:minus" size="16" />
								</button>
								<span class="counter-value">{{ bedrooms || 'Any' }}</span>
								<button @click="incrementBedrooms" class="counter-btn">
									<Icon name="lucide:plus" size="16" />
								</button>
							</div>
						</div>

						<div class="room-bed-item">
							<label>Beds</label>
							<div class="counter-controls">
								<button
									@click="decrementBeds"
									:disabled="beds <= 0"
									class="counter-btn"
								>
									<Icon name="lucide:minus" size="16" />
								</button>
								<span class="counter-value">{{ beds || 'Any' }}</span>
								<button @click="incrementBeds" class="counter-btn">
									<Icon name="lucide:plus" size="16" />
								</button>
							</div>
						</div>

						<div class="room-bed-item">
							<label>Bathrooms</label>
							<div class="counter-controls">
								<button
									@click="decrementBathrooms"
									:disabled="bathrooms <= 0"
									class="counter-btn"
								>
									<Icon name="lucide:minus" size="16" />
								</button>
								<span class="counter-value">{{ bathrooms || 'Any' }}</span>
								<button @click="incrementBathrooms" class="counter-btn">
									<Icon name="lucide:plus" size="16" />
								</button>
							</div>
						</div>
					</div>
				</div>

				<!-- Hotel Rating (when showSortOptions is false) -->
				<div v-if="!showSortOptions" class="filter-section">
					<h3>Hotel rating</h3>
					<div class="rating-buttons">
						<button
							v-for="rating in hotelRatings"
							:key="rating"
							:class="['rating-btn', { active: selectedRatings.includes(rating) }]"
							@click="toggleRating(rating)"
						>
							<div class="stars">
								<Icon
									v-for="star in rating"
									:key="star"
									name="lucide:star"
									size="16"
									class="star"
								/>
							</div>
						</button>
					</div>
				</div>

				<!-- More Amenities (when showSortOptions is false) -->
				<div v-if="!showSortOptions" class="filter-section">
					<h3>More amenities</h3>
					<div class="amenities-list">
						<label
							v-for="amenity in moreAmenities"
							:key="amenity.id"
							class="amenity-checkbox"
						>
							<input
								v-model="selectedMoreAmenities"
								:value="amenity.id"
								type="checkbox"
							/>
							<span class="checkmark"></span>
							<span>{{ amenity.label }}</span>
						</label>
					</div>
				</div>
			</div>

			<!-- Footer Actions -->
			<div class="filters-footer">
				<button @click="clearAllFilters" class="clear-btn">
					{{ showSortOptions ? 'Clear' : 'Clear all' }}
				</button>
				<button @click="applyFilters" class="apply-btn">
					{{ showSortOptions ? 'Apply' : `Show ${resultsCount}+ places` }}
				</button>
			</div>
		</div>
	</Modal>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import Modal from '~/components/ui/modal.vue';

// Props
interface Props {
	modelValue: boolean;
	resultsCount?: number;
}

const props = withDefaults(defineProps<Props>(), {
	resultsCount: 95
});

// Emits
const emit = defineEmits<{
	(event: 'update:modelValue', value: boolean): void;
	(event: 'apply-filters', filters: any): void;
}>();

// Modal state
const isModalOpen = computed({
	get: () => props.modelValue,
	set: (value) => emit('update:modelValue', value)
});

// UI state
const showSortOptions = ref(false);

// Filter states
const selectedAmenities = ref<string[]>([]);
const selectedPropertyType = ref<string>('any');
const priceRange = ref({ min: 270, max: 6300 });
const selectedPriceRange = ref({ min: 0, max: 20 });
const bedrooms = ref(0);
const beds = ref(0);
const bathrooms = ref(0);
const selectedRatings = ref<number[]>([]);
const selectedMoreAmenities = ref<string[]>([]);

// Sort and popular filters state
const selectedSortOption = ref('best-match');
const selectedPopularFilters = ref<string[]>([]);

// Price slider constants and state
const minPrice = 270;
const maxPrice = 6300;
const rangeSliderRef = ref<HTMLElement | null>(null);
const isDragging = ref(false);
const dragType = ref<'min' | 'max' | null>(null);

// Data
const recommendedAmenities = [
	{ id: 'wifi', label: 'Wifi', icon: 'lucide:wifi' },
	{ id: 'parking', label: 'Free parking', icon: 'lucide:car' },
	{ id: 'washer', label: 'Washer', icon: 'lucide:washing-machine' },
	{ id: 'cancellation', label: 'Free cancellation', icon: 'lucide:calendar-x' }
];

const propertyTypes = [
	{ id: 'any', label: 'Any type' },
	{ id: 'room', label: 'Room' },
	{ id: 'home', label: 'Entire home' }
];

const hotelRatings = [3, 4, 5];

const moreAmenities = [
	{ id: 'pool', label: 'Swimming pool' },
	{ id: 'gym', label: 'Gym' },
	{ id: 'spa', label: 'Spa' },
	{ id: 'restaurant', label: 'Restaurant' },
	{ id: 'bar', label: 'Bar' },
	{ id: 'business', label: 'Business center' },
	{ id: 'concierge', label: 'Concierge' },
	{ id: 'roomservice', label: 'Room service' },
	{ id: 'petfriendly', label: 'Pet friendly' },
	{ id: 'accessible', label: 'Accessible' }
];

// Sort options
const sortOptions = [
	{ id: 'best-match', label: 'Best match' },
	{ id: 'lowest-price', label: 'Lowest price' },
	{ id: 'top-reviewed', label: 'Top reviewed' },
	{ id: 'distance', label: 'Distance' },
	{ id: 'star-low-high', label: 'Hotel star class - low to high' },
	{ id: 'star-high-low', label: 'Hotel star class - high to low' }
];

// Popular filters
const popularFilters = [
	{ id: 'free-cancellation', label: 'Free cancellation', icon: 'lucide:calendar-x' },
	{ id: '4-5-star', label: '4 to 5-star', icon: 'lucide:star' },
	{ id: 'breakfast', label: 'Breakfast included', icon: 'lucide:coffee' },
	{ id: 'pool', label: 'Swimming pool', icon: 'lucide:waves' }
];

// Price distribution for chart (mock data)
const priceDistribution = ref(
	Array.from({ length: 21 }, (_, i) => ({
		height: Math.random() * 80 + 20 // Random heights between 20-100%
	}))
);

// Methods
const toggleAmenity = (amenityId: string) => {
	const index = selectedAmenities.value.indexOf(amenityId);
	if (index > -1) {
		selectedAmenities.value.splice(index, 1);
	} else {
		selectedAmenities.value.push(amenityId);
	}
};

const selectPropertyType = (typeId: string) => {
	selectedPropertyType.value = typeId;
};

const toggleRating = (rating: number) => {
	const index = selectedRatings.value.indexOf(rating);
	if (index > -1) {
		selectedRatings.value.splice(index, 1);
	} else {
		selectedRatings.value.push(rating);
	}
};

const togglePopularFilter = (filterId: string) => {
	const index = selectedPopularFilters.value.indexOf(filterId);
	if (index > -1) {
		selectedPopularFilters.value.splice(index, 1);
	} else {
		selectedPopularFilters.value.push(filterId);
	}
};

const incrementBedrooms = () => bedrooms.value++;
const decrementBedrooms = () => { if (bedrooms.value > 0) bedrooms.value--; };
const incrementBeds = () => beds.value++;
const decrementBeds = () => { if (beds.value > 0) beds.value--; };
const incrementBathrooms = () => bathrooms.value++;
const decrementBathrooms = () => { if (bathrooms.value > 0) bathrooms.value--; };

const updatePriceRange = () => {
	// Update selected range based on price inputs
	const minIndex = Math.floor((priceRange.value.min - minPrice) / ((maxPrice - minPrice) / 20));
	const maxIndex = Math.floor((priceRange.value.max - minPrice) / ((maxPrice - minPrice) / 20));
	selectedPriceRange.value = {
		min: Math.max(0, minIndex),
		max: Math.min(20, maxIndex)
	};
};

const updatePriceFromInput = () => {
	updatePriceRange();
};

// Computed properties for slider
const minThumbPosition = computed(() => {
	const percentage = ((priceRange.value.min - minPrice) / (maxPrice - minPrice)) * 100;
	return `${Math.max(0, Math.min(100, percentage))}%`;
});

const maxThumbPosition = computed(() => {
	const percentage = ((priceRange.value.max - minPrice) / (maxPrice - minPrice)) * 100;
	return `${Math.max(0, Math.min(100, percentage))}%`;
});

const rangeFillStyle = computed(() => {
	const minPercentage = ((priceRange.value.min - minPrice) / (maxPrice - minPrice)) * 100;
	const maxPercentage = ((priceRange.value.max - minPrice) / (maxPrice - minPrice)) * 100;
	return {
		left: `${Math.max(0, Math.min(100, minPercentage))}%`,
		width: `${Math.max(0, Math.min(100, maxPercentage - minPercentage))}%`
	};
});

// Drag functionality
const selectPriceRange = (index: number) => {
	const stepSize = (maxPrice - minPrice) / 20;
	const clickedPrice = minPrice + (index * stepSize);

	// Set closest thumb to clicked position
	const distanceToMin = Math.abs(clickedPrice - priceRange.value.min);
	const distanceToMax = Math.abs(clickedPrice - priceRange.value.max);

	if (distanceToMin < distanceToMax) {
		priceRange.value.min = Math.round(clickedPrice);
	} else {
		priceRange.value.max = Math.round(clickedPrice);
	}

	updatePriceRange();
};

const startDrag = (event: MouseEvent | TouchEvent) => {
	// Handle clicking on the track to move nearest thumb
	event.preventDefault();
};

const startDragThumb = (event: MouseEvent | TouchEvent, type: 'min' | 'max') => {
	event.preventDefault();
	event.stopPropagation();

	isDragging.value = true;
	dragType.value = type;

	const handleMove = (moveEvent: MouseEvent | TouchEvent) => {
		if (!isDragging.value || !rangeSliderRef.value || !dragType.value) return;

		const rect = rangeSliderRef.value.getBoundingClientRect();
		const clientX = 'touches' in moveEvent ? moveEvent.touches[0]?.clientX || 0 : moveEvent.clientX;
		const percentage = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
		const newPrice = Math.round(minPrice + ((percentage / 100) * (maxPrice - minPrice)));

		if (dragType.value === 'min') {
			priceRange.value.min = Math.min(newPrice, priceRange.value.max - 50);
		} else {
			priceRange.value.max = Math.max(newPrice, priceRange.value.min + 50);
		}

		updatePriceRange();
	};

	const handleEnd = () => {
		isDragging.value = false;
		dragType.value = null;
		document.removeEventListener('mousemove', handleMove);
		document.removeEventListener('mouseup', handleEnd);
		document.removeEventListener('touchmove', handleMove);
		document.removeEventListener('touchend', handleEnd);
	};

	document.addEventListener('mousemove', handleMove);
	document.addEventListener('mouseup', handleEnd);
	document.addEventListener('touchmove', handleMove);
	document.addEventListener('touchend', handleEnd);
};

const clearAllFilters = () => {
	selectedAmenities.value = [];
	selectedPropertyType.value = 'any';
	priceRange.value = { min: 270, max: 6300 };
	selectedPriceRange.value = { min: 0, max: 20 };
	bedrooms.value = 0;
	beds.value = 0;
	bathrooms.value = 0;
	selectedRatings.value = [];
	selectedMoreAmenities.value = [];
	selectedSortOption.value = 'best-match';
	selectedPopularFilters.value = [];
};

const applyFilters = () => {
	const filters = {
		amenities: selectedAmenities.value,
		propertyType: selectedPropertyType.value,
		priceRange: priceRange.value,
		bedrooms: bedrooms.value,
		beds: beds.value,
		bathrooms: bathrooms.value,
		ratings: selectedRatings.value,
		moreAmenities: selectedMoreAmenities.value,
		sortOption: selectedSortOption.value,
		popularFilters: selectedPopularFilters.value
	};

	emit('apply-filters', filters);
	closeModal();
};

const closeModal = () => {
	isModalOpen.value = false;
};
</script>

<style scoped lang="scss">
.filters-modal {
	width: 100%;
	width: 700px;
	max-height: 90vh;
	display: flex;
	flex-direction: column;
	background: white;
	border-radius: 24px;
	position: relative;
}

.filters-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 24px 24px 20px;
	border-bottom: 1px solid #f0f0f0;
	background: white;
	border-radius: 24px 24px 0 0;
	position: sticky;
	top: 0;
	z-index: 10;

	h2 {
		font-size: 18px;
		font-weight: 600;
		color: #222222;
		margin: 0;
	}

	.close-btn {
		background: none;
		border: none;
		cursor: pointer;
		padding: 8px;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		color: #717171;
		transition: all 0.2s ease;

		&:hover {
			background: #f7f7f7;
			color: #222222;
		}
	}
}

.filters-content {
	flex: 1;
	overflow-y: auto;
	padding: 24px;
	padding-bottom: 120px; /* Space for fixed footer */

	/* Hide scrollbar */
	scrollbar-width: none;
	-ms-overflow-style: none;
	&::-webkit-scrollbar {
		display: none;
	}
}

.filter-section {
	margin-bottom: 40px;

	&:last-child {
		margin-bottom: 0;
	}

	h3 {
		font-size: 16px;
		font-weight: 600;
		color: #222222;
		margin: 0 0 20px 0;
	}

	.price-subtitle {
		color: #717171;
		font-size: 14px;
		margin: -12px 0 24px 0;
	}
}

/* Sort Options */
.sort-options {
	display: flex;
	flex-direction: column;
	gap: 16px;
}

.sort-option {
	display: flex;
	align-items: center;
	gap: 12px;
	cursor: pointer;
	font-size: 16px;
	color: #222222;
	padding: 4px 0;

	input[type="radio"] {
		display: none;
	}

	.radio-mark {
		width: 20px;
		height: 20px;
		border: 2px solid #ddd;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		transition: all 0.2s ease;
		flex-shrink: 0;
		position: relative;

		&::after {
			content: '';
			width: 8px;
			height: 8px;
			border-radius: 50%;
			background: #6b46c1;
			opacity: 0;
			transition: opacity 0.2s ease;
		}
	}

	input:checked + .radio-mark {
		border-color: #6b46c1;

		&::after {
			opacity: 1;
		}
	}

	&:hover .radio-mark {
		border-color: #6b46c1;
	}
}

/* Popular Filters Grid */
.popular-filters-grid {
	display: grid;
	grid-template-columns: repeat(2, 1fr);
	gap: 12px;

	@media (max-width: 480px) {
		grid-template-columns: 1fr;
	}
}

.popular-filter-chip {
	display: flex;
	align-items: center;
	gap: 8px;
	padding: 12px 16px;
	border: 1px solid #dddddd;
	border-radius: 12px;
	background: white;
	cursor: pointer;
	transition: all 0.2s ease;
	font-size: 14px;
	color: #222222;
	font-weight: 500;

	&:hover {
		border-color: #222222;
	}

	&.active {
		border-color: #222222;
		background: #222222;
		color: white;
	}
}

/* Amenity Grid */
.amenity-grid {
	display: grid;
	grid-template-columns: repeat(2, 1fr);
	gap: 12px;

	@media (max-width: 480px) {
		grid-template-columns: 1fr;
	}
}

.amenity-chip {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 12px;
	padding: 20px 16px;
	border: 1px solid #dddddd;
	border-radius: 12px;
	background: white;
	cursor: pointer;
	transition: all 0.2s ease;
	font-size: 14px;
	color: #717171;
	font-weight: 400;

	&:hover {
		border-color: #222222;
	}

	&.active {
		border-color: #222222;
		background: #f7f7f7;
		color: #222222;
	}

	span {
		text-align: center;
		line-height: 1.2;
	}

	svg {
		color: #717171;
	}

	&.active svg {
		color: #222222;
	}
}

/* Property Type Buttons */
.property-type-buttons {
	display: flex;
	gap: 12px;

	@media (max-width: 480px) {
		flex-direction: column;
	}
}

.property-type-btn {
	flex: 1;
	padding: 8px 20px;
	border: 1px solid #dddddd;
	border-radius: 32px;
	background: white;
	cursor: pointer;
	transition: all 0.2s ease;
	font-size: 14px;
	font-weight: 500;
	color: #222222;
	min-height: 44px;
	display: flex;
	align-items: center;
	justify-content: center;

	&:hover {
		border-color: #222222;
	}

	&.active {
		border-color: #222222;
		background: #222222;
		color: white;
	}
}

/* Price Chart */
.price-chart {
	margin: 24px 0;
	position: relative;
}

.price-bars {
	display: flex;
	align-items: end;
	gap: 3px;
	height: 80px;
	padding: 0 0;
	cursor: pointer;
}

.price-bar {
	flex: 1;
	background: #d5dbdb;
	border-radius: 2px 2px 0 0;
	transition: all 0.2s ease;
	min-height: 12px;

	&.selected {
		background: #008489;
	}

	&:hover {
		background: #a5b4b4;
	}

	&.selected:hover {
		background: #006b6f;
	}
}

/* Range Slider Overlay */
.range-slider-overlay {
	position: absolute;
	bottom: -20px;
	left: 0;
	right: 0;
	height: 40px;
	display: flex;
	align-items: center;
}

.range-slider {
	position: relative;
	width: 100%;
	height: 6px;
	cursor: pointer;
}

.range-track {
	position: absolute;
	width: 100%;
	height: 6px;
	background: #e0e0e0;
	border-radius: 3px;
}

.range-fill {
	position: absolute;
	height: 6px;
	background: #008489;
	border-radius: 3px;
}

.range-thumb {
	position: absolute;
	width: 20px;
	height: 20px;
	background: white;
	border: 2px solid #008489;
	border-radius: 50%;
	cursor: grab;
	transform: translateX(-50%) translateY(-50%);
	top: 50%;
	box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);

	&:hover {
		transform: translateX(-50%) translateY(-50%) scale(1.1);
		box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
		transition: transform 0.2s ease, box-shadow 0.2s ease;
	}

	&:active {
		cursor: grabbing;
		transform: translateX(-50%) translateY(-50%) scale(1.2);
	}
}

/* Price Inputs */
.price-inputs {
	display: flex;
	gap: 16px;
	margin-top: 32px;
}

.price-input {
	flex: 1;

	input {
		width: 100%;
		padding: 16px 20px;
		border: 1px solid #dddddd;
		border-radius: 12px;
		font-size: 16px;
		color: #222222;
		background: white;
		text-align: center;
		font-weight: 500;

		&:focus {
			outline: none;
			border-color: #008489;
			box-shadow: 0 0 0 3px rgba(0, 132, 137, 0.1);
		}

		&::placeholder {
			color: #717171;
		}
	}
}

/* Room and Bed Section */
.room-bed-section {
	display: flex;
	flex-direction: column;
	gap: 24px;
}

.room-bed-item {
	display: flex;
	justify-content: space-between;
	align-items: center;

	label {
		font-size: 16px;
		color: #222222;
		font-weight: 400;
	}
}

.counter-controls {
	display: flex;
	align-items: center;
	gap: 16px;
}

.counter-btn {
	width: 32px;
	height: 32px;
	border: 1px solid #dddddd;
	border-radius: 50%;
	background: white;
	cursor: pointer;
	display: flex;
	align-items: center;
	justify-content: center;
	transition: all 0.2s ease;
	color: #717171;

	&:hover:not(:disabled) {
		border-color: #222222;
		color: #222222;
	}

	&:disabled {
		opacity: 0.3;
		cursor: not-allowed;
	}
}

.counter-value {
	min-width: 48px;
	text-align: center;
	font-size: 16px;
	font-weight: 400;
	color: #222222;
}

/* Rating Buttons */
.rating-buttons {
	display: flex;
	gap: 12px;
}

.rating-btn {
	padding: 16px 20px;
	border: 1px solid #dddddd;
	border-radius: 12px;
	background: white;
	cursor: pointer;
	transition: all 0.2s ease;

	&:hover {
		border-color: #222222;
	}

	&.active {
		border-color: #222222;
		background: #f7f7f7;
	}

	.stars {
		display: flex;
		gap: 2px;
	}

	.star {
		color: #ffc107;
		fill: currentColor;
	}
}

/* Amenities List */
.amenities-list {
	display: flex;
	flex-direction: column;
	gap: 20px;
}

.amenity-checkbox {
	display: flex;
	align-items: center;
	gap: 12px;
	cursor: pointer;
	font-size: 16px;
	color: #222222;

	input[type="checkbox"] {
		display: none;
	}

	.checkmark {
		width: 20px;
		height: 20px;
		border: 1px solid #dddddd;
		border-radius: 4px;
		display: flex;
		align-items: center;
		justify-content: center;
		transition: all 0.2s ease;
		flex-shrink: 0;

		&::after {
			content: '';
			width: 6px;
			height: 10px;
			border: solid white;
			border-width: 0 2px 2px 0;
			transform: rotate(45deg);
			opacity: 0;
			transition: opacity 0.2s ease;
		}
	}

	input:checked + .checkmark {
		background: #222222;
		border-color: #222222;

		&::after {
			opacity: 1;
		}
	}

	&:hover .checkmark {
		border-color: #222222;
	}
}

/* Footer */
.filters-footer {
	display: flex;
	gap: 12px;
	padding: 20px 24px 24px;
	border-top: 1px solid #f0f0f0;
	background: white;
	border-radius: 0 0 24px 24px;
	position: sticky;
	bottom: 0;
	z-index: 10;

	@media (max-width: 480px) {
		flex-direction: column;
	}
}

.clear-btn {
	flex: 1;
	padding: 16px 24px;
	border: 1px solid #222222;
	border-radius: 12px;
	background: white;
	color: #222222;
	font-size: 16px;
	font-weight: 600;
	cursor: pointer;
	transition: all 0.2s ease;

	&:hover {
		background: #f7f7f7;
	}
}

.apply-btn {
	flex: 2;
	padding: 16px 24px;
	border: none;
	border-radius: 12px;
	background: #222222;
	color: white;
	font-size: 16px;
	font-weight: 600;
	cursor: pointer;
	transition: all 0.2s ease;

	&:hover {
		background: #333333;
	}
}
</style>