<template>
	<transition name="fade">
		<div class="multi-calendar" @keydown.enter="handleKeyPress" tabindex="0">
			<!-- Departure & Return Calendars -->
			<div class="calendars">
				<div v-for="(month, index) in months" :key="Math.random()" class="calendar">
					<div class="header">
						<span type="button" class="nav-arrow" @click="prevMonth">←</span>
						<span>{{ currentMonth(index) }} {{ currentYear(index) }}</span>
						<span type="button" class="nav-arrow" @click="nextMonth">→</span>
					</div>

					<!-- ✅ Weekday Headers -->
					<div class="weekdays">
						<span v-for="day in weekDays" :key="day">{{ day.slice(0, 2) }}</span>
					</div>
					<div class="days-grid">
						<div
							v-for="day in generateDays(index)"
							:key="day.date"
							class="day"
							:class="{
								selected: isSelected(day.date, index),
								'in-range': isInRange(day.date) || isHoveredRange(day.date),
								'range-end': isEndDate(day.date, index),
								disabled: isDisabled(day.date),
							}"
							@click="!isDisabled(day.date) && selectDate(day.date)"
							@mouseover="hoveredDate = day.date"
							@mouseleave="hoveredDate = null"
						>
							<span>{{ day.text }}</span>
						</div>
					</div>
				</div>
			</div>

			<!-- ✅ Footer Section with Apply Button -->
			<!-- <div class="footer">
				<button type="button" @click="applySelection">Apply</button>
			</div> -->
		</div>
	</transition>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import dayjs from 'dayjs';

const props = defineProps<{
	isVisible: boolean;
	modelValue?: string;
}>();
const emit = defineEmits(['update:isVisible', 'submit']);

const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Define two months (Departure & Return)
const months = ref([
	{ currentDate: dayjs() }, // Departure Calendar
	{ currentDate: dayjs().add(1, 'month') }, // Return Calendar starts next month
]);

// ✅ Get today's and tomorrow's dates
const today = dayjs().format('YYYY-MM-DD');
const tomorrow = dayjs().add(1, 'day').format('YYYY-MM-DD');

// ✅ Initialize selectedRange from props.modelValue if available
const initializeSelectedRange = () => {
	if (props.modelValue && props.modelValue.includes('→')) {
		const [start, end] = props.modelValue.split(' → ');
		return { start: start.trim(), end: end.trim() };
	}
	return { start: null, end: null };
};

// ✅ Set selectedRange with initial values from props
const selectedRange = ref<{ start: string | null; end: string | null }>(initializeSelectedRange());

// Store hovered date
const hoveredDate = ref<string | null>(null);

// ✅ Watch for changes in props.modelValue to update selectedRange
watch(
	() => props.modelValue,
	(newValue) => {
		selectedRange.value = initializeSelectedRange();
	},
	{ immediate: true }
);

// ✅ Watcher removed - now handling submit directly in selectDate function

// ✅ Compute Month & Year for each calendar
const currentMonth = (index: number) => months.value[index].currentDate.format('MMMM');
const currentYear = (index: number) => months.value[index].currentDate.format('YYYY');

// ✅ Check if a date is disabled (before today)
const isDisabled = (date: string) => dayjs(date).isBefore(today, 'day');

// ✅ Check if a date is today
const isToday = (date: string) => date === today && date !== selectedRange.value.start && date !== selectedRange.value.end;

// ✅ Check if a date is within the selected range
const isInRange = (date: string) => {
	if (selectedRange.value.start && selectedRange.value.end) {
		return dayjs(date).isAfter(selectedRange.value.start) && dayjs(date).isBefore(selectedRange.value.end);
	}
	return false;
};

// ✅ Check if a date is hovered within range selection
const isHoveredRange = (date: string) => {
	if (selectedRange.value.start && !selectedRange.value.end && hoveredDate.value) {
		const start = dayjs(selectedRange.value.start);
		const hover = dayjs(hoveredDate.value);
		const current = dayjs(date);

		// ✅ Include the hovered date in the range styling
		return (current.isAfter(start) && current.isBefore(hover)) || current.isSame(hover, 'day');
	}
	return false;
};

// ✅ Ensure end date appears only in the correct month
const isEndDate = (date: string, index: number) => {
	return selectedRange.value.end === date && dayjs(date).month() === months.value[index].currentDate.month();
};

