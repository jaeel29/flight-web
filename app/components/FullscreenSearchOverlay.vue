<template>
	<div v-if="show" class="fullscreen-overlay">
		<div class="overlay-container">
			<!-- Header -->
			<div class="header">
				<button class="close-button" @click="$emit('close')">
					<Icon name="lucide:x" size="16" mode="svg" />
				</button>
			</div>

			<!-- Content -->
			<div class="content">
				<!-- Where Row -->
				<div class="row" :class="{ expanded: expandedSection === 'destination' }" @click="expandSection('destination')">
					<div class="row-header">
						<span class="row-title">Destination</span>
						<span v-if="expandedSection !== 'destination'" class="row-value">{{ destinationValue || 'Add destination' }}</span>
					</div>
					<div v-if="expandedSection === 'destination'" class="row-content">
						<!-- Search Input -->
						<div class="search-input-container">
							<Icon name="lucide:search" size="20" mode="svg" class="search-icon" />
							<input 
								v-model="searchQuery"
								type="text" 
								placeholder="Search destinations"
								class="search-input"
								@input="handleSearchInput"
								autocomplete="off"
							/>
						</div>
						
						<!-- Destination Dropdown -->
            <DestinationDropdown 
							:search-query="placesSearchQuery" 
							:places="places" 
							:is-loading="placesLoading" 
							:selected-index="selectedPlaceIndex" 
							:show-near-me="!searchQuery?.trim()" 
							:input-value="searchQuery" 
							@select-place="onSelectPlace" 
							@select-near-me="onSelectNearMe" 
						/>
					</div>
				</div>

				<!-- When Row -->
				<div class="row" :class="{ expanded: expandedSection === 'dates' }" @click="expandSection('dates')">
					<div class="row-header">
						<span class="row-title">Dates</span>
						<span v-if="expandedSection !== 'dates'" class="row-value">{{ datesValue }}</span>
					</div>
					<div v-if="expandedSection === 'dates'" class="row-content">
						<DatePicker
							:is-visible="true"
							:model-value="dateRange"
							layout="vertical"
							@submit="handleDateSelection"
							@date-select="handleIndividualDateSelect"
						/>
					</div>
				</div>

				<!-- Who Row -->
				<div class="row" :class="{ expanded: expandedSection === 'guests' }" @click="expandSection('guests')">
					<div class="row-header">
						<span class="row-title">Guests</span>
						<span v-if="expandedSection !== 'guests'" class="row-value">{{ guestsValue }}</span>
					</div>
					<div v-if="expandedSection === 'guests'" class="row-content">
						<GuestsDropdown :passengers="passengers" @update:passengers="updatePassengers" />
					</div>
				</div>
			</div>

			<!-- Footer -->
			<div class="footer">
				<!-- <button class="clear-button" @click="clearAll">Clear all</button> -->
				<Button @click="search" variant="primary"> Search </Button>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { ref, computed, watch, nextTick, onUnmounted } from 'vue';
import Button from '~/components/ui/button.vue';
import DestinationDropdown from './search/DestinationDropdown.vue';
import { usePlaces } from '~/composables/liteapi/data/places/usePlaces';
import DatePicker from '~/components/ui/datepicker.vue';
import GuestsDropdown from '~/components/search/GuestsDropdown.vue';

// ===================================
// TYPE DEFINITIONS
// ===================================

interface Place {
	readonly placeId: string;
	readonly displayName: string;
	readonly formattedAddress: string;
	readonly types?: readonly string[];
}

interface PlacesData {
	readonly data: readonly Place[];
}

interface PassengersType {
	adults: number;
	children: { age: number }[];
}

interface Props {
	show: boolean;
	initialSection?: 'destination' | 'dates' | 'guests';
	// Initial form data
	initialDestination?: string;
	initialPlaceId?: string;
	initialDateRange?: string;
	initialPassengers?: PassengersType;
}

// ===================================
// PROPS & EMITS
// ===================================

const props = defineProps<Props>();

const emit = defineEmits<{
	close: [];
	search: [searchData: { cityName: string; placeId?: string; dateRange?: string; passengers?: PassengersType }];
	// Emit when data changes to persist to main form
	updateDestination: [data: { cityName: string; placeId?: string }];
	updateDateRange: [dateRange: string];
	updatePassengers: [passengers: PassengersType];
}>();

// ===================================
// REACTIVE STATE
// ===================================

// UI State
const expandedSection = ref<'destination' | 'dates' | 'guests'>('destination');

// Search State
const searchQuery = ref(''); // User input display value
const placesSearchQuery = ref(''); // API search query (debounced)
const selectedPlace = ref<Place | null>(null);
const selectedPlaceIndex = ref(-1);

// Date range for date picker
const dateRange = ref('');

