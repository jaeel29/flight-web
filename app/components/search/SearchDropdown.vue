<template>
	<Transition name="search-dropdown">
		<div v-if="show" class="search-dropdown-container" :class="dropdownClass">
			<div class="search-dropdown-content">
				<!-- Destination State -->
				<div v-if="activeState === 'destination'" class="destination-content">
					<!-- Near me option - only show when not searching -->
					<div
						v-if="showNearMe"
						class="near-me-option"
						:class="{ 'is-selected': selectedIndex === -1 }"
						@click="$emit('select-near-me')"
					>
						<div class="near-me-icon">
							<Icon name="icons:location" size="20" />
						</div>
						<div class="near-me-content">
							<div class="near-me-title">Near me</div>
							<div class="near-me-subtitle">Enable location services</div>
						</div>
					</div>

					<!-- Popular destinations - show when not searching -->
					<div v-if="!searchQuery && !inputValue?.trim()" class="popular-destinations">
						<div class="section-header">
							<p>Popular destinations</p>
						</div>
						<ul class="places-list">
							<li
								v-for="(destination, index) in popularDestinations"
								:key="destination.placeId"
								:class="{ 'is-selected': index === selectedIndex }"
								@click="$emit('select-place', destination)"
								class="place-item"
							>
								<div class="place-icon">
									<Icon name="icons:location" size="18" mode="svg" />
								</div>
								<div class="place-info">
									<span class="place-name">{{ destination.displayName }}</span>
									<div class="place-address">{{ destination.formattedAddress }}</div>
								</div>
							</li>
						</ul>
					</div>

					<!-- Search results -->
					<div v-if="searchQuery" class="search-results">
						<div v-if="isLoading" class="places-loading">
							<Icon name="icons:clock" size="18" mode="svg" />
							Searching places...
						</div>
						<ul v-else-if="places?.data?.length" class="places-list">
							<li
								v-for="(place, index) in places.data"
								:key="place.placeId"
								:class="{ 'is-selected': index === selectedIndex }"
								@click="$emit('select-place', place)"
								class="place-item"
							>
								<div class="place-icon">
									<Icon name="icons:location" size="18" mode="svg" />
								</div>
								<div class="place-info">
									<span class="place-name">{{ place.displayName }}</span>
									<div class="place-address">{{ place.formattedAddress }}</div>
								</div>
							</li>
						</ul>
						<div v-else-if="!isLoading && searchQuery" class="places-no-results">
							<Icon name="icons:location" size="16" mode="svg" />
							No places found for "{{ searchQuery }}"
						</div>
					</div>

					<!-- Placeholder content during typing transition to prevent flickering -->
					<div v-else-if="inputValue?.trim() && !searchQuery" class="places-typing">
						<div class="places-loading">
							<Icon name="icons:clock" size="16" mode="svg" />
							Searching places...
						</div>
					</div>
				</div>

				<!-- Dates State -->
				<div v-else-if="activeState === 'dates'" class="dates-content">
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
				<div v-else-if="activeState === 'guests'" class="guests-content">
					<div class="guests-placeholder">
						<div class="guests-icon">
							<Icon name="icons:users" size="24" mode="svg" />
						</div>
						<div class="guests-text">
							<h3>Select guests</h3>
							<p>Choose number of guests and rooms</p>
						</div>
					</div>
				</div>
			</div>
		</div>
	</Transition>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Place {
	readonly placeId: string;
	readonly displayName: string;
	readonly formattedAddress: string;
	readonly types?: readonly string[];
}

interface PlacesData {
	readonly data: readonly Place[];
}

type SearchState = 'destination' | 'dates' | 'guests'

interface Props {
	show: boolean;
	activeState: SearchState;
	searchQuery: string;
	places: PlacesData | null;
	isLoading: boolean;
	selectedIndex: number;
	showNearMe: boolean;
	inputValue?: string;
}

defineProps<Props>();

defineEmits<{
	'select-place': [place: Place];
	'select-near-me': [];
}>();

// Computed class based on active state
const dropdownClass = computed(() => ({
	'state-destination': props.activeState === 'destination',
	'state-dates': props.activeState === 'dates',
	'state-guests': props.activeState === 'guests'
}))

const props = defineProps<Props>()

// Popular destinations data
const popularDestinations: Place[] = [
	{
		placeId: 'marrakech-morocco',
		displayName: 'Marrakech',
		formattedAddress: 'Marrakech, Marrakech-Safi, Morocco'
	},
	{
		placeId: 'tangier-morocco',
		displayName: 'Tangier',
		formattedAddress: 'Tanger-Tetouan-Al Hoceima, Morocco'
	},
	{
		placeId: 'agadir-morocco',
		displayName: 'Agadir',
		formattedAddress: 'Souss-Massa, Morocco'
	},
	{
		placeId: 'paris-france',
		displayName: 'Paris',
		formattedAddress: 'France'
	}
];
</script>

