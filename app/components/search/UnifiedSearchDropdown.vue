<template>
	<div v-if="show" class="search-dropdown-container" :class="dropdownClass" :style="dynamicStyles">
		<!-- Destination State -->
		<div v-if="activeState === 'destination'" class="content-wrapper destination-wrapper" :class="{ active: activeState === 'destination' }">
			<DestinationDropdown
				:search-query="searchQuery"
				:places="places"
				:is-loading="isLoading"
				:selected-index="selectedIndex"
				:show-near-me="showNearMe"
				:input-value="inputValue"
				@select-place="$emit('select-place', $event)"
				@select-near-me="$emit('select-near-me')"
			/>
		</div>

		<!-- Dates State -->
		<div v-if="activeState === 'dates'" class="content-wrapper dates-wrapper" :class="{ active: activeState === 'dates' }">
			<div class="dates-placeholder">
				<div class="dates-icon">
					<Icon name="icons:calendar" size="24" mode="svg" />
				</div>
				<div class="dates-text">
					<h3>Select dates</h3>
					<p>Choose your check-in and check-out dates</p>
				</div>
			</div>
		</div>

		<!-- Guests State -->
		<div v-if="activeState === 'guests'" class="content-wrapper guests-wrapper" :class="{ active: activeState === 'guests' }">
			<GuestsDropdown
				:passengers="passengers"
				@update:passengers="$emit('update:passengers', $event)"
			/>
		</div>
	</div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import DestinationDropdown from './DestinationDropdown.vue';
import GuestsDropdown from './GuestsDropdown.vue';
import type { PassengersType } from '~/types/search';

interface Place {
	readonly placeId: string;
	readonly displayName: string;
	readonly formattedAddress: string;
	readonly types?: readonly string[];
}

interface PlacesData {
	readonly data: readonly Place[];
}

type SearchState = 'destination' | 'dates' | 'guests';

interface Props {
	show: boolean;
	activeState: SearchState;
	searchQuery: string;
	places: PlacesData | null;
	isLoading: boolean;
	selectedIndex: number;
	showNearMe: boolean;
	inputValue?: string;
	passengers: PassengersType;
}

const props = defineProps<Props>();

defineEmits<{
	'select-place': [place: Place];
	'select-near-me': [];
	'update:passengers': [passengers: PassengersType];
}>();

// Computed class based on active state
const dropdownClass = computed(() => ({
	'state-destination': props.activeState === 'destination',
	'state-dates': props.activeState === 'dates',
	'state-guests': props.activeState === 'guests',
}));

// Dynamic styles based on content and state
const dynamicStyles = computed(() => {
	const baseStyles: Record<string, string> = {};

	// Set width based on active state
	switch (props.activeState) {
		case 'destination':
		case 'guests':
			baseStyles.minWidth = '400px';
			baseStyles.width = 'auto';
			break;
		case 'dates':
			baseStyles.minWidth = '600px';
			baseStyles.width = '100%';
			break;
	}

	return baseStyles;
});
</script>

<style scoped lang="scss">
.search-dropdown-container {
	width: 100%;
	background: var(--white);
	border: 1px solid var(--neutral-300);
	border-radius: 24px;

	box-shadow:
    0 4px 8px rgba(41, 41, 41, 0.06),
    0 2px 4px rgba(41, 41, 41, 0.04),
    0 1px 2px rgba(41, 41, 41, 0.04),
    inset 0 -0.5px 0.5px rgba(41, 41, 41, 0.08);

	overflow-y: auto;
	position: relative;
	transition: all 0.3s ease;
	overflow: hidden;
	overflow-y: auto;

	/* Scrollbar Styling */
	&::-webkit-scrollbar {
		width: 6px;
	}

	&::-webkit-scrollbar-track {
		background: transparent;
		margin: 24px;
	}

	&::-webkit-scrollbar-thumb {
		background: var(--neutral-400);
		border-radius: 2px;
	}

	&::-webkit-scrollbar-thumb:hover {
		/* background: var(--neutral-700); */
	}

	// Transform origins for scaling based on state
	&.state-destination {
		transform-origin: left;
		height: fit-content;
		max-height: 500px;
	}

	&.state-dates {
		transform-origin: center;
		min-height: 500px;
		max-height: 500px;
	}

	&.state-guests {
		transform-origin: right;
		height: fit-content;
		max-height: 500px;
		overflow-y: auto;
	}

		// Content wrappers - now using v-if so no absolute positioning needed
	.content-wrapper {
		width: 100%;
		height: auto; // Changed from 100% to auto for dynamic sizing

		&.active {
			// Keep for compatibility but not needed with v-if
		}
	}

	.destination-wrapper {
		/* border: 1px solid red; */
		padding: 12px;
		width: 100%;
	}

	// Dates content styles
	.dates-wrapper {
		.dates-placeholder {
			display: flex;
			flex-direction: column;
			align-items: center;
			justify-content: center;
			padding: 40px 20px;
			text-align: center;

			.dates-icon {
				width: 60px;
				height: 60px;
				border-radius: 12px;
				display: flex;
				align-items: center;
				justify-content: center;
				background: var(--primary-100);
				margin-bottom: 16px;

				:deep(svg) {
					color: var(--primary-600);
				}
			}

			.dates-text {
				h3 {
					font-size: 18px;
					font-weight: 600;
					color: var(--neutral-900);
					margin: 0 0 8px 0;
				}

				p {
					font-size: 14px;
					color: var(--neutral-600);
					margin: 0;
				}
			}
		}
	}

	// Guests content styles
	.guests-wrapper {
		padding: 12px;
		width: 100%;

	}
}
</style>
