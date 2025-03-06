<template>
	<div ref="toTarget" :class="['input-search', dropdownVisible && 'input-search-active']">
		<label class="label">{{ label }}</label>
		<div class="content" @click="openDropdown">
			<Icon v-if="props.icon && type !== 'datePicker'" :name="`icons:${props.icon}`" size="20" mode="svg" class="icon" />
			<Icon v-else :name="`icons:${props.icon}`" size="20" mode="svg" class="icon" />

			<!-- ✅ Display formatted text when passengers are selected -->
			<input
				v-if="type === 'passengers'"
				:class="['input', { 'icon-novisible': !props.icon, error: !!errorValue }]"
				type="text"
				:value="passengerDisplay"
				:placeholder="props.placeholder"
				readonly
			/>

			<input
				v-if="type === 'location'"
				:class="['input', { 'icon-novisible': !props.icon, error: !!errorValue }]"
				type="text"
				v-model="inputValue"
				:placeholder="props.placeholder"
				@input="clearError"
			/>

			<input
				v-if="type === 'datePicker'"
				:class="['input', { 'icon-novisible': !props.icon }]"
				type="text"
				:value="dateRange"
				:placeholder="props.placeholder"
				readonly
			/>

			<Icon v-show="closeIcon && type === 'location'" name="icons:close" size="20" mode="svg" class="icon-close" @click="clearValue" />
		</div>

		<p v-if="errorValue" class="error-text">{{ error }}</p>

		<Dropdown v-else-if="props.type === 'location'" :isVisible="dropdownVisible">
			<Location @update-value="handleSelected" />
		</Dropdown>

		<Dropdown v-else-if="props.type === 'datePicker'" :isVisible="dropdownVisible">
			<Datepicker v-model:isVisible="dropdownVisible" @submit="handleDateRange" />
		</Dropdown>

		<Dropdown v-else-if="props.type === 'passengers'" :isVisible="dropdownVisible">
			<Passengers v-model="passengerData" />
		</Dropdown>
	</div>
</template>

<script lang="ts" setup>
import { onClickOutside } from '@vueuse/core';
import { computed, onMounted, ref, useTemplateRef, watch, watchEffect } from 'vue';
import dayjs from 'dayjs';
import Passengers from './passengers.vue';
import Location from './location.vue';

const props = defineProps<{
	label?: string;
	modelValue?: string | { adults: number; infantsOnLap: number; students: number; children: [{ age: number }] };
	icon?: string;
	placeholder?: string;
	type?: 'location' | 'datePicker' | 'passengers';
	error?: string;
}>();

const emit = defineEmits(['update:modelValue', 'update:error']); // Define the emit for v-model

const passengerDisplay = computed(() => {
	if (props.type === 'passengers' && typeof props.modelValue === 'object') {
		const count =
			(props.modelValue?.adults || 0) +
			(props.modelValue?.infantsOnLap || 0) +
			(props.modelValue?.students || 0) +
			(props.modelValue?.children.length || 0);
		return `${count} ${count === 1 ? 'traveler' : 'travelers'}`;
	}
	return props.placeholder || 'Select passengers';
});

const passengerData = computed({
	get: () => props.modelValue || { adults: 1, infantsOnLap: 0, students: 0, children: [{ age: 0 }] },
	set: (newValue) => emit('update:modelValue', newValue),
});

watch(
	() => passengerData.value,
	(newValue) => {
		console.log('Passengers updated:', newValue);
	}
);

onMounted(() => {
	console.log('Component type:', props.type); // ✅ Check the value
});

// ✅ Computed property for two-way binding
const inputValue = computed({
	get: () => props.modelValue || '', // Get the value from parent
	set: (newValue) => emit('update:modelValue', newValue), // Update parent state
});

// ✅ Two-way binding for error
const errorValue = computed({
	get: () => props.error || '', // Ensures it's always a string
	set: (newError) => emit('update:error', newError), // Emits to parent
});

// ✅ Clear error when the user types
const clearError = () => {
	if (errorValue.value) {
		emit('update:error', ''); // Notify parent to reset error
	}
};

// ✅ Clear error when selecting from dropdown
const handleSelected = (newMessage: string) => {
	emit('update:modelValue', newMessage); // Update selected value
	emit('update:error', ''); // Clear error
	dropdownVisible.value = false;
};

// Emit updates whenever localValue changes
watch(inputValue, (newValue) => {
	emit('update:modelValue', newValue);
});

const toTarget = useTemplateRef<HTMLElement>('toTarget');
const dropdownVisible = ref(false);

// const localValue = ref(props.modelValue || '');
const closeIcon = ref(false);

const selectedRange = ref<{ start: string | null; end: string | null }>({ start: null, end: null });

const dateRange = computed(() => {
	if (!selectedRange.value.start || !selectedRange.value.end) {
		return 'Select dates'; // Default placeholder
	}

	const startDate = dayjs(selectedRange.value.start).format('DD MMM');
	const endDate = dayjs(selectedRange.value.end).format('DD MMM');

	return `${startDate} → ${endDate}`;
});

const handleDateRange = (range: { start: string | null; end: string | null }) => {
	selectedRange.value = range;
	const formattedDateRange = `${dayjs(range.start).format('YYYY-MM-DD')} → ${dayjs(range.end).format('YYYY-MM-DD')}`;

	emit('update:modelValue', formattedDateRange);
};

watchEffect(() => {
	if (dropdownVisible.value === false) {
		closeIcon.value = false;
	}
});

// const fromValue = ref('London');

const openDropdown = () => {
	dropdownVisible.value = true;

	if (inputValue.value && inputValue.value.length > 0) {
		closeIcon.value = true;
	} else {
		closeIcon.value = false;
	}
};

const closeDropdown = () => {
	dropdownVisible.value = false;
	closeIcon.value = false;
};

const toggleFromSearch = () => {
	dropdownVisible.value = !dropdownVisible.value;
};

onClickOutside(toTarget, (event) => {
	closeDropdown();
});

const clearValue = () => {
	inputValue.value = '';
	emit('update:error', '');
};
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
		color: var(--neutral-600);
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
			background-color: var(--base-white);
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
		background-color: var(--base-white);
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
