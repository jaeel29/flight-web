<template>
	<div class="passengers-wrapper">
		<div class="groups">
			<div class="group">
				<p>Adults</p>

				<div class="counter">
					<div :class="['minus-icon', { disabled: adults <= 1 }]" @click="decrease('adults')">
						<Icon name="icons:minus" size="16" mode="svg" />
					</div>

					<span class="count">{{ adults }}</span>

					<div class="plus-icon" @click="increase('adults')">
						<Icon name="icons:plus" size="16" mode="svg" />
					</div>
				</div>
			</div>

			<div :class="['group', { childrens: children.length >= 1 }]">
				<p>Children</p>

				<div :class="['children', { mb: children.length >= 1 }]">
					<div class="counter">
						<div :class="['minus-icon', { disabled: children.length <= 0 }]" @click="decrease('children')">
							<Icon name="icons:minus" size="16" mode="svg" />
						</div>

						<span class="count">{{ children.length }}</span>

						<div class="plus-icon" @click="increase('children')">
							<Icon name="icons:plus" size="16" mode="svg" />
						</div>
					</div>

					<!-- Dynamically generate dropdowns based on the number of children -->
					<div v-for="(child, index) in children" :key="index" class="child-age-dropdown">
						<label>Child {{ index + 1 }}</label>
						<select v-model="childrenAges[index]">
							<option v-for="age in childAgeOptions" :key="age" :value="age">
								{{ age }}
							</option>
						</select>
					</div>
				</div>
			</div>

			<div class="group">
				<p>Infants On Lap</p>

				<div class="counter">
					<div :class="['minus-icon', { disabled: infantsOnLap <= 0 }]" @click="decrease('infantsOnLap')">
						<Icon name="icons:minus" size="16" mode="svg" />
					</div>

					<span class="count">{{ infantsOnLap }}</span>

					<div class="plus-icon" @click="increase('infantsOnLap')">
						<Icon name="icons:plus" size="16" mode="svg" />
					</div>
				</div>
			</div>

			<div class="group">
				<p>Students</p>

				<div class="counter">
					<div :class="['minus-icon', { disabled: students <= 0 }]" @click="decrease('students')">
						<Icon name="icons:minus" size="16" mode="svg" />
					</div>

					<span class="count">{{ students }}</span>

					<div class="plus-icon" @click="increase('students')">
						<Icon name="icons:plus" size="16" mode="svg" />
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue';

const props = defineProps(['modelValue']);
const emit = defineEmits(['update:modelValue']);

const passengers = computed({
	get: () => props.modelValue,
	set: (newVal) => emit('update:modelValue', newVal),
});

const children = computed({
	get: () => passengers.value.children,
	set: (newChildren) => {
		passengers.value = { ...passengers.value, children: newChildren };
	},
});

const childrenAges = computed({
	get: () => children.value.map((child) => child.age),
	set: (newAges) => {
		// Ensure that changes are applied reactively
		passengers.value = {
			...passengers.value,
			children: newAges.map((age) => ({ age })),
		};
	},
});

const childAgeOptions = computed(() => Array.from({ length: 16 }, (_, i) => i + 2));

const adults = computed(() => passengers.value.adults);
const infantsOnLap = computed(() => passengers.value.infantsOnLap);
const students = computed(() => passengers.value.students);

const increase = (type: string) => {
	if (type === 'children') {
		passengers.value = {
			...passengers.value,
			children: [...passengers.value.children, { age: 2 }], // Default new child age to 2
		};
	} else {
		passengers.value = { ...passengers.value, [type]: passengers.value[type] + 1 };
	}
};

const decrease = (type: string) => {
	if (type === 'children' && passengers.value.children.length > 0) {
		passengers.value = {
			...passengers.value,
			children: passengers.value.children.slice(0, -1), // Remove last child
		};
	} else if (passengers.value[type] > 0) {
		passengers.value = { ...passengers.value, [type]: passengers.value[type] - 1 };
	}
};
</script>

<style lang="scss" scoped>
.passengers-wrapper {
	padding: 20px;
	min-width: 360px;
	/* min-height: 300px; */

	.groups {
		display: flex;
		flex-direction: column;
		transition: all 0.3 ease-out;
		/* gap: 8px; */

		.group {
			display: flex;
			align-items: center;
			justify-content: space-between;
			min-height: 48px;
			transition: all 0.3 ease-out;
			/* background-color: red; */

			.counter {
				display: flex;
				align-items: center;
				gap: 8px;

				.disabled {
					pointer-events: none;
					opacity: 0.5;
				}

				.minus-icon,
				.plus-icon {
					width: 28px;
					height: 28px;
					background-color: var(--base-white);
					border: 1px solid var(--neutral-300);
					border-radius: 50%;
					display: flex;
					align-items: center;
					justify-content: center;
					cursor: pointer;
					transition: all 0.2s ease-out;

					:deep(svg) {
						transition: all 0.2s ease-out;
					}

					&:hover :deep(svg) {
						transform: scale(1.1);
					}
				}

				.count {
					font-size: 16px;
					font-weight: 500;
					color: var(--neutral-900);
					min-width: 32px;
					display: flex;
					align-items: center;
					justify-content: center;
				}
			}

			.children {
				display: flex;
				gap: 12px;
				flex-direction: column;
				align-items: flex-end;
				justify-content: flex-start;
			}

			.children.mb {
				margin-bottom: 16px;
				/* border: 1px solid red; */
			}

			.child-age-dropdown {
				display: flex;
				align-items: center;
				gap: 16px;
				font-size: 14px;
				color: var(--neutral-900);

				select {
					appearance: none; /* Removes default OS styles */
					-webkit-appearance: none;
					-moz-appearance: none;

					border: 0;
					outline: 0;
					padding: 4px 8px;
					border-radius: 8px;
					border: 1px solid var(--neutral-300);
					cursor: pointer;
					width: 104px;
					height: 36px;

					/* Adds a custom arrow */
					background-image: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="black"><path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 011.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd"/></svg>');
					background-repeat: no-repeat;
					background-position: right 10px center;
					background-size: 16px;
				}

				/* border: 1px solid red; */
			}
		}

		.childrens {
			align-items: flex-start;
		}
	}
}
</style>
