<template>
	<div ref="toTarget" :class="['input-search', dropdownVisible && 'input-search-active']">
		<label v-if="props.label" class="label">{{ label }}</label>

		<div class="content" @click="openDropdown">
			<Icon v-if="props.icon && type !== 'datePicker'" :name="`icons:${props.icon}`" size="20" mode="svg" class="icon" />
			<Icon v-else :name="`icons:${props.icon}`" size="20" mode="svg" class="icon" />

			<input
				v-if="type === 'airport'"
				:class="['input', { 'icon-novisible': !props.icon, error: !!errorValue, 'close-novisible': !closeIcon }]"
				type="text"
				v-model="inputValue"
				:placeholder="props.placeholder"
				@input="clearError"
			/>

			<!-- ✅ Display formatted text when passengers are selected -->
			<input v-if="type === 'passengers'" class="input" type="text" :value="passengerDisplay" :placeholder="props.placeholder" readonly />

			<input
				v-if="type === 'datePicker'"
				:class="['input', { 'icon-novisible': !props.icon }]"
				type="text"
				:value="dateRange"
				:placeholder="props.placeholder"
				readonly
			/>

			<Icon v-if="closeIcon && type === 'airport'" name="icons:close" size="20" mode="svg" class="icon-close" @click="clearValue" />
		</div>

		<p v-if="errorValue" class="error-text">{{ error }}</p>

		<Dropdown v-if="props.type === 'airport'" :isVisible="dropdownVisible">
			<Location @update-value="handleSelected" :data="filteredAirports" v-model="airportInputValue" />
		</Dropdown>

		<Dropdown v-if="props.type === 'datePicker'" :isVisible="dropdownVisible" position="center">
			<Datepicker v-model:isVisible="dropdownVisible" :modelValue="props.modelValue" @submit="handleDateRange" />
		</Dropdown>

		<Dropdown v-if="props.type === 'passengers'" :isVisible="dropdownVisible">
			<Passengers v-model="passengerData" />
		</Dropdown>
	</div>
</template>

<script lang="ts" setup>
import { onClickOutside } from '@vueuse/core';
import { computed, ref, useTemplateRef, watch } from 'vue';
import dayjs from 'dayjs';
import Passengers from './passengers.vue';
import Location from './location.vue';
import type { AirportBranch, AirportsSearch, PassengersType } from '~/types/search';
import { airports } from '~/data/airports';

// ✅ Props & Emits
const props = defineProps<{
	label?: string;
	modelValue?: AirportsSearch | AirportBranch | PassengersType | string | null;
	icon?: string;
	placeholder?: string;
	type?: 'airport' | 'datePicker' | 'passengers';
	error?: string;
}>();

const emit = defineEmits(['update:modelValue', 'update:error']);

// ✅ Refs & Template References
const toTarget = useTemplateRef<HTMLElement>('toTarget');
const dropdownVisible = ref(false);
const selectedRange = ref<{ start: string | null; end: string | null }>({ start: null, end: null });
const airportsSearch = ref<AirportsSearch[]>(airports);

// ✅ Initialize selectedRange from props.modelValue
const initializeDateRange = () => {
	if (props.type === 'datePicker' && typeof props.modelValue === 'string' && props.modelValue.includes('→')) {
		const [start, end] = props.modelValue.split(' → ');
		selectedRange.value = { start: start.trim(), end: end.trim() };
	}
};

// Initialize on mount
initializeDateRange();

// ✅ Watch for changes in props.modelValue to update selectedRange
watch(
	() => props.modelValue,
	(newValue) => {
		if (props.type === 'datePicker' && typeof newValue === 'string' && newValue.includes('→')) {
			const [start, end] = newValue.split(' → ');
			selectedRange.value = { start: start.trim(), end: end.trim() };
		} else if (props.type === 'datePicker' && !newValue) {
			selectedRange.value = { start: null, end: null };
		}
	},
	{ immediate: true }
);

// ✅ Computed: Two-way binding for inputValue
const inputValue = computed({
	get: () => {
		if (props.type === 'airport' && props.modelValue && typeof props.modelValue === 'object') {
			const airport = props.modelValue as AirportsSearch | AirportBranch;
			return `${airport.name} (${airport.code})`;
		}
		return String(props.modelValue || '');
	},
	set: (newValue) => emit('update:modelValue', newValue),
});

