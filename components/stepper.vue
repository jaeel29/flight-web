<template>
	<div class="stepper">
		<div
			v-for="(step, index) in steps"
			:key="index"
			class="step"
			:class="{ active: currentStep === index + 1, completed: currentStep > index + 1 }"
		>
			<div class="icon">
				<Icon v-if="currentStep <= index + 1" :name="`icons:${step.icon}`" size="22" mode="svg" />
				<Icon v-else name="mdi:check" size="20" mode="svg" />
			</div>

			<p>{{ step.label }}</p>
			<div v-if="index < steps.length - 1" class="line" />
		</div>
	</div>
</template>

<script setup lang="ts">
defineProps<{
	currentStep: number;
	steps: { label: string; icon: string }[];
}>();
</script>

<style scoped lang="scss">
.stepper {
	display: flex;
	align-items: center;
	gap: 60px;
}

.step {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 8px;
	position: relative;

	p {
		font-size: 12px;
		min-width: 80px;
		text-align: center;
		color: var(--neutral-600);
	}

	.icon {
		background: var(--neutral-200);
		width: 40px;
		height: 40px;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
	}
}

.step.active {
	.icon {
		background-color: black;
		color: white;

		&:deep(svg path) {
			stroke: white;
		}
	}

	p {
		color: black;
		font-weight: 500;
	}
}

.step.completed {
	.icon {
		background-color: #009e00;
		color: white;
	}

	p {
		color: #009e00;
		font-weight: 500;
	}

	.line {
		background: #009e00;
	}

	&:has(+ .step:not(.completed)) {
		.line {
			background: linear-gradient(to right, #009e00, black);
		}
	}
}

.line {
	position: absolute;
	width: 100px;
	height: 1.5px;
	background: #ddd;
	top: 20px;
	left: 60px;
	transform: translateY(-50%);
}
</style>