// ✅ Add hover effect for end selected date
const isHoveringEndDate = computed(() => {
	return hoveredDate.value === selectedRange.value.end;
});

// ✅ Generate Days for Each Month
const generateDays = (index: number) => {
	const startOfMonth = months.value[index].currentDate.startOf('month');
	const endOfMonth = months.value[index].currentDate.endOf('month');

	let dayArray = [];
	let date = startOfMonth;

	// ✅ Add empty slots to align the first day with its correct weekday
	const firstDayIndex = startOfMonth.day(); // 0 = Sunday, 1 = Monday, etc.
	for (let i = 0; i < firstDayIndex; i++) {
		dayArray.push({ text: '', date: '', isPlaceholder: true }); // Placeholder days
	}

	while (date.isBefore(endOfMonth) || date.isSame(endOfMonth, 'day')) {
		dayArray.push({
			text: date.date(),
			date: date.format('YYYY-MM-DD'),
		});
		date = date.add(1, 'day');
	}

	return dayArray;
};

// ✅ Month Navigation
const prevMonth = () => {
	// ✅ Move both calendars backward together
	months.value[0].currentDate = months.value[0].currentDate.subtract(1, 'month');
	months.value[1].currentDate = months.value[0].currentDate.add(1, 'month'); // Keep right calendar one month ahead
};

const nextMonth = () => {
	// ✅ Move both calendars forward together
	months.value[0].currentDate = months.value[0].currentDate.add(1, 'month');
	months.value[1].currentDate = months.value[0].currentDate.add(1, 'month'); // Keep right calendar one month ahead
};

// ✅ Select Dates (Handles both departure & return)
const selectDate = (date: string) => {
	const clickedDate = dayjs(date);

	// ✅ If selecting a new start date or resetting selection
	if (!selectedRange.value.start || (selectedRange.value.start && selectedRange.value.end)) {
		selectedRange.value = {
			start: date,
			end: null, // ✅ Do not auto-select next day immediately
		};
	} else if (selectedRange.value.start === date && !selectedRange.value.end) {
		// ✅ If clicking the same start date twice, set end date to next day
		selectedRange.value.end = clickedDate.add(1, 'day').format('YYYY-MM-DD');
		// ✅ Emit submit event immediately when both dates are selected
		emit('submit', selectedRange.value);
		emit('update:isVisible', false);
	} else {
		// ✅ If selecting an end date, update it normally
		if (clickedDate.isAfter(selectedRange.value.start)) {
			selectedRange.value.end = date;
		} else {
			// ✅ If clicked before the start date, swap them
			selectedRange.value = { start: date, end: selectedRange.value.start };
		}

		// ✅ Emit the submit event immediately when both dates are selected
		emit('submit', selectedRange.value);
		emit('update:isVisible', false);
	}
};

// ✅ Submit Function
const handleSubmit = () => {
	console.log('Submitting form with range:', selectedRange.value);
	// You can emit an event or submit the form data here
};

// ✅ Ensure selected dates only appear in the correct calendar
const isSelected = (date: string, index: number) => {
	if (!selectedRange.value.start && !selectedRange.value.end) return false;

	const isStart = date === selectedRange.value.start;
	const isEnd = date === selectedRange.value.end;

	// ✅ Only allow selection styling in the active month
	const isInCurrentMonth = dayjs(date).month() === months.value[index].currentDate.month();

	return (isStart || isEnd) && isInCurrentMonth;
};

// ✅ Mock Pricing Data
const pricing = ref({
	'2025-06-01': '10826',
	'2025-06-15': '14945',
});

// ✅ Handle "Apply" button click
const applySelection = () => {
	if (selectedRange.value.start && selectedRange.value.end) {
		emit('submit', selectedRange.value); // Submit the selected dates
		emit('update:isVisible', false); // Hide the calendar
	}
};

// ✅ Handle Enter key press
const handleKeyPress = (event: KeyboardEvent) => {
	if (event.key === 'Enter' && selectedRange.value.start && selectedRange.value.end) {
		applySelection();
	}
};
</script>

<style scoped lang="scss">
.fade-enter-active,
.fade-leave-active {
	transition: all 0.4s;
}
.fade-enter-from,
.fade-leave-to {
	opacity: 0;
	filter: blur(1rem);
}