// ✅ Computed: Airport search input value (ensures string type for Location component)
const airportInputValue = computed({
	get: () => {
		if (props.type === 'airport' && props.modelValue && typeof props.modelValue === 'object') {
			const airport = props.modelValue as AirportsSearch | AirportBranch;
			return `${airport.name} (${airport.code})`;
		}
		return String(props.modelValue || '');
	},
	set: (newValue) => emit('update:modelValue', newValue),
});

// ✅ Utility Function: Check if value is an airport
const isAirport = (value: any): value is AirportsSearch | AirportBranch => {
	return value && typeof value === 'object' && 'name' in value && 'code' in value;
};

// ✅ Computed: Toggle close icon visibility
const closeIcon = computed(() => {
	if (!dropdownVisible.value) return false;
	return typeof inputValue.value === 'string' && inputValue.value.length > 0;
});

// ✅ Computed: Format passenger count display
const passengerDisplay = computed(() => {
	if (props.type === 'passengers' && typeof props.modelValue === 'object' && props.modelValue !== null) {
		const passengers = props.modelValue as PassengersType;
		const count =
			(passengers.adults || 0) + (passengers.infantsOnLap || 0) + (passengers.students || 0) + (passengers.children.length || 0);
		return `${count} ${count === 1 ? 'traveler' : 'travelers'}`;
	}
	return props.placeholder || 'Select passengers';
});

// ✅ Computed: Two-way binding for passenger data
const passengerData = computed({
	get: () => props.modelValue || { adults: 1, infantsOnLap: 0, students: 0, children: [{ age: 0 }] },
	set: (newValue) => emit('update:modelValue', newValue),
});

// ✅ Computed: Filtered airport list
const filteredAirports = computed(() => {
	const searchTerm = airportInputValue.value.toLowerCase().trim();

	// If input is empty, show all airports
	if (!searchTerm) return airportsSearch.value;

	// Extract selected airport/branch
	let selectedAirport: AirportsSearch | AirportBranch | undefined;
	let parentAirport: AirportsSearch | undefined;

	if (typeof props.modelValue === 'string') {
		const selectedName = props.modelValue.replace(/\s*\([^)]*\)$/, '').trim();
		selectedAirport = airportsSearch.value.find((airport) => airport.name === selectedName);

		// Check if it's a branch
		if (!selectedAirport) {
			for (const airport of airportsSearch.value) {
				const foundBranch = airport.branches?.find((branch) => branch.name === selectedName);
				if (foundBranch) {
					selectedAirport = foundBranch;
					parentAirport = airport;
					break;
				}
			}
		}
	}

	// Return parent + branch if selected
	if (selectedAirport && parentAirport) return [parentAirport];

	// Keep selected airport visible in list
	if (selectedAirport) {
		return airportsSearch.value.filter(
			(airport) => airport.name === selectedAirport!.name || airport.branches?.some((branch) => branch.name === selectedAirport!.name)
		);
	}

	// Normal filtering based on input
	return airportsSearch.value.filter(
		(airport) =>
			airport.name.toLowerCase().includes(searchTerm) ||
			airport.code.toLowerCase().includes(searchTerm) ||
			airport.branches?.some((branch) => branch.name.toLowerCase().includes(searchTerm) || branch.code.toLowerCase().includes(searchTerm))
	);
});

// ✅ Function: Open dropdown
const openDropdown = () => {
	dropdownVisible.value = true;
	if (typeof props.modelValue === 'string' && props.modelValue.match(/\(.*?\)$/)) {
		emit('update:modelValue', props.modelValue);
	}
};

// ✅ Function: Handle selection from dropdown
const handleSelected = (selectedAirport: AirportsSearch | AirportBranch) => {
	emit('update:modelValue', `${selectedAirport.name} (${selectedAirport.code})`);
	emit('update:error', '');
	dropdownVisible.value = false;
};

// ✅ Computed: Error handling
const errorValue = computed({
	get: () => props.error || '',
	set: (newError) => emit('update:error', newError),
});

// ✅ Function: Clear errors on input
const clearError = () => {
	if (errorValue.value) emit('update:error', '');
};

// ✅ Watch: Sync inputValue with modelValue
watch(inputValue, (newValue) => {
	emit('update:modelValue', newValue);
});

// ✅ Computed: Format date range display
const dateRange = computed(() => {
	if (props.type === 'datePicker' && typeof props.modelValue === 'string' && props.modelValue.includes('→')) {
		const [start, end] = props.modelValue.split(' → ');
		const startDate = dayjs(start.trim()).format('DD MMM');
		const endDate = dayjs(end.trim()).format('DD MMM');
		return `${startDate} → ${endDate}`;
	}
	return props.placeholder || 'Select dates';
});