// Search timeout for debouncing
let searchTimeout: NodeJS.Timeout | null = null;

// Guest counts (for future implementation)
const guestCounts = ref({
	adults: 0,
	children: 0,
});

const passengers = ref<PassengersType>({
	adults: 1,
	children: [],
});

// Initialize state with props when overlay opens
const initializeFromProps = () => {
	if (props.initialDestination) {
		searchQuery.value = props.initialDestination;
	}
	if (props.initialDateRange) {
		dateRange.value = props.initialDateRange;
	}
	if (props.initialPassengers) {
		passengers.value = { ...props.initialPassengers };
	}
};

const updatePassengers = (updatedPassengers: PassengersType) => {
	passengers.value = updatedPassengers;
	console.log('🔍 updatePassengers called with:', updatedPassengers);
	
	// Emit passenger change to persist to main form
	emit('updatePassengers', updatedPassengers);
};

// ===================================
// COMPOSABLES
// ===================================

// Use places composable for search functionality
const { places, isLoading: placesLoading } = usePlaces(placesSearchQuery, undefined, 'fullscreen-overlay');

// ===================================
// COMPUTED PROPERTIES
// ===================================

// Display values for the UI
const destinationValue = computed(() => selectedPlace.value?.displayName || searchQuery.value || '');
const datesValue = computed(() => dateRange.value || 'Add dates');
const guestsValue = computed(() => {
	const { adults, children } = passengers.value;
	const totalGuests = adults + children.length;

	if (totalGuests === 0) {
		return 'Add guests';
	} else if (totalGuests === 1) {
		return '1 guest';
	} else if (children.length === 0) {
		return `${adults} adults`;
	} else if (adults === 1 && children.length === 1) {
		return '1 adult, 1 child';
	} else if (adults === 1) {
		return `1 adult, ${children.length} children`;
	} else if (children.length === 1) {
		return `${adults} adults, 1 child`;
	} else {
		return `${adults} adults, ${children.length} children`;
	}
});

// ===================================
// EVENT HANDLERS
// ===================================

/**
 * Handle search input changes with debouncing
 * Similar to index.vue implementation for consistency
 */
const handleSearchInput = (event: Event) => {
	const target = event.target as HTMLInputElement;
	const value = target.value;
	searchQuery.value = value;
	
	console.log('🔍 handleSearchInput called with:', value);
	
	// Clear existing timeout to prevent multiple API calls
	if (searchTimeout) {
		clearTimeout(searchTimeout);
	}
	
	// Reset selected place when user starts typing
	selectedPlace.value = null;
	selectedPlaceIndex.value = -1;
	
	// Debounce the search query to avoid too many API calls
	if (value.trim().length > 0) {
		searchTimeout = setTimeout(() => {
			console.log('🔍 Setting placesSearchQuery to:', value);
			placesSearchQuery.value = value;
		}, 200); // 200ms debounce - same as index.vue
	} else {
		console.log('🔍 Clearing placesSearchQuery');
		placesSearchQuery.value = '';
	}
};

/**
 * Handle place selection from dropdown
 */
const onSelectPlace = (place: Place) => {
	console.log('🎯 onSelectPlace called with:', place);
	
	// Immediately update the input value to prevent flashing
	searchQuery.value = place.displayName;
	selectedPlace.value = place;
	
	// Emit destination change to persist to main form
	emit('updateDestination', {
		cityName: place.displayName,
		placeId: place.placeId
	});
	
	// Clear search query and close dropdown without delay
	placesSearchQuery.value = '';
	
	// Automatically switch to dates section
	console.log('🎯 Setting expandedSection to dates');
  setTimeout(() => {
    expandedSection.value = 'dates';
  }, 10);
};

/**
 * Handle "Near me" selection
 */
const onSelectNearMe = () => {
	console.log('🎯 onSelectNearMe called');
	
	// Immediately update the input value
	searchQuery.value = 'Near me';
	selectedPlace.value = null;
	
	// Emit destination change to persist to main form
	emit('updateDestination', {
		cityName: 'Near me',
		placeId: undefined
	});
	
	// Clear search query and close dropdown without delay
	placesSearchQuery.value = '';
	selectedPlaceIndex.value = -1;
	
	// Automatically switch to dates section
	console.log('🎯 Setting expandedSection to dates');
	expandedSection.value = 'dates';
};

/**
 * Handle search button click
 */
const search = () => {
	const searchData = {
		cityName: selectedPlace.value?.displayName || searchQuery.value || '',
		placeId: selectedPlace.value?.placeId,
		dateRange: dateRange.value,
		passengers: passengers.value
	};
	emit('search', searchData);
	emit('close');
};

/**
 * Simple scroll to selected dates when dates row opens
 */