<style scoped lang="scss">
.search-dropdown-container {
	max-height: 540px;
	min-height: 300px;
	background: var(--white);
	border: 1px solid var(--neutral-300);
	border-radius: 16px;
	box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
	overflow-y: auto;
	padding: 8px;
	transition: all 0.3s ease;

	scrollbar-width: none;
	-ms-overflow-style: none;
	&::-webkit-scrollbar {
		display: none;
	}

	// State-specific sizing
	&.state-destination,
	&.state-guests {
		min-width: 400px;
		max-width: 460px;
	}

	&.state-dates {
		min-width: 600px;
		max-width: 100%;
		width: 100%;
	}

	// Destination content styles
	.destination-content {
		.near-me-option {
			padding: 8px;
			display: flex;
			align-items: center;
			border-radius: 12px;
			gap: 12px;
			cursor: pointer;
			transition: background-color 0.2s ease;
			height: 60px;

			&:hover,
			&.is-selected {
				background-color: var(--primary-100);
			}

			.near-me-icon {
				width: 40px;
				height: 40px;
				border-radius: 8px;
				display: flex;
				align-items: center;
				justify-content: center;
				flex-shrink: 0;
				background: var(--primary-100);

				:deep(svg) {
					color: white;
				}
			}

			.near-me-content {
				flex: 1;

				.near-me-title {
					font-weight: 600;
					color: var(--neutral-900);
					font-size: 15px;
					margin-bottom: 2px;
				}

				.near-me-subtitle {
					font-size: 13px;
					color: var(--neutral-600);
					line-height: 1.2;
				}
			}
		}

		.popular-destinations {
			height: 100%;

			.section-header {
				margin: 12px 0 0 0;

				p {
					font-size: 12px;
					font-weight: 400;
					color: var(--neutral-600);
					margin: 0;
					padding-left: 12px;
				}
			}
		}

		.search-results,
		.places-typing {
			height: 100%;
		}

		.places-loading,
		.places-no-results {
			padding: 8px;
			display: flex;
			align-items: center;
			gap: 8px;
			color: var(--neutral-600);
			font-size: 14px;
			height: 60px;
		}

		.places-loading {
			:deep(svg) {
				animation: spin 1s linear infinite;
			}
		}

		.places-no-results {
			:deep(svg) {
				color: var(--neutral-500);
			}
		}

		.places-list {
			list-style: none;
			margin: 0;
			display: flex;
			flex-direction: column;
			gap: 4px;

			.place-item {
				padding: 8px;
				cursor: pointer;
				transition: background-color 0.2s ease;
				border-radius: 12px;
				display: flex;
				align-items: center;
				gap: 12px;
				transition: all 0.3s ease;
				height: 60px;

				&:hover,
				&.is-selected {
					background-color: var(--primary-100);
				}

				&:hover .place-icon {
					background: var(--primary-200);
				}

				.place-icon {
					width: 40px;
					height: 40px;
					border-radius: 8px;
					display: flex;
					align-items: center;
					justify-content: center;
					flex-shrink: 0;
					background: var(--primary-100);
				}

				.place-info {
					display: flex;
					flex-direction: column;
					gap: 4px;
					margin-bottom: 4px;

					.place-name {
						font-weight: 500;
						color: var(--neutral-900);
						font-size: 14px;
					}

					.place-address {
						font-size: 12px;
						color: var(--neutral-600);
						line-height: 1.3;
					}
				}
			}
		}
	}

	// Dates content styles
	.dates-content {
		.dates-placeholder {
			display: flex;
			flex-direction: column;
			align-items: center;
			justify-content: center;
			padding: 40px 20px;
			text-align: center;
			min-height: 200px;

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
	.guests-content {
		.guests-placeholder {
			display: flex;
			flex-direction: column;
			align-items: center;
			justify-content: center;
			padding: 40px 20px;
			text-align: center;
			min-height: 200px;

			.guests-icon {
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

			.guests-text {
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
}

// Search dropdown transition styles
.search-dropdown-enter-active {
	transition: all 0.3s ease-out;
}

.search-dropdown-leave-active {
	transition: all 0.3s ease-in;
}

.search-dropdown-enter-from {
	opacity: 0;
	transform: translateY(-10px) scale(0.95);
}

.search-dropdown-leave-to {
	opacity: 0;
	transform: translateY(10px) scale(0.95);
}

.search-dropdown-enter-to,
.search-dropdown-leave-from {
	opacity: 1;
	transform: translateY(0) scale(1);
}

// Animations
@keyframes spin {
	from {
		transform: rotate(0deg);
	}
	to {
		transform: rotate(360deg);
	}
}
</style>