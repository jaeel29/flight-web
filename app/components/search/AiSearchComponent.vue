<template>
	<!-- AI Search Button -->
	<div class="ai-search-container" @click.stop="toggleAiSearch">
		<div class="ai-search-button" :class="{ expanded: aiSearchExpanded }">
			<!-- Collapsed state - button trigger -->
			<div class="ai-search-trigger" @click="toggleAiSearch" :class="{ hidden: aiSearchExpanded }">
				<div class="icon-container">
					<Icon name="icons:ai" size="20" mode="svg" />
				</div>
				<span>Search with AI</span>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { ref, nextTick } from 'vue';

// Define props if needed (for communication with parent)
// Currently no props needed - component is self-contained

// Define emits for communication with parent
const emit = defineEmits<{
	search: [searchData: any]; // Emit when AI search should trigger main search
}>();

// AI search state
const aiSearchExpanded = ref(false);
const aiSearchPrompt = ref('');
const aiSearchLoading = ref(false);

// Template ref for textarea
const aiTextarea = ref<HTMLTextAreaElement | null>(null);

// AI search functions
const toggleAiSearch = () => {
	aiSearchExpanded.value = !aiSearchExpanded.value;
	if (!aiSearchExpanded.value) {
		aiSearchPrompt.value = '';
	} else {
		// Auto-focus the textarea when expanded
		nextTick(() => {
			aiTextarea.value?.focus();
		});
	}
};

const handleAiSearch = async () => {
	if (!aiSearchPrompt.value.trim()) return;

	aiSearchLoading.value = true;

	try {
		// For now, just trigger the regular search with a basic fallback
		// In a real implementation, you would parse the AI prompt and extract search parameters
		console.log('AI Search prompt:', aiSearchPrompt.value);

		// Emit search event to parent component
		emit('search', {
			prompt: aiSearchPrompt.value,
			// Add any extracted search parameters here
		});

		// Close the AI search after successful search
		aiSearchExpanded.value = false;
		aiSearchPrompt.value = '';
	} catch (error) {
		console.error('AI search error:', error);
	} finally {
		aiSearchLoading.value = false;
	}
};

const useAiExample = (example: string) => {
	aiSearchPrompt.value = example;
	// Focus the textarea after setting the example
	nextTick(() => {
		aiTextarea.value?.focus();
	});
};

// AI search examples
const aiSearchExamples = ref([
	'Find me a romantic beachfront hotel in Bali with spa services for 3 nights in August',
	'Looking for a family-friendly hotel in Paris near the Eiffel Tower for next weekend',
	'Need a luxury hotel in Tokyo with great city views and a pool for 5 nights',
	'Search for budget hotels in New York with good public transport access',
]);
</script>

<style scoped lang="scss">
/* ===================================
   AI SEARCH COMPONENT
   =================================== */