.multi-calendar {
	padding: 12px;
	/* display: flex;
	flex-direction: column;
	gap: 12px;

	position: absolute;
	overflow: hidden;
	top: 80px;
	left: -6px;
	z-index: 100;
	padding: 12px;

	background: rgba(255, 255, 255, 0.7);
	backdrop-filter: blur(18px);
	border-radius: 0px 16px 16px 16px;

	box-shadow:
		0px 65px 45px 0px rgba(0, 0, 0, 0.02),
		0px 27.155px 18.8px 0px rgba(0, 0, 0, 0.02),
		0px 14.519px 10.051px 0px rgba(0, 0, 0, 0.03),
		0px 8.139px 5.635px 0px rgba(0, 0, 0, 0.04),
		0px 4.323px 2.993px 0px rgba(0, 0, 0, 0.04),
		0px 1.799px 1.245px 0px rgba(0, 0, 0, 0.06); */
}

.calendars {
	display: flex;
	gap: 12px;
}

.calendar {
	width: 350px;
	padding: 10px;
	border-radius: 12px;
	background: white;
	/* box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); */
}
.header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	font-weight: bold;
	padding: 10px;

	.nav-arrow {
		/* border: 1px solid red; */
		cursor: pointer;
		width: 32px;
		height: 32px;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 8px;

		&:hover {
			background-color: var(--neutral-200);
		}
	}
}
.days-grid {
	display: grid;
	grid-template-columns: repeat(7, 1fr);
	gap: 5px;
}
.day {
	position: relative;
	padding: 10px;
	text-align: center;
	cursor: pointer;
	border-radius: 8px;
	width: 44px;
	height: 44px;
}

.in-range {
	background: lightgray;
}
.price {
	position: absolute;
	bottom: 5px;
	font-size: 0.8rem;
	color: green;
}

.disabled {
	color: gray;
	pointer-events: none;
	opacity: 0.5;
}

.today {
	background-color: rgba(3, 143, 163, 0.2); /* Highlight today's date */
	color: black;
	/* font-weight: bold; */
	border-radius: 8px;
}

.selected.today {
	background-color: black; /* Remove highlight when selected */
	color: white;
}

.selected {
	background: black;
	color: white;
	position: relative;
	z-index: 10;
	/* border-radius: 50% !important; */
}

.in-range {
	background-color: lightgray; /* Light highlight */
	transition: all 0.3s ease-out;
	border-radius: 0 !important;
	z-index: 1;
	width: 100%;
	height: 100%;
	border-radius: 8px !important;
	/*
	&::before {
		content: '';
		position: absolute;
		top: 0;
		left: 50%;
		height: 100%;
		width: 100%;
		z-index: -1;
		background-color: rgb(255, 37, 175);
	}

	&:first-child {
		height: 100%;
		width: 100%;
		z-index: -1;
		background-color: rgb(0, 255, 47);
	} */
}

.range-end {
	background-color: black !important; /* Highlight end date */
	color: white;
	border-radius: 8px;
	transition: all 0.3s ease-out;
	position: relative;
	z-index: 10;
}

/* ✅ New: Hover effect for the selected end date */
.range-end:hover,
.in-range:hover {
	background-color: black !important; /* Darker hover effect */
	transition: 0.2s ease-in-out;
	color: white;
}

.footer {
	display: flex;
	justify-content: flex-end;
	/* backdrop-filter: blur(10px); */

	/* border: 1px solid red; */
}

.footer button {
	padding: 8px 16px;
	font-size: 14px;
	background: var(--neutral-900);
	color: white;
	border: none;
	border-radius: 8px;
	cursor: pointer;
	transition: 0.2s ease-in-out;
}

.footer button:hover {
	background: var(--neutral-800);
}

.next-month {
	color: gray; /* Light gray text */
	pointer-events: none; /* Prevent selection */
}

.weekdays {
	display: grid;
	grid-template-columns: repeat(7, 1fr);
	padding: 5px 0;
	text-align: center;
	font-size: 14px;
	color: #666;
}

.days-grid {
	display: grid;
	grid-template-columns: repeat(7, 1fr);
	gap: 5px;
}

.day {
	position: relative;
	padding: 10px;
	text-align: center;
	cursor: pointer;
	border-radius: 8px;
}

/* ✅ Ensure Placeholder Days Don't Show Text */
.day:empty {
	visibility: hidden;
}
</style>
