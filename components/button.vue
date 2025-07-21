<template>
	<button :class="['cta', sizeClass, variantClass]" :disabled="disabled">
		<slot>{{ label }}</slot>
	</button>
</template>

<script lang="ts" setup>
import { computed } from 'vue';

const props = defineProps<{
	label?: string;
	variant?: 'primary' | 'outline' | 'danger' | 'success';
	size?: 'small' | 'medium' | 'large';
	disabled?: boolean;
}>();

// ✅ Default to "primary" variant
const variantClass = computed(() => `cta-${props.variant || 'primary'}`);

// ✅ Default to "medium" size
const sizeClass = computed(() => `cta-${props.size || 'medium'}`);
</script>

<style lang="scss" scoped>
.cta {
	display: flex;
	justify-content: center;
	align-items: center;
	gap: 8px;
	padding: 12px;
	border-radius: 10px;
	cursor: pointer;
	font-size: 14px;
	letter-spacing: -0.06px;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	transition: all 0.3s ease-in-out;

	/* ✅ Disabled state */
	&:disabled {
		background: var(--neutral-200);
		color: var(--neutral-600);
		cursor: not-allowed;
	}
}

/* ✅ Variants */
.cta-primary {
	background: linear-gradient(180deg, #28292e 0%, #0c0d0f 100%), #ffffff;
	color: var(--white);
	border: none;

	&:hover:not(:disabled) {
		background: linear-gradient(180deg, #28292e 0%, #26292f 100%), #ffffff;
	}
}

.cta-outline {
	background: transparent;
	color: var(--neutral-900);
	border: 1px solid var(--neutral-300);

	&:hover:not(:disabled) {
		border-color: transparent;
		color: var(--neutral-800);

		box-shadow:
			0px 0px 0px 2px #070c10,
			0px 1px 2px 0px rgba(0, 0, 0, 0.05);
	}
}

.cta-danger {
	background: #ff4d4f;
	color: white;
	border: none;

	&:hover:not(:disabled) {
		background: #d9363e;
	}
}

.cta-success {
	background: #52c41a;
	color: white;
	border: none;

	&:hover:not(:disabled) {
		background: #389e0d;
	}
}

/* ✅ Sizes */
.cta-small {
	padding: 8px 12px;
	font-size: 12px;
	height: 32px;
	border-radius: 8px;
}

.cta-medium {
	padding: 10px 16px;
	font-size: 14px;
	height: 40px;
}

.cta-large {
	padding: 12px 20px;
	font-size: 16px;
	height: 48px;
}
</style>
