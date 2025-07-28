<template>
	<transition name="fade">
		<div class="multi-calendar" @keydown.enter="handleKeyPress" tabindex="0" :class="{ 'vertical': layout === 'vertical' }">
			<!-- Departure & Return Calendars -->
			<div class="calendars">
				<div v-for="(month, index) in displayMonths" :key="Math.random()" class="calendar">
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
								'in-range': (isInRange(day.date) || isHoveredRange(day.date)) && !isSelected(day.date, index) && !day.isPlaceholder,
								'range-end': isEndDate(day.date, index),
								disabled: isDisabled(day.date),
								placeholder: day.isPlaceholder,
							}"
							@click="!isDisabled(day.date) && !day.isPlaceholder && selectDate(day.date)"
							@touchend.prevent="!isDisabled(day.date) && !day.isPlaceholder && selectDate(day.date)"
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
	layout?: 'horizontal' | 'vertical';
}>();
interface DateSelectEvent {
	type: 'checkin' | 'checkout';
	date: string;
	isComplete: boolean;
}

interface DateRange {
	start: string | null;
	end: string | null;
}

const emit = defineEmits<{
	'update:isVisible': [value: boolean];
	'submit': [dateRange: DateRange];
	'date-select': [event: DateSelectEvent];
}>();

const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Define two months (Departure & Return)
const months = ref([
	{ currentDate: dayjs() }, // Departure Calendar
	{ currentDate: dayjs().add(1, 'month') }, // Return Calendar starts next month
]);

// Create 6 months for vertical layout
const createVerticalMonths = () => {
	const verticalMonths = [];
	for (let i = 0; i < 24; i++) {
		verticalMonths.push({ currentDate: dayjs().add(i, 'month') });
	}
	return verticalMonths;
};

// Use 6 months for vertical layout, 2 for horizontal
const displayMonths = computed(() => {
	return props.layout === 'vertical' ? createVerticalMonths() : months.value;
});

// ✅ Get today's date
const today = dayjs().format('YYYY-MM-DD');

// ✅ Initialize selectedRange from props.modelValue if available
const initializeSelectedRange = (): DateRange => {
	if (props.modelValue && props.modelValue.includes('→')) {
		const [start, end] = props.modelValue.split(' → ');
		return { start: start?.trim() || null, end: end?.trim() || null };
	}
	return { start: null, end: null };
};

// ✅ Set selectedRange with initial values from props
const selectedRange = ref<DateRange>(initializeSelectedRange());

// Store hovered date
const hoveredDate = ref<string | null>(null);

// ✅ Watch for changes in props.modelValue to update selectedRange
watch(
	() => props.modelValue,
	() => {
		selectedRange.value = initializeSelectedRange();
	},
	{ immediate: true }
);

// ✅ Watcher removed - now handling submit directly in selectDate function

// ✅ Compute Month & Year for each calendar
const currentMonth = (index: number) => {
	const month = displayMonths.value[index];
	return month ? month.currentDate.format('MMMM') : '';
};
const currentYear = (index: number) => {
	const month = displayMonths.value[index];
	return month ? month.currentDate.format('YYYY') : '';
};

// ✅ Check if a date is disabled (before today)
const isDisabled = (date: string) => dayjs(date).isBefore(today, 'day');


// ✅ Check if a date is within the selected range
const isInRange = (date: string) => {
	if (selectedRange.value.start && selectedRange.value.end) {
		const current = dayjs(date);
		const start = dayjs(selectedRange.value.start);
		const end = dayjs(selectedRange.value.end);
		
		// Include dates between start and end (exclusive of start and end dates themselves)
		return current.isAfter(start, 'day') && current.isBefore(end, 'day');
	}
	return false;
};

// ✅ Check if a date is hovered within range selection
const isHoveredRange = (date: string) => {
	if (selectedRange.value.start && !selectedRange.value.end && hoveredDate.value) {
		const start = dayjs(selectedRange.value.start);
		const hover = dayjs(hoveredDate.value);
		const current = dayjs(date);

		// Ensure proper ordering (start should be before hover)
		const actualStart = start.isBefore(hover) ? start : hover;
		const actualEnd = start.isBefore(hover) ? hover : start;

		// Include dates between start and hover (exclusive of start and end)
		return current.isAfter(actualStart, 'day') && current.isBefore(actualEnd, 'day');
	}
	return false;
};