const scrollToSelectedDate = () => {
	// Only scroll if there are already selected dates
	if (!dateRange.value) return;
	
	setTimeout(() => {
		// Find any selected date element in the calendar
		const selectedElement = document.querySelector('.row.expanded .day.selected');
		if (selectedElement) {
			selectedElement.scrollIntoView({
				behavior: 'smooth',
				block: 'center'
			});
		}
	}, 200);
};

/**
 * Expand/collapse sections
 */
const expandSection = (section: 'destination' | 'dates' | 'guests') => {
	expandedSection.value = section;
	
	// Auto-scroll to selected date when dates section is opened (only if dates are already selected)
	if (section === 'dates') {
		scrollToSelectedDate();
	}
};

/**
 * Handle date selection from datepicker
 */
const handleDateSelection = (selectedDates: { start: string | null; end: string | null }) => {
	console.log('📅 FullscreenSearch: Date selection received:', selectedDates);
	
	if (selectedDates.start && selectedDates.end) {
		const newDateRange = `${selectedDates.start} → ${selectedDates.end}`;
		dateRange.value = newDateRange;
		
		// Emit date change to persist to main form
		emit('updateDateRange', newDateRange);
		
		// Automatically switch to guests section after selecting dates
		setTimeout(() => {
			expandedSection.value = 'guests';
		}, 300);
	}
};

/**
 * Handle individual date selection for immediate feedback
 */
const handleIndividualDateSelect = (selection: { type: 'checkin' | 'checkout'; date: string; isComplete: boolean }) => {
	console.log('📅 FullscreenSearch: Individual date selection:', selection);
	
	// Update dateRange for consistency
	if (selection.isComplete) {
		// This would be handled when both dates are selected
		// For now, just log the selection
	}
};

/**
 * Clear all form data
 */
const clearAll = () => {
	expandedSection.value = 'destination';
	searchQuery.value = '';
	placesSearchQuery.value = '';
	selectedPlace.value = null;
	selectedPlaceIndex.value = -1;
	dateRange.value = '';
	passengers.value = {
		adults: 1,
		children: [],
	};
	
	// Clear any pending search timeout
	if (searchTimeout) {
		clearTimeout(searchTimeout);
	}
};

// ===================================
// WATCHERS & REACTIVE EFFECTS
// ===================================

/**
 * Debug logging for places search
 */
watch([placesSearchQuery, places, placesLoading], ([query, placesData, loading]) => {
	console.log('🔍 FullscreenSearch Debug:', {
		placesSearchQuery: query,
		searchQuery: searchQuery.value,
		places: placesData,
		isLoading: loading,
		hasData: !!placesData?.data?.length,
		queryType: typeof query,
		queryValue: query,
		instanceId: 'fullscreen-overlay'
	});
}, { immediate: true });

/**
 * Reset to destination section and trigger search when overlay opens
 */
watch(() => props.show, (newShow) => {
	console.log('🔄 FullscreenSearch Overlay show state changed:', newShow);
	
	if (newShow) {
		// Prevent body scrolling
		document.body.style.overflow = 'hidden';
		
		// Initialize with props data when overlay opens
		initializeFromProps();
		
		// Set initial section based on prop
		expandedSection.value = props.initialSection || 'destination';
		
		// Auto-scroll to selected dates if opening with dates section and dates are already selected
		if ((props.initialSection === 'dates') && dateRange.value) {
			// Use nextTick to ensure DOM is updated before scrolling
			nextTick(() => {
				scrollToSelectedDate();
			});
		}
		
		// Clear any pending search timeout
		if (searchTimeout) {
			clearTimeout(searchTimeout);
		}
		
		// Trigger search if there's existing text in the input
		if (searchQuery.value?.trim()) {
			console.log('🔍 FullscreenSearch: Triggering search with existing text:', searchQuery.value);
			placesSearchQuery.value = searchQuery.value;
			selectedPlaceIndex.value = -1;
		} else {
			console.log('🔍 FullscreenSearch: No existing text to search');
		}
	} else {
		// Restore body scrolling
		document.body.style.overflow = '';
		
		console.log('🔍 FullscreenSearch: Overlay closed, clearing search');
		// Clear search when overlay closes
		placesSearchQuery.value = '';
		selectedPlaceIndex.value = -1;
	}
});

/**
 * Debug watcher for expandedSection changes
 */
watch(expandedSection, (newSection) => {
	console.log('🎯 expandedSection changed to:', newSection);
});

/**
 * Cleanup on unmount - restore body scrolling if component is destroyed while overlay is open
 */
onUnmounted(() => {
	if (props.show) {
		document.body.style.overflow = '';
	}
});
</script>

