<template>
	<div class="input-wrapper">
		<label v-if="label" class="input-label">{{ label }}</label>

		<div class="input-container">
			<input
				:type="showPassword ? 'text' : type"
				:placeholder="placeholder"
				v-model="localValue"
				@input="handleInput"
				@blur="touched = true"
				class="input"
				:class="{ 'input-error': touched && passwordValidation }"
			/>

			<button v-if="type === 'password'" type="button" class="toggle-password" @click="togglePassword">
				<Icon :name="showPassword ? 'icons:eye-open' : 'icons:eye-close'" size="20" />
			</button>
		</div>

		<p v-if="touched && passwordValidation" class="error-text">{{ passwordValidation }}</p>
	</div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';

const props = defineProps<{
	modelValue: string;
	label?: string;
	type?: 'text' | 'password';
	placeholder?: string;
}>();

const emit = defineEmits(['update:modelValue', 'validation']);

const localValue = ref(props.modelValue);
const touched = ref(false);
const showPassword = ref(false);

const togglePassword = () => {
	showPassword.value = !showPassword.value;
};

// ✅ Password Validation
const passwordValidation = computed(() => {
	if (props.type !== 'password') return '';

	const password = localValue.value;

	if (!password) return 'Password is required.';
	if (password.length < 8) return 'Password must be at least 8 characters.';
	if (!/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter.';
	if (!/[a-z]/.test(password)) return 'Password must contain at least one lowercase letter.';
	if (!/\d/.test(password)) return 'Password must contain at least one number.';
	if (!/[@$!%*?&]/.test(password)) return 'Password must contain at least one special character (@$!%*?&).';

	return ''; // ✅ No errors, password is valid
});

// ✅ Emit updates & validation status
const handleInput = () => {
	touched.value = true;
	emit('update:modelValue', localValue.value);
	// emit('validation', !passwordValidation.value);
};

// ✅ Sync localValue with modelValue
watch(
	() => props.modelValue,
	(newValue) => {
		localValue.value = newValue;
	}
);
</script>

<style scoped>
.input-wrapper {
	display: flex;
	flex-direction: column;
	gap: 5px;
}

.input-label {
	font-size: 14px;
	color: var(--neutral-900);
}

.input-container {
	position: relative;
	display: flex;
	align-items: center;
}

.input {
	width: 100%;
	padding: 10px;
	border: 1px solid var(--neutral-300);
	box-shadow: 0px 1px 2px rgba(0, 0, 0, 0.05);
	border-radius: 10px;
	font-size: 14px;

	&:focus {
		outline: 0;

		background-color: var(--neutral-100);
		border: 1px solid transparent;
		box-shadow:
			0px 0px 0px 2px #070c10,
			0px 1px 2px 0px rgba(0, 0, 0, 0.05);
	}
}

.input-error {
	border-color: red !important;
}

.toggle-password {
	position: absolute;
	right: 10px;
	background: none;
	border: none;
	cursor: pointer;
}

.error-text {
	color: red;
	font-size: 12px;
}
</style>