// ✅ Ensure end date appears only in the correct month
const isEndDate = (date: string, index: number) => {
	const month = displayMonths.value[index];
	return selectedRange.value.end === date && month && dayjs(date).month() === month.currentDate.month();
};


interface CalendarDay {
	text: string | number;
	date: string;
	isPlaceholder?: boolean;
}

// ✅ Generate Days for Each Month
const generateDays = (index: number): CalendarDay[] => {
	const month = displayMonths.value[index];
	if (!month) return [];
	
	const startOfMonth = month.currentDate.startOf('month');
	const endOfMonth = month.currentDate.endOf('month');

	const dayArray: CalendarDay[] = [];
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
	if (props.layout === 'vertical') {
		// For vertical layout, shift all months back by 1
		displayMonths.value.forEach((month, index) => {
			month.currentDate = month.currentDate.subtract(1, 'month');
		});
	} else {
		// ✅ Move both calendars backward together
		const firstMonth = months.value[0];
		const secondMonth = months.value[1];
		if (firstMonth && secondMonth) {
			firstMonth.currentDate = firstMonth.currentDate.subtract(1, 'month');
			secondMonth.currentDate = firstMonth.currentDate.add(1, 'month'); // Keep right calendar one month ahead
		}
	}
};

const nextMonth = () => {
	if (props.layout === 'vertical') {
		// For vertical layout, shift all months forward by 1
		displayMonths.value.forEach((month, index) => {
			month.currentDate = month.currentDate.add(1, 'month');
		});
	} else {
		// ✅ Move both calendars forward together
		const firstMonth = months.value[0];
		const secondMonth = months.value[1];
		if (firstMonth && secondMonth) {
			firstMonth.currentDate = firstMonth.currentDate.add(1, 'month');
			secondMonth.currentDate = firstMonth.currentDate.add(1, 'month'); // Keep right calendar one month ahead
		}
	}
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
		
		// Emit individual date selection for check-in
		emit('date-select', { 
			type: 'checkin', 
			date: date,
			isComplete: false 
		});
		
	} else if (selectedRange.value.start === date && !selectedRange.value.end) {
		// ✅ If clicking the same start date twice, set end date to next day
		const nextDay = clickedDate.add(1, 'day').format('YYYY-MM-DD');
		selectedRange.value.end = nextDay;
		
		// Emit individual date selection for check-out
		emit('date-select', { 
			type: 'checkout', 
			date: nextDay,
			isComplete: true 
		});
		
		// ✅ Emit submit event but don't close dropdown
		emit('submit', selectedRange.value);
		// Remove auto-close: emit('update:isVisible', false);
	} else {
		// ✅ If selecting an end date, update it normally
		if (clickedDate.isAfter(selectedRange.value.start)) {
			selectedRange.value.end = date;
		} else {
			// ✅ If clicked before the start date, swap them
			selectedRange.value = { start: date, end: selectedRange.value.start };
		}

		// Emit individual date selection for check-out
		emit('date-select', { 
			type: 'checkout', 
			date: selectedRange.value.end || date,
			isComplete: true 
		});

		// ✅ Emit the submit event but don't close dropdown
		emit('submit', selectedRange.value);
		// Remove auto-close: emit('update:isVisible', false);
	}
};


// ✅ Ensure selected dates only appear in the correct calendar
const isSelected = (date: string, index: number) => {
	if (!selectedRange.value.start && !selectedRange.value.end) return false;

	const isStart = date === selectedRange.value.start;
	const isEnd = date === selectedRange.value.end;

	// ✅ Only allow selection styling in the active month
	const month = displayMonths.value[index];
	const isInCurrentMonth = month && dayjs(date).month() === month.currentDate.month();

	return (isStart || isEnd) && isInCurrentMonth;
};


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
	
	&.vertical {
		height: 100%;
		overflow-y: auto;
		padding: 0;
		
		// Hide scrollbar for cleaner appearance
		&::-webkit-scrollbar {
			display: none;
		}
		-ms-overflow-style: none;  /* IE and Edge */
		scrollbar-width: none;  /* Firefox */
		
		.calendars {
			height: 100%;
			flex-direction: column;
			gap: 24px;
			
			.calendar {
				margin-bottom: 8px;
				// min-height: 320px;
				// border: 1px solid red;
				border-radius: 0;
				
				&:last-child {
					margin-bottom: 0;
				}
				
				&:not(:last-child) {
					padding-bottom: 24px;
				}
			}
		}
	}
}

