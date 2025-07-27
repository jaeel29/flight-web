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
						
						
					</div>
				</div>

				<!-- When Row -->
				<div class="row" :class="{ expanded: expandedSection === 'dates' }" @click="expandSection('dates')">
					<div class="row-header">
						<span class="row-title">Dates</span>
						<span v-if="expandedSection !== 'dates'" class="row-value">{{ datesValue }}</span>
					</div>
					<div v-if="expandedSection === 'dates'" class="row-content">
						
					</div>
				</div>

				<!-- Who Row -->
				<div class="row" :class="{ expanded: expandedSection === 'guests' }" @click="expandSection('guests')">
					<div class="row-header">
						<span class="row-title">Guests</span>
						<span v-if="expandedSection !== 'guests'" class="row-value">{{ guestsValue }}</span>
					</div>
					<div v-if="expandedSection === 'guests'" class="row-content">
						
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
import { ref, computed } from 'vue';
import Button from '~/components/ui/button.vue';

interface Props {
	show: boolean;
}

const props = defineProps<Props>();

const emit = defineEmits<{
	close: [];
	search: [];
}>();

// State
const expandedSection = ref<'destination' | 'dates' | 'guests'>('destination');
const searchQuery = ref('');
const guestCounts = ref({
	adults: 0,
	children: 0,
	infants: 0,
	pets: 0,
});

// Computed values for display
const destinationValue = computed(() => searchQuery.value || '');
const datesValue = computed(() => 'Add dates');
const guestsValue = computed(() => 'Add guests');

// Methods
const expandSection = (section: 'destination' | 'dates' | 'guests') => {
	expandedSection.value = section;
};

const adjustGuests = (type: keyof typeof guestCounts.value, delta: number) => {
	const newValue = guestCounts.value[type] + delta;
	if (newValue >= 0) {
		guestCounts.value[type] = newValue;
	}
};

const clearAll = () => {
	expandedSection.value = 'destination';
	searchQuery.value = '';
	guestCounts.value = {
		adults: 0,
		children: 0,
		infants: 0,
		pets: 0,
	};
};

const search = () => {
	emit('search');
	emit('close');
};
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
		height: 100vh;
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
}

.row {
	height: 56px;
	border: 1px solid var(--neutral-200);
	border-radius: 16px;
	display: flex;
	align-items: center;
	cursor: pointer;
	transition: all 0.3s ease;
	overflow: hidden;
  background: var(--white);

	&:not(.expanded) {
		flex-shrink: 0;
	}

	

	.row-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		transition: background-color 0.2s ease;
		// flex: 1;
		height: 56px;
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
}
</style>
