<template>
	<Teleport to="body">
		<div v-if="isOpen" class="modal-overlay">
			<Transition name="modal" mode="out-in">
				<div ref="modalRef" :key="isOpen ? 'open' : 'closed'" class="modal-content">
					<slot />
				</div>
			</Transition>
		</div>
	</Teleport>
</template>

<script setup lang="ts">
import { onUnmounted, ref, watch } from 'vue';
import { onClickOutside } from '@vueuse/core';

// Define props with TypeScript
interface Props {
	modelValue: boolean; // Open/close modal state
}

// Define props with default values
const props = defineProps<Props>();

// Define emits with TypeScript
const emit = defineEmits<{
	(event: 'update:modelValue', value: boolean): void;
}>();

// Reactive state
const isOpen = ref(props.modelValue);
const modalRef = ref<HTMLElement | null>(null);

// Watch for external changes
watch(
	() => props.modelValue,
	(newValue) => {
		isOpen.value = newValue;
	}
);

watch(isOpen, (newValue) => {
	if (newValue) {
		document.body.style.overflow = 'hidden';
	} else {
		document.body.style.overflow = '';
	}
});

onUnmounted(() => {
	document.body.style.overflow = '';
});

// Function to close modal
const closeModal = () => {
	isOpen.value = false;
	emit('update:modelValue', false);
};

// Click outside to close
onClickOutside(modalRef, () => {
	closeModal();
});
</script>

<style scoped>
/* Modal Overlay */
.modal-overlay {
	position: fixed;
	top: 0;
	left: 0;
	width: 100%;
	height: 100%;
	background: rgba(0, 0, 0, 0.6);
	display: flex;
	align-items: center;
	justify-content: center;
	z-index: 1000;
	backdrop-filter: blur(2px);
}

/* Modal Content */
.modal-content {
	background: white;
	border-radius: 24px;
	position: relative;
	overflow: hidden;
	box-shadow:
		0px 100px 110px 0px rgba(35, 36, 41, 0.04),
		0px 41.778px 45.955px 0px rgba(35, 36, 41, 0.06),
		0px 22.336px 24.57px 0px rgba(35, 36, 41, 0.08),
		0px 12.522px 13.774px 0px rgba(35, 36, 41, 0.09),
		0px 6.65px 7.315px 0px rgba(35, 36, 41, 0.11),
		0px 2.767px 3.044px 0px rgba(35, 36, 41, 0.15);
}

/* Close Button */
.close-btn {
	position: absolute;
	top: 10px;
	right: 10px;
	background: transparent;
	border: none;
	font-size: 20px;
	cursor: pointer;
}

/* Modal Transitions */
.modal-enter-active,
.modal-leave-active {
	transition:
		opacity 0.3s ease,
		transform 0.3s ease;
}
.modal-enter-from,
.modal-leave-to {
	opacity: 0;
	transform: translateY(-20px);
}
</style>