.calendars {
	display: flex;
	gap: 12px;
	flex: 1;
}

.calendar {
	flex: 1;	
	padding: 16px 8px;
	border-radius: 12px;
	background: transparent;
	
	// Responsive padding for vertical layout
	.vertical & {
		padding: clamp(12px, 3vw, 16px) clamp(4px, 1vw, 8px);
	}
}
.header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	font-weight: 600;
	font-size: 16px;
	color: var(--neutral-900);
	padding: 8px 4px 20px;

	.nav-arrow {
		cursor: pointer;
		width: 32px;
		height: 32px;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 8px;
		transition: all 0.2s ease;
		font-size: 18px;
		color: var(--neutral-600);

		&:hover {
			background-color: var(--neutral-100);
			color: var(--neutral-900);
		}
	}
	
	// Vertical layout adjustments
	.vertical & {
		justify-content: flex-start;
		
		.nav-arrow {
			display: none;
		}
	}
}
.days-grid {
	display: grid;
	grid-template-columns: repeat(7, 1fr);
	gap: 0;
	
	// Responsive gap for vertical layout
	.vertical & {
		gap: clamp(4px, 1.5vw, 8px);
	}
}
.price {
	position: absolute;
	bottom: 5px;
	font-size: 0.8rem;
	color: green;
}

.disabled {
	color: var(--neutral-400);
	pointer-events: none;
	opacity: 0.5;
}

.today {
	background-color: rgba(3, 143, 163, 0.2); /* Highlight today's date */
	color: black;
	border-radius: 50%;
}

.selected.today {
	background-color: var(--neutral-900) !important;
	color: white !important;
	
	span {
		color: white !important;
	}
}

.selected {
	background: var(--neutral-900) !important;
	color: white !important;
	position: relative;
	z-index: 10;
	border-radius: 50%;
	
	span {
		color: white !important;
	}
}

.in-range {
	background-color: var(--primary-100) !important;
	color: var(--primary-700) !important;
	transition: all 0.3s ease-out;
	border-radius: 0;
	z-index: 1;
	position: relative;
	
	&:hover {
		background-color: var(--primary-200) !important;
	}
}

.range-end {
	background-color: var(--neutral-900) !important;
	color: white !important;
	border-radius: 50%;
	transition: all 0.3s ease-out;
	position: relative;
	z-index: 10;
	
	span {
		color: white !important;
	}
}

/* Remove hover effects from selected dates - they should remain static */
.selected:hover {
	background: var(--neutral-900) !important;
	color: white !important;
	
	span {
		color: white !important;
	}
}

.range-end:hover {
	background-color: var(--neutral-900) !important;
	color: white !important;
	
	span {
		color: white !important;
	}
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
	padding: 0 0 12px;
	text-align: center;
	font-size: 12px;
	font-weight: 500;
	color: var(--neutral-600);
	
	span {
		padding: 8px 4px;
		height: 48px;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	
	// Responsive sizing for vertical layout
	.vertical & {
		padding: 0 0 12px;
		
		span {
			height: clamp(32px, 8vw, 60px);
			font-size: clamp(12px, 3vw, 14px);
			padding: 6px 3px;
			width: clamp(40px, 10vw, 90px);
			margin: 3px auto;
		}
	}
}

.day {
	position: relative;
	padding: 0;
	text-align: center;
	cursor: pointer;
	border-radius: 50%;
	width: 48px;
	height: 48px;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 16px;
	font-weight: 500;
	color: var(--neutral-900);
	transition: all 0.2s ease;
	margin: 2px auto;
	touch-action: manipulation;
	-webkit-tap-highlight-color: transparent;
	
	&:hover:not(.disabled):not(.selected):not(.range-end) {
		background-color: var(--neutral-100);
	}
	
	&:active:not(.disabled):not(.placeholder) {
		transform: scale(0.95);
		background-color: var(--neutral-200);
	}
	
	span {
		position: relative;
		z-index: 2;
		pointer-events: none;
	}
	
	// Responsive sizing for vertical layout
	.vertical & {
		width: clamp(40px, 10vw, 90px);
		height: clamp(40px, 10vw, 90px);
		font-size: clamp(14px, 3.5vw, 18px);
		margin: 3px auto;
	}
}

/* ✅ Ensure Placeholder Days Don't Show Text */
.day:empty {
	visibility: hidden;
}

.placeholder {
	visibility: hidden;
	pointer-events: none;
}
</style>
