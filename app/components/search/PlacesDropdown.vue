<template>
	<Transition name="places-dropdown">
		<div v-if="show" class="places-dropdown-container">
			<!-- Near me option - only show when not searching -->
			<div
				v-if="showNearMe"
				class="near-me-option"
				:class="{ 'is-selectedd': selectedIndex === -1 }"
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
	</Transition>
</template>

<script setup lang="ts">
interface Place {
	readonly placeId: string;
	readonly displayName: string;
	readonly formattedAddress: string;
	readonly types?: readonly string[];
}

interface PlacesData {
	readonly data: readonly Place[];
}

interface Props {
	show: boolean;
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
.places-dropdown-container {
    min-width: 400px;
	max-height: 400px;
    min-height: 300px;
	position: absolute;
	top: calc(100% + 4px);
	left: 0;
	right: 0;
	z-index: 1000;
	background: var(--white);
	border: 1px solid var(--neutral-300);
	border-radius: 16px;
	box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
	margin-top: 4px;
	overflow-y: auto;
    padding: 8px;

	scrollbar-width: none;
	-ms-overflow-style: none;
	&::-webkit-scrollbar {
		display: none;
	}

	.near-me-option {
		padding: 8px;
		display: flex;
		align-items: center;
        border-radius: 12px;
		gap: 12px;
		cursor: pointer;
		transition: background-color 0.2s ease;
		/* border-bottom: 1px solid var(--neutral-200); */
        height: 60px;
		/* border: 1px solid red; */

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
			/* padding: 8px 12px; */
			/* border-bottom: 1px solid var(--neutral-200); */
			margin: 12px 0 0 0;
            /* border: 1px solid red; */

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
		// No additional padding needed
        /* border: 1px solid red; */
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
			/* border: 1px solid red; */

			/* &:last-child {
				border-bottom: none;
			} */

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

// Places dropdown transition styles
.places-dropdown-enter-active {
	transition: all 0.3s ease-out;
}

.places-dropdown-leave-active {
	transition: all 0.3s ease-in;
}

.places-dropdown-enter-from {
	opacity: 0;
	transform: translateY(-10px);
}

.places-dropdown-leave-to {
	opacity: 0;
	transform: translateY(10px);
}

.places-dropdown-enter-to,
.places-dropdown-leave-from {
	opacity: 1;
	transform: translateY(0);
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
