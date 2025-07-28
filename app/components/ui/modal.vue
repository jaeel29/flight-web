<template>

		<Teleport to="body">
			<Transition name="modal-overlay" appear>
				<div v-if="isOpen" class="modal-overlay" @click="closeModal">
					<Transition name="modal-slide" appear mode="out-in">
						<div
							v-if="isOpen"
							ref="modalRef"
							class="modal-content"
							@click.stop
						>
							<slot />
						</div>
					</Transition>
				</div>
			</Transition>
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
	height: 100vh;
	height: 100dvh; /* Dynamic viewport height for mobile browsers */
	background: rgba(0, 0, 0, 0.6);
	display: flex;
	align-items: flex-end;
	justify-content: center;
	z-index: 1000;
	backdrop-filter: blur(2px);
	padding: 0;
	padding-bottom: env(safe-area-inset-bottom, 0); /* Safe area for mobile browsers */

	@media (min-width: 768px) {
		align-items: center;
		padding: 20px;
		padding-bottom: max(20px, env(safe-area-inset-bottom, 0));
	}
}

/* Modal Content */
.modal-content {
	background: white;
	border-radius: 24px;
	overflow: hidden;
	position: relative;
	max-height: calc(100vh - 40px);
	max-height: calc(100dvh - 40px); /* Dynamic viewport height for mobile browsers */
	width: 100%;
	max-width: 100vw;
	box-shadow:
			0px 100px 110px 0px rgba(35, 36, 41, 0.04),
			0px 41.778px 45.955px 0px rgba(35, 36, 41, 0.06),
			0px 22.336px 24.57px 0px rgba(35, 36, 41, 0.08),
			0px 12.522px 13.774px 0px rgba(35, 36, 41, 0.09),
			0px 6.65px 7.315px 0px rgba(35, 36, 41, 0.11),
			0px 2.767px 3.044px 0px rgba(35, 36, 41, 0.15);

			/* Hide scrollbar */
	scrollbar-width: none; /* Firefox */
	-ms-overflow-style: none; /* Internet Explorer 10+ */

	&::-webkit-scrollbar { /* WebKit */
		display: none;
	}

	@media (max-width: 767px) {
		border-radius: 24px 24px 0 0;
		max-height: calc(100vh - env(safe-area-inset-bottom, 20px));
		max-height: calc(100dvh - env(safe-area-inset-bottom, 20px));
		margin-bottom: env(safe-area-inset-bottom, 0);
	}

	@media (min-width: 768px) {
		max-width: 90vw;
		max-height: calc(100vh - 40px);
		max-height: calc(100dvh - 40px);
	}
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

/* Modal Overlay Transitions */
.modal-overlay-enter-active,
.modal-overlay-leave-active {
	transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.modal-overlay-enter-from,
.modal-overlay-leave-to {
	opacity: 0;
}

/* Modal Content Slide Transitions */
.modal-slide-enter-active {
	transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.modal-slide-leave-active {
	transition: all 0.3s cubic-bezier(0.55, 0.06, 0.68, 0.19);
}

.modal-slide-enter-from {
	transform: translateY(100%);
	opacity: 0;
}

.modal-slide-leave-to {
	transform: translateY(100%);
	opacity: 0;
}

/* Desktop transitions - slide from center */
@media (min-width: 768px) {
	.modal-slide-enter-from {
		transform: translateY(30px) scale(0.95);
		opacity: 0;
	}

	.modal-slide-leave-to {
		transform: translateY(30px) scale(0.95);
		opacity: 0;
	}
}
</style>
