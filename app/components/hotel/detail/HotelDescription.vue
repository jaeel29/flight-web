<template>
	<div class="hotel-section" id="description">
		<div v-if="hasDescription" class="description-content">
			<h2>Description</h2>
						<div class="description-text">
				<!-- Show preview or full content based on expanded state -->
				<div v-html="isExpanded ? description : descriptionPreview"></div>

				<!-- Read more/less button (only show if there's more content) -->
				<button
					v-if="hasMoreContent"
					@click="toggleExpanded"
					class="read-more-btn"
				>
					{{ isExpanded ? 'Read less' : 'Read more' }}
					<Icon :name="isExpanded ? 'lucide:chevron-up' : 'lucide:chevron-down'" size="14" mode="svg" />
				</button>
			</div>
		</div>

		<!-- Empty state for missing description -->
		<div v-else class="empty-description">
			<div class="empty-icon">
				<Icon name="lucide:info" size="48" />
			</div>
			<h3>No description available</h3>
			<p>Description for this hotel is not yet available.</p>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { computed, ref, toRefs } from 'vue';

// Props
interface Props {
	description?: string;
}

const props = defineProps<Props>();
const { description } = toRefs(props);

// Reactive state for expand/collapse
const isExpanded = ref(false);

// Check if we have a valid description
const hasDescription = computed(() => {
	return props.description && props.description.trim() !== '';
});

// Create preview and full description
const descriptionPreview = computed(() => {
	if (!hasDescription.value || !props.description) return '';

	// Remove HTML tags to count actual text length
	const cleanText = props.description.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

	// If description is short (≤250 chars), return it as is
	if (cleanText.length <= 250) {
		return props.description;
	}

	// Find a good breaking point (end of sentence) within first 250 characters
	const firstPart = cleanText.substring(0, 250);
	const lastSentenceEnd = Math.max(
		firstPart.lastIndexOf('.'),
		firstPart.lastIndexOf('!'),
		firstPart.lastIndexOf('?')
	);

	if (lastSentenceEnd > 100) {
		// Cut at sentence end and find corresponding position in original HTML
		const cutPoint = lastSentenceEnd + 1;
		const previewText = cleanText.substring(0, cutPoint).trim();

		// Find this text in the original HTML (case insensitive)
		const originalLower = props.description.toLowerCase();
		const previewLower = previewText.toLowerCase();
		const position = originalLower.indexOf(previewLower);

		if (position !== -1) {
			return props.description.substring(0, position + previewText.length);
		}
	}

	// Fallback: just use first 200 characters of clean text
	return cleanText.substring(0, 200) + '...';
});

const hasMoreContent = computed(() => {
	if (!hasDescription.value || !props.description) return false;
	const cleanText = props.description.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
	const previewClean = descriptionPreview.value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
	return cleanText.length > previewClean.length;
});

// Toggle expanded state
const toggleExpanded = () => {
	isExpanded.value = !isExpanded.value;
};
</script>

<style scoped lang="scss">
.hotel-section {
	max-width: 1000px;
	margin: 0 auto;
	padding: 0 16px;
	
	@media (min-width: $br-tablet-sm) {
		padding: 0 24px;
	}
	
	@media (min-width: $br-desktop) {
		padding: 0;
	}

	h2 {
		font-family: var(--font-libre);
		font-size: 24px;
		color: var(--headline-color);
		margin-bottom: 24px;
		font-weight: 600;
		
		@media (max-width: $br-mobile) {
			font-size: 20px;
			margin-bottom: 20px;
		}
	}
}

.description-content {
	.description-text {
		font-size: 16px;
		line-height: 1.6;
		color: var(--body-color);
		margin-bottom: 16px;

		&:last-child {
			margin-bottom: 0;
		}

		// Style HTML elements within the description
		:deep(p) {
			margin-bottom: 16px;

			&:last-child {
				margin-bottom: 0;
			}
		}

		:deep(strong) {
			font-weight: 600;
			color: var(--headline-color);
		}

		:deep(br) {
			line-height: 1;
		}

				div {
			margin-bottom: 16px;

			&:last-child {
				margin-bottom: 0;
			}
		}

		.read-more-btn {
			display: flex;
			align-items: center;
			gap: 6px;
			background: none;
			border: none;
			padding: 0;
			font-size: 14px;
			font-weight: 450;
			cursor: pointer;
			transition: color 0.3s ease;
			color: var(--primary-500);
			margin-top: 16px;

			:deep(svg path) {
				stroke: var(--primary-500);
				stroke-width: 2.5px;
			}

			&:hover {
				text-decoration: underline;
			}
		}
	}
}

// Empty Description State
.empty-description {
	text-align: center;
	padding: 48px 20px;
	background: var(--neutral-50);
	border-radius: 16px;
	border: 1px solid var(--neutral-200);

	.empty-icon {
		color: var(--neutral-400);
		margin-bottom: 20px;
	}

	h3 {
		font-size: 20px;
		font-weight: 600;
		color: var(--headline-color);
		margin-bottom: 8px;
	}

	p {
		font-size: 14px;
		color: var(--body-color);
		line-height: 1.5;
		max-width: 400px;
		margin: 0 auto;
	}
}

// Mobile Styles
@media (max-width: $br-mobile) {
	.description-content {
		.description-text {
			font-size: 15px;
			margin-bottom: 14px;

			:deep(p) {
				margin-bottom: 14px;
			}

			div {
				margin-bottom: 14px;
			}

			.read-more-btn {
				margin-top: 14px;
				font-size: 13px;
			}
		}
	}

	.empty-description {
		padding: 36px 16px;

		h3 {
			font-size: 18px;
		}
	}
}

// Tablet styles for consistency
@media (min-width: $br-tablet-sm) and (max-width: $br-tablet) {
	.description-content {
		.description-text {
			font-size: 15px;
		}
	}
}
</style>