<template>
	<div class="list-filter">
		<div class="filter-header">
			<p class="title">Filters</p>
			<p class="reset">Reset</p>
		</div>

		<div class="filter-content">
			<div class="airline">
				<div class="airline-header" @click="toggleFilter('airlineContent')">
					<p>Airline</p>
					<Icon name="icons:arrow-2" mode="svg" size="24" :class="['icon', { arrowRotation: !filters.airlineContent }]" />
				</div>

				<transition name="slide">
					<div v-show="filters.airlineContent" class="airline-content">Airline content</div>
				</transition>
			</div>

			<div class="cabin-class">
				<div class="cabin-class-header" @click="toggleFilter('cabinContent')">
					<p>Cabin class</p>
					<Icon name="icons:arrow-2" mode="svg" size="24" :class="['icon', { arrowRotation: !filters.cabinContent }]" />
				</div>

				<transition name="slide">
					<div v-show="filters.cabinContent" class="cabin-class-content">Cabin class content</div>
				</transition>
			</div>

			<div class="stops">
				<div class="stops-header" @click="toggleFilter('stopsContent')">
					<p>Stops</p>
					<Icon name="icons:arrow-2" mode="svg" size="24" :class="['icon', { arrowRotation: !filters.stopsContent }]" />
				</div>

				<transition name="slide">
					<div v-show="filters.stopsContent" class="stops-content">Stops content</div>
				</transition>
			</div>

			<div class="price-range">
				<div class="price-range-header" @click="toggleFilter('priceRangeContent')">
					<p>Price range</p>
					<Icon name="icons:arrow-2" mode="svg" size="24" :class="['icon', { arrowRotation: !filters.priceRangeContent }]" />
				</div>

				<transition name="slide">
					<div v-show="filters.priceRangeContent" class="price-range-content">Price range content</div>
				</transition>
			</div>

			<div class="baggages">
				<div class="baggages-header" @click="toggleFilter('baggagesContent')">
					<p>Baggages</p>
					<Icon name="icons:arrow-2" mode="svg" size="24" :class="['icon', { arrowRotation: !filters.baggagesContent }]" />
				</div>

				<transition name="slide">
					<div v-show="filters.baggagesContent" class="baggages-content">Baggages content</div>
				</transition>
			</div>

			<div class="times">
				<div class="times-header" @click="toggleFilter('timesContent')">
					<p>Times</p>
					<Icon name="icons:arrow-2" mode="svg" size="24" :class="['icon', { arrowRotation: !filters.timesContent }]" />
				</div>

				<transition name="slide">
					<div v-show="filters.timesContent" class="times-content">Times content</div>
				</transition>
			</div>

			<div class="payment-options">
				<div class="payment-options-header" @click="toggleFilter('paymentOptionsContent')">
					<p>Payment options</p>
					<Icon name="icons:arrow-2" mode="svg" size="24" :class="['icon', { arrowRotation: !filters.paymentOptionsContent }]" />
				</div>

				<transition name="slide">
					<div v-show="filters.paymentOptionsContent" class="payment-options-content">Payment content</div>
				</transition>
			</div>

			<div class="duration">
				<div class="duration-header" @click="toggleFilter('durationContent')">
					<p>Duration</p>
					<Icon name="icons:arrow-2" mode="svg" size="24" :class="['icon', { arrowRotation: !filters.durationContent }]" />
				</div>

				<transition name="slide">
					<div v-show="filters.durationContent" class="duration-content">Duration content</div>
				</transition>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { ref } from 'vue';

// Create an object to hold all filter states
const filters = ref({
	airlineContent: true,
	cabinContent: true,
	stopsContent: true,
	priceRangeContent: true,
	baggagesContent: true,
	timesContent: true,
	paymentOptionsContent: true,
	durationContent: true,
});

// Generic function to toggle any filter
const toggleFilter = (filterKey: keyof typeof filters.value) => {
	filters.value[filterKey] = !filters.value[filterKey];
};
</script>

<style lang="scss" scoped>
/* Smooth Expand/Collapse Animation */
.slide-enter-active,
.slide-leave-active {
	transition: all 0.3s ease-out;
	overflow: hidden;
}
.slide-enter-from,
.slide-leave-to {
	max-height: 0;
}
.slide-enter-to,
.slide-leave-from {
	max-height: 200px;
}

.list-filter {
	max-width: 420px;
	width: 100%;
	height: 100%;

	display: flex;
	flex-direction: column;
	/* height: 2000px; */

	border: 1px solid var(--neutral-300);
	background-color: var(--base-white);
	border-radius: 16px;

	@media (max-width: 900px) {
		display: none;
	}

	.filter-header {
		width: 100%;
		padding: 24px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		border-bottom: 1.5px solid var(--neutral-200);
	}

	.title {
		font-weight: 600;
		font-size: 18px;
		line-height: 22px;
		color: var(--neutral-900);
	}

	.reset {
		font-weight: 500;
		font-size: 14px;
		color: #3279e5;
		cursor: pointer;
		transition: all 0.5s ease-out;
	}

	.reset:hover {
		text-decoration: underline;
	}

	.filter-content {
		transition: all 0.5s ease-out;

		& > div:last-child {
			border-bottom: 0 !important;
		}

		.airline,
		.cabin-class,
		.stops,
		.price-range,
		.baggages,
		.times,
		.payment-options,
		.duration {
			display: flex;
			flex-direction: column;
			gap: 16px;
			border-bottom: 1px solid var(--neutral-200);
			padding: 24px;

			&-header {
				display: flex;
				align-items: center;
				justify-content: space-between;
				cursor: pointer;

				p {
					font-weight: 500;
					font-size: 16px;
					color: var(--neutral-900);
				}

				.icon:deep(path) {
					transition: all 0.4s ease-out;
					transform-origin: center;
				}

				.icon.arrowRotation:deep(path) {
					transform: rotate(180deg);
				}
			}

			&-content {
				background-color: var(--neutral-100);
				border-radius: 8px;
				height: 140px;

				display: flex;
				align-items: center;
				justify-content: center;
			}
		}
	}
}
</style>