.ai-search-container {
	display: flex;
	flex-direction: column;
	align-items: center;
	max-width: 600px;
	width: 100%;
	margin-top: 24px;

	/* AI search button - morphs between collapsed and expanded states */
	.ai-search-button {
		position: relative;
		cursor: pointer;
		// overflow: hidden;

		/* Default collapsed dimensions */

		/* Smooth transitions for all properties */
		transition:
			width 0.5s cubic-bezier(0.34, 1.56, 0.64, 1),
			height 0.5s cubic-bezier(0.34, 1.56, 0.64, 1),
			border-radius 0.5s cubic-bezier(0.34, 1.56, 0.64, 1),
			background 0.5s cubic-bezier(0.34, 1.56, 0.64, 1),
			box-shadow 0.5s cubic-bezier(0.34, 1.56, 0.64, 1),
			transform 0.3s ease,
			padding 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
			box-shadow: 0 8px 24px rgba(3, 143, 163, 0.35);

		&:hover:not(.expanded) {
			transform: translateY(-2px);
		}

		/* Expanded state - smooth morphing */
		&.expanded {
			width: 100%;
			max-width: 600px;
			height: auto;
			min-height: 200px;
			border-radius: 24px;
			background: var(--white);
			box-shadow:
				0 12px 40px rgba(0, 0, 0, 0.15),
				0 0 0 1px rgba(3, 143, 163, 0.1);

			@media (max-width: $br-tablet-lg) {
				max-width: 95%;
				padding: 20px;
				border-radius: 20px;
				min-height: 180px;
			}

			@media (max-width: $br-mobile) {
				padding: 16px;
				border-radius: 18px;
				min-height: 160px;
			}
		}

		/* Collapsed state trigger */
		.ai-search-trigger {
			display: flex;
			align-items: center;
			gap: 10px;
			background: var(--white);
			border-radius: 190px;
			font-size: 15px;
			font-weight: 500;
			white-space: nowrap;
			padding: 8px 20px 8px 8px;

			/* Smooth fade out */
			opacity: 1;
			transition: opacity 0.3s ease;

			.icon-container {
				display: flex;
				align-items: center;
				justify-content: center;
				width: 36px;
				height: 36px;

				background: radial-gradient(
					116.12% 370.61% at -16.12% 12.5%,
					#a664ff 10.5%,
					#d164ff 38.54%,
					#fa6d98 76.34%,
					#fab66d 100%
				);
				box-shadow: 0px 0.661051px 1.3221px rgba(31, 41, 55, 0.08);
				border-radius: 23.7979px;

				:deep(svg) {
					color: var(--white);
				}
			}

			span {
				color: var(--neutral-700);
				font-family: 'Onest', sans-serif;
				font-size: 16px;
				font-feature-settings: normal;

				background:
					radial-gradient(116.12% 370.61% at -16.12% 12.5%, #a664ff 10.5%, #d164ff 38.54%, #fa6d98 76.34%, #fab66d 100%)
						/* warning: gradient uses a rotation that is not supported by CSS and may not behave as expected */,
					#000000;
				-webkit-background-clip: text;
				-webkit-text-fill-color: transparent;
				background-clip: text;
				text-fill-color: transparent;

			}

			&.hidden {
				opacity: 0;
				pointer-events: none;
			}

			@media (max-width: $br-mobile) {
				font-size: 14px;
				gap: 8px;
			}
		}

		/* Expanded state content */
		.ai-search-expanded-content {
			position: relative;
			width: 100%;
			height: auto;
			padding: 24px;

			/* Smooth fade in */
			opacity: 0;
			transform: scale(0.9);
			transition:
				opacity 0.4s ease 0.2s,
				transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) 0.2s;
			pointer-events: none;

			&.visible {
				opacity: 1;
				transform: scale(1);
				pointer-events: all;
			}

			/* Header with title and close button */
			.ai-search-header {
				display: flex;
				align-items: center;
				justify-content: space-between;
				margin-bottom: 20px;
				padding-bottom: 16px;
				border-bottom: 1px solid var(--neutral-200);

				.ai-search-title {
					display: flex;
					align-items: center;
					gap: 8px;
					color: var(--neutral-700);
					font-size: 16px;
					font-weight: 500;

					:deep(svg) {
						color: var(--primary-500);
					}
				}

				.ai-search-close {
					background: none;
					border: none;
					padding: 6px;
					cursor: pointer;
					border-radius: 8px;
					transition: all 0.2s ease;
					display: flex;
					align-items: center;
					justify-content: center;

					&:hover {
						background: var(--neutral-100);
					}

					:deep(svg) {
						color: var(--neutral-600);
					}
				}
			}

			/* Input container with textarea and actions */
			.ai-search-input-container {
				margin-bottom: 20px;

				.ai-search-textarea {
					width: 100%;
					border: 1px solid var(--neutral-200);
					border-radius: 12px;
					padding: 16px;
					font-size: 14px;
					font-family: inherit;
					line-height: 1.6;
					resize: vertical;
					min-height: 80px;
					outline: none;
					transition: all 0.2s ease;
					box-sizing: border-box;
					background: var(--white);
					margin-bottom: 12px;

					&:focus {
						border-color: var(--primary-500);
						box-shadow: 0 0 0 3px var(--primary-100);
					}

					&::placeholder {
						color: var(--neutral-500);
					}

					@media (max-width: $br-tablet-lg) {
						font-size: 16px; /* Prevent zoom on iOS */
					}
				}

				.ai-search-actions {
					display: flex;
					align-items: center;
					justify-content: space-between;
					gap: 12px;

					.ai-search-tools {
						display: flex;
						align-items: center;
						gap: 8px;

						.ai-tool-button {
							display: flex;
							align-items: center;
							justify-content: center;
							width: 32px;
							height: 32px;
							border: 1px solid var(--neutral-300);
							border-radius: 8px;
							background: var(--white);
							cursor: pointer;
							transition: all 0.2s ease;

							&:hover {
								background: var(--neutral-50);
								border-color: var(--neutral-400);
							}

							:deep(svg) {
								color: var(--neutral-600);
							}
						}
					}

					.ai-search-main-actions {
						display: flex;
						align-items: center;
						gap: 12px;

						.ai-search-submit {
							display: flex;
							align-items: center;
							gap: 8px;
							padding: 10px 16px;
							background: var(--primary-500);
							color: var(--white);
							border: none;
							border-radius: 8px;
							font-size: 14px;
							font-weight: 500;
							cursor: pointer;
							transition: all 0.2s ease;

							&:hover:not(:disabled) {
								background: var(--primary-600);
							}

							&:disabled {
								opacity: 0.5;
								cursor: not-allowed;
							}

							&.loading {
								background: var(--primary-600);
							}

							:deep(svg) {
								color: var(--white);
							}

							@media (max-width: $br-mobile) {
								padding: 8px 12px;
								font-size: 13px;
							}
						}

						.ai-model-selector {
							display: flex;
							align-items: center;
							gap: 4px;
							padding: 8px 12px;
							border: 1px solid var(--neutral-300);
							border-radius: 8px;
							background: var(--white);
							cursor: pointer;
							transition: all 0.2s ease;

							&:hover {
								background: var(--neutral-50);
								border-color: var(--neutral-400);
							}

							.ai-model-name {
								font-size: 13px;
								color: var(--neutral-700);
								font-weight: 500;
							}

							:deep(svg) {
								color: var(--neutral-600);
							}
						}

						.ai-send-button {
							display: flex;
							align-items: center;
							justify-content: center;
							width: 36px;
							height: 36px;
							background: var(--orange-500);
							color: var(--white);
							border: none;
							border-radius: 8px;
							cursor: pointer;
							transition: all 0.2s ease;

							&:hover:not(:disabled) {
								background: var(--orange-600);
								transform: translateY(-1px);
							}

							&:disabled {
								opacity: 0.5;
								cursor: not-allowed;
								transform: none;
							}

							:deep(svg) {
								color: var(--white);
							}
						}
					}
				}
			}
		}
	}
}

/* Examples section */
.ai-search-examples {
	.examples-title {
		font-size: 13px;
		color: var(--neutral-600);
		margin-bottom: 12px;
		font-weight: 500;
	}

	.examples-grid {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;

		.example-chip {
			padding: 8px 12px;
			background: var(--neutral-100);
			border: 1px solid var(--neutral-200);
			border-radius: 20px;
			font-size: 12px;
			color: var(--neutral-700);
			cursor: pointer;
			transition: all 0.2s ease;
			white-space: nowrap;
			max-width: 200px;
			overflow: hidden;
			text-overflow: ellipsis;

			&:hover {
				background: var(--primary-100);
				border-color: var(--primary-300);
				color: var(--primary-700);
			}

			@media (max-width: $br-mobile) {
				font-size: 11px;
				padding: 6px 10px;
				max-width: 150px;
			}
		}
	}
}
</style>
