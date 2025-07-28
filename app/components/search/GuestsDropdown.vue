<template>
	<div class="guests-content">
		<div class="groups">
			<div class="group">
				<div class="group-header">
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
			</div>

			<div :class="['group', { childrens: children.length >= 1 }]">
				<div class="group-header">
					<p>Children</p>

					<div :class="['children']">
						<div class="counter">
							<div :class="['minus-icon', { disabled: children.length <= 0 }]" @click="decrease('children')">
								<Icon name="icons:minus" size="16" mode="svg" />
							</div>

							<span class="count">{{ children.length }}</span>

							<div class="plus-icon" @click="increase('children')">
								<Icon name="icons:plus" size="16" mode="svg" />
							</div>
						</div>
					</div>
				</div>

				<div v-if="children.length >= 1" :class="['children-dropdowns', { mt: children.length >= 1 }]">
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
		</div>
	</div>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue';
import type { ChildrenAge, PassengersType } from '~/types/search';

const props = defineProps<{
	passengers: PassengersType;
}>();

const emit = defineEmits<{
	'update:passengers': [passengers: PassengersType];
}>();

const passengers = computed({
	get: () => props.passengers,
	set: (newVal) => emit('update:passengers', newVal),
});

const children = computed({
	get: () => passengers.value.children,
	set: (newChildren) => {
		passengers.value = { ...passengers.value, children: newChildren };
	},
});

const childrenAges = computed({
	get: () => children.value.map((child: ChildrenAge) => child.age),
	set: (newAges) => {
		// Ensure that changes are applied reactively
		passengers.value = {
			...passengers.value,
			children: newAges.map((age: number) => ({ age })),
		};
	},
});

const childAgeOptions = computed(() => Array.from({ length: 16 }, (_, i) => i + 2));

const adults = computed(() => passengers.value.adults);

const increase = (type: string) => {
	if (type === 'children') {
		passengers.value = {
			...passengers.value,
			children: [...passengers.value.children, { age: 2 }], // Default new child age to 2
		};
	} else if (type === 'adults') {
		passengers.value = { ...passengers.value, adults: passengers.value.adults + 1 };
	}
};

const decrease = (type: string) => {
	if (type === 'children' && passengers.value.children.length > 0) {
		passengers.value = {
			...passengers.value,
			children: passengers.value.children.slice(0, -1), // Remove last child
		};
	} else if (type === 'adults' && passengers.value.adults > 1) {
		passengers.value = { ...passengers.value, adults: passengers.value.adults - 1 };
	}
};
</script>

<style lang="scss" scoped>
.guests-content {
	height: auto;
	user-select: none;
	-webkit-user-select: none;
	-moz-user-select: none;
	-ms-user-select: none;
	-webkit-tap-highlight-color: transparent;

	.groups {
		display: flex;
		flex-direction: column;
		transition: all 0.3s ease-out;
		padding: 16px 12px;

		@media (max-width: $br-tablet) {
			padding: 0;
		}

		.group {
			display: flex;
			align-items: center;
			justify-content: space-between;
			transition: all 0.3s ease-out;

			p {
				font-weight: 500;
				color: var(--neutral-900);
				font-size: 14px;
				margin: 0;
			}

			.group-header {
				display: flex;
				align-items: center;
				justify-content: space-between;
				width: 100%;
				height: 48px;
				padding: 8px;

				@media (max-width: $br-tablet) {
					padding: 8px 0;
				}
			}

			.counter {
				display: flex;
				align-items: center;
				gap: 12px;

				.disabled {
					pointer-events: none;
					opacity: 0.5;
				}

				.minus-icon,
				.plus-icon {
					width: 28px;
					height: 28px;
					background-color: var(--white);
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
				gap: 8px;
				flex-direction: column;
				align-items: flex-end;
				justify-content: flex-start;
				width: 100%;
			}

			.children-dropdowns {
				display: flex;
				flex-direction: column;
				align-items: flex-end;
				justify-content: flex-start;
				gap: 8px;
				width: 100%;
			}

			.mt {
				margin-top: 12px;
			}

			.child-age-dropdown {
				display: flex;
				align-items: center;
				justify-content: flex-end;
				gap: 40px;
				font-size: 12px;
				color: var(--neutral-600);
				// margin-top: 8px;
				width: 100%;
				height: 40px;

				label {
					font-size: 12px;
					color: var(--neutral-600);
					white-space: nowrap;
				}

				select {
					appearance: none;
					-webkit-appearance: none;
					-moz-appearance: none;
					border: 1px solid var(--neutral-300);
					outline: 0;
					padding: 8px 12px;
					border-radius: 8px;
					cursor: pointer;
					width: 114px;
					height: 32px;
					font-size: 12px;
					background-color: var(--white);
					background-image: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="black"><path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 011.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd"/></svg>');
					background-repeat: no-repeat;
					background-position: right 8px center;
					background-size: 12px;
					transition: border-color 0.2s ease;

					&:hover {
						border-color: var(--neutral-400);
					}

					&:focus {
						border-color: var(--primary-500);
						box-shadow: 0 0 0 2px rgba(var(--primary-500-rgb), 0.1);
					}
				}
			}
		}

		.childrens {
			align-items: flex-start;
			display: flex;
			flex-direction: column;
			align-items: flex-start;
			justify-content: flex-start;

			// Ensure the label stays centered vertically when no children are shown
		}
	}
}
</style>