// ✅ Function: Handle date range selection
const handleDateRange = (range: { start: string | null; end: string | null }) => {
	selectedRange.value = range;
	const formattedDateRange = `${dayjs(range.start).format('YYYY-MM-DD')} → ${dayjs(range.end).format('YYYY-MM-DD')}`;
	emit('update:modelValue', formattedDateRange);
};

// ✅ Function: Close dropdown
const closeDropdown = () => {
	dropdownVisible.value = false;
};

// ✅ Function: Clear input
const clearValue = () => {
	inputValue.value = ''; // Clear input
	emit('update:modelValue', null);
	emit('update:error', '');
};

// ✅ Close dropdown when clicking outside
onClickOutside(toTarget, closeDropdown);
</script>

<style scoped lang="scss">
.input-search {
	/* width: 100%; */
	position: relative;
	display: flex;
	flex-direction: column;
	gap: 8px;

	@media (max-width: 600) {
		flex: 1;
	}

	.label {
		font-size: 14px;
		line-height: 18px;
		letter-spacing: -0.02em;
		color: var(--neutral-900);
	}

	.content {
		position: relative;
		/* border: 2px solid blue; */

		.input {
			width: 100%;
			position: relative;
			min-width: 240px;
			height: 48px;
			font-size: 14px;
			padding: 12px 12px 12px 40px;
			background-color: var(--white);
			border: 1px solid var(--neutral-300);
			box-shadow: 0px 1px 2px rgba(0, 0, 0, 0.05);
			border-radius: 10px;
			outline: 0;
			white-space: nowrap;
			overflow: hidden;
			text-overflow: ellipsis;
			z-index: 10;

			padding-right: 40px;
		}

		.input.close-novisible {
			padding-right: 20px;
		}

		.input.icon-novisible {
			/* background-color: red; */
			padding: 12px;
		}

		.input-from {
			display: flex;

			align-items: center;
			height: 36px;
			gap: 6px;
		}

		.input:hover {
			background-color: var(--neutral-100);
			border: 1px solid var(--neutral-400);
		}

		.input:focus {
			background-color: var(--neutral-100);
			border: 1px solid transparent;
			box-shadow:
				0px 0px 0px 2px #070c10,
				0px 1px 2px 0px rgba(0, 0, 0, 0.05);
		}

		.icon,
		.icon-close {
			position: absolute;
			top: 50%;
			transform: translateY(-50%);
			left: 12px;
			z-index: 11;
		}

		.icon-close {
			left: calc(100% - 30px);
			cursor: pointer;
		}

		/* ✅ Error styling */
		.input.error {
			box-shadow:
				0px 0px 0px 2px #ff0000,
				0px 1px 2px 0px rgba(255, 0, 0, 0.05);
		}

		.input.error-empty {
			box-shadow:
				0px 0px 0px 2px #ff0000,
				0px 1px 2px 0px rgba(255, 0, 0, 0.05);
		}

		.input.align-with-error {
			background-color: yellow;
		}
	}
}

.error-text {
	color: red;
	font-size: 12px;
}

.input-search.input-search-active .content::before {
	content: '';
	height: 62px;
	/* padding: 8px; */

	position: absolute;
	/* top: 0; */
	/* width: 100%; */
	right: -6px;
	bottom: -8px;
	left: -6px;
	z-index: 0;

	background: rgba(234, 234, 234, 0.5);
	backdrop-filter: blur(18px);
	border-radius: 12px 12px 0px 0px;

	/* background: linear-gradient(180deg, rgba(234, 234, 234, 0.7) 0%, rgba(255, 255, 255, 0.7) 100%); */
}

.date-pikcer {
	width: 100%;
	flex: 1;
	min-width: 240px;

	& > * {
		width: 100%;
	}

	:deep(.dp__input_wrap) {
		width: 100%;
	}

	:deep(.dp__input_wrap input) {
		width: 100%;
		position: relative;
		height: 48px;
		font-size: 14px;
		background-color: var(--white);
		border: 1px solid var(--neutral-300);
		box-shadow: 0px 1px 2px rgba(0, 0, 0, 0.05);
		border-radius: 10px;
		outline: 0;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		z-index: 10;
		padding: 12px;
	}

	:deep(.dp__input_wrap .dp--clear-btn) {
		display: none;
	}
}

/* .from-search {
	position: absolute;
	width: 527px;
	height: 379px;
	top: 70px;
	left: -6px;
	z-index: 0;

	background: rgba(7, 12, 17, 0.7);
	backdrop-filter: blur(18px);
	border-radius: 0px 16px 16px 16px;
} */
</style>