<style scoped lang="scss">
.fullscreen-overlay {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background: rgba(0, 0, 0, 0.5);
	backdrop-filter: blur(8px);
	z-index: 9999;
	display: flex;
	align-items: center;
	justify-content: center;
	background: var(--neutral-100);

	@media (max-width: $br-tablet) {
		padding: 0;
		align-items: flex-start;
	}
}

.overlay-container {
	border-radius: 24px;
	width: 100%;
	// max-width: 600px;
	height: 100vh;
	display: flex;
	flex-direction: column;
	overflow: hidden;

	@media (max-width: $br-tablet) {
		border-radius: 0;
		max-width: none;
		height: 100dvh;
	}
}

// Header
.header {
	display: flex;
	justify-content: flex-end;
	align-items: center;
	padding: 20px 24px;
	flex-shrink: 0;
	height: 60px;
	transform: translateY(-100%);
	opacity: 0;
	animation: slideInFromTop 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
	animation-delay: 0.1s;

	.close-button {
		width: 32px;
		height: 32px;
		border-radius: 50%;
		border: none;
		background: var(--white);
    border: 1px solid var(--neutral-200);
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		transition: background-color 0.2s ease;

		&:hover {
			background: var(--neutral-200);
		}

		:deep(svg) {
			color: var(--neutral-600);
		}
	}
}

// Content
.content {
	flex: 1;
	display: flex;
	flex-direction: column;
	gap: 12px;
	min-height: 0;
	// padding: 20px;
	margin: 12px;
	// border-radius: 24px;
	overflow: hidden;
	transform: translateY(-50px);
	opacity: 0;
	animation: slideInFromTop 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
	animation-delay: 0.2s;
}

.row {
	border: 1px solid var(--neutral-200);
	border-radius: 16px;
	display: flex;
	align-items: center;
	cursor: pointer;
	transition: all 0.3s ease;
	overflow: hidden;
  background: var(--white);
	transform: translateY(20px);
	opacity: 0;
	animation: slideInFromTop 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
	outline: none;
	user-select: none;
	-webkit-tap-highlight-color: transparent;

	&:nth-child(1) { animation-delay: 0.25s; }
	&:nth-child(2) { animation-delay: 0.3s; }
	&:nth-child(3) { animation-delay: 0.35s; }

	&:focus {
		outline: none;
	}

	&:active {
		outline: none;
	}

	&:not(.expanded) {
		flex-shrink: 0;
	}

	

	.row-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		transition: background-color 0.2s ease;
		height: 60px;
		width: 100%;
		padding: 20px;

		&:hover {
			background: var(--neutral-50);
		}

		.row-title {
			font-size: 14px;
			font-weight: 450;
			color: var(--neutral-700);
		}

		.row-value {
			font-size: 14px;
			color: var(--neutral-900);
      font-weight: 500;
		}
	}

  &.expanded {
		height: auto;
		flex: 1;
		display: flex;
		flex-direction: column;
    border-radius: 24px;

    .row-title {
			font-size: 22px;
      color: var(--neutral-900);
      font-weight: 550;
		}
	}

	.row-content {
		flex: 1;
		display: flex;
		flex-direction: column;
		min-height: 0;
		overflow-y: auto;
		width: 100%;
		padding: 20px;
	}

	// Search input container
	.search-input-container {
		position: relative;
		margin-bottom: 20px;
		
		.search-icon {
			position: absolute;
			left: 16px;
			top: 50%;
			transform: translateY(-50%);
			color: var(--neutral-500);
			pointer-events: none;
			z-index: 1;
		}
		
		.search-input {
			width: 100%;
			height: 52px;
			padding: 0 16px 0 48px;
			border: 1px solid var(--neutral-200);
			border-radius: 16px;
			background: var(--white);
			font-size: 16px;
			font-weight: 400;
			color: var(--neutral-900);
			outline: none;
			transition: all 0.2s ease;
			
			&::placeholder {
				color: var(--neutral-500);
				font-size: 16px;
			}
			
			&:focus {
				border-color: var(--primary-500);
				box-shadow: 0px 0px 0px 3px rgba(22, 146, 204, 0.1);
			}
		}
	}
}



// Footer
.footer {
	display: flex;
	align-items: center;
  justify-content: flex-end;
	gap: 16px;
	padding: 24px;
	flex-shrink: 0;
	height: 80px;
	transform: translateY(100%);
	opacity: 0;
	animation: slideInFromBottom 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
	animation-delay: 0.3s;
}

// Keyframe animations
@keyframes slideInFromTop {
	from {
		transform: translateY(-100%);
		opacity: 0;
	}
	to {
		transform: translateY(0);
		opacity: 1;
	}
}

@keyframes slideInFromBottom {
	from {
		transform: translateY(100%);
		opacity: 0;
	}
	to {
		transform: translateY(0);
		opacity: 1;
	}
}
</style>
