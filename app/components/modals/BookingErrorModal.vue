<template>
	<Modal v-model="isOpen" content-class="booking-error-modal">
		<div class="booking-error-content">
			<div class="error-icon">
				<Icon name="lucide:alert-circle" size="48" />
			</div>
			<h3 class="error-title">Booking Failed</h3>
			<p class="error-message">
				We encountered an issue while processing your booking request. This might be due to a temporary connection problem or the room may no longer be available.
			</p>
			<div class="error-details" v-if="errorMessage">
				<p class="technical-error">Technical details: {{ errorMessage }}</p>
			</div>
			<div class="error-actions">
				<Button 
					@click="handleRefreshPage" 
					label="Refresh Page" 
					class="primary-action"
				/>
				
			</div>
		</div>
	</Modal>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import Modal from '~/components/ui/modal.vue';
import Button from '~/components/ui/button.vue';

// Define props
interface Props {
	modelValue: boolean;
	errorMessage?: string;
}

const props = defineProps<Props>();

// Define emits
const emit = defineEmits<{
	(event: 'update:modelValue', value: boolean): void;
	(event: 'refresh'): void;
}>();

// Computed property for modal state
const isOpen = computed({
	get: () => props.modelValue,
	set: (value: boolean) => emit('update:modelValue', value)
});

/**
 * Handle refresh page action
 */
const handleRefreshPage = () => {
	emit('refresh');
};

/**
 * Handle close modal action
 */
const handleClose = () => {
	emit('update:modelValue', false);
};
</script>

<style scoped lang="scss">
// Booking Error Modal Styles
:deep(.booking-error-modal) {
	max-width: 480px;
	width: calc(100vw - 32px);
	margin: 0 auto;
	
	@media (min-width: 768px) {
		width: 100%;
	}
}

.booking-error-content {
	padding: 32px 24px;
	text-align: center;
	max-width: 480px;
	margin: 0 auto;
	
	@media (min-width: 768px) {
		padding: 40px 32px;
	}
	
	.error-icon {
		color: var(--error-500, #ef4444);
		margin-bottom: 20px;
		display: flex;
		justify-content: center;
	}
	
	.error-title {
		font-family: var(--font-libre);
		font-size: 24px;
		font-weight: 600;
		color: var(--headline-color);
		margin-bottom: 16px;
		
		@media (min-width: 768px) {
			font-size: 28px;
		}
	}
	
	.error-message {
		font-size: 16px;
		line-height: 1.5;
		color: var(--body-color);
		margin-bottom: 20px;
		
		@media (min-width: 768px) {
			font-size: 18px;
			margin-bottom: 24px;
		}
	}
	
	.error-details {
		background: var(--neutral-100);
		border-radius: 8px;
		padding: 16px;
		margin-bottom: 24px;
		
		.technical-error {
			font-size: 14px;
			color: var(--body-color);
			font-family: monospace;
			word-break: break-word;
		}
	}
	
	.error-actions {
		display: flex;
		flex-direction: column;
		gap: 12px;
		
		@media (min-width: 768px) {
			flex-direction: row;
			justify-content: center;
			gap: 16px;
		}
		
		.primary-action {
			order: 1;
			
			@media (min-width: 768px) {
				order: 0;
			}
		}
		
		.secondary-action {
			order: 0;
			
			@media (min-width: 768px) {
				order: 1;
			}
		}
	}
}
</style>