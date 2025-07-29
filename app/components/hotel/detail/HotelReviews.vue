<template>
	<div class="hotel-section" id="reviews">
		<!-- Rating Header -->
		<div class="rating-header">
			<div class="rating-score-container">
				<div class="laurel-left">
					<img src="/images/spike-left.png" alt="laurel-left" class="laurel-placeholder" />
				</div>
				<div class="rating-score">
					<span class="score-number">{{ formatScore(averageRating) }}</span>
				</div>
				<div class="laurel-right">
					<img src="/images/spike-right.png" alt="laurel-right" class="laurel-placeholder" />
				</div>
			</div>
			<div class="rating-subtitle">
				<span v-if="!totalReviewsCount">
					Loading reviews...
				</span>
				<span v-else>
					{{ totalReviewsCount }} reviews
				</span>
			</div>
		</div>

		<!-- Rating Categories -->
		<div class="rating-categories">
			<div class="categories-grid">
				<div class="category-row" v-for="category in ratingCategories" :key="category.name">
					<div class="category-info">
						<Icon :name="category.icon" size="20" mode="svg" />
						<span class="category-name">{{ category.name }}</span>
					</div>
					<div class="rating-bar-container">
						<div class="rating-bar">
							<div class="rating-fill" :style="{ width: (category.score / 5) * 100 + '%' }"></div>
						</div>
						<span class="category-score">{{ category.score }}</span>
					</div>
				</div>
			</div>
		</div>

		<div class="divider"></div>

		<!-- Individual Reviews -->
		<div class="individual-reviews">
			<div class="reviews-grid">
				<div class="review-card" v-for="review in displayReviews" :key="review.id">
					<div class="review-header">
						<div class="reviewer-info">
							<div class="reviewer-avatar">
								<span>{{ review.initials }}</span>
							</div>
							<div class="reviewer-details">
								<h4>{{ review.name }}</h4>
								<p>{{ review.country }}</p>
							</div>
						</div>
						<div class="review-rating">
							<Rating :modelValue="review.rating" :size="12" />
							<span class="review-separator">•</span>
							<span class="review-date">{{ review.date }}</span>
						</div>
					</div>
					<div class="review-content">
						<p>{{ truncateText(review.comment, 150) }}</p>
					</div>
				</div>
			</div>
		</div>

		<!-- Show More Button -->
		<div class="show-more-container">
			<Button variant="outline" class="show-more-reviews" @click="openReviewsModal">
				<span>Read all {{ totalReviewsCount }} reviews</span>
				<Icon name="lucide:chevron-right" size="16" mode="svg" />
			</Button>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
import Button from '~/components/ui/button.vue';

// Props
interface Props {
	hotelId: string;
	reviews?: {
		score: number;
		count: string | number;
	};
	displayReviews?: any[];
	averageRating?: number | null;
	totalReviewsCount?: string | number | null;
	ratingCategories?: Array<{
		name: string;
		icon: string;
		score: number;
	}>;
}

const props = defineProps<Props>();

// Define emits
const emit = defineEmits<{
	'open-reviews-modal': [];
}>();

// Use props or fallback to defaults
const displayReviews = computed(() => props.displayReviews || []);
const averageRating = computed(() => props.averageRating || 0);
const totalReviewsCount = computed(() => props.totalReviewsCount || '');
const ratingCategories = computed(() => props.ratingCategories || []);

// Format score to 1 decimal place
const formatScore = (score: number): string => {
	return score.toFixed(1);
};

// Truncate text with ellipsis
const truncateText = (text: string, maxLength: number): string => {
	if (!text) return '';
	if (text.length <= maxLength) return text;
	return text.substring(0, maxLength).trim() + '...';
};



// Function to open reviews modal
const openReviewsModal = () => {
	emit('open-reviews-modal');
};


</script>

<style scoped lang="scss">
.hotel-section {
	max-width: 1000px;
	margin: 120px auto;
	/* padding: 0 20px; */
}

// Rating Header
.rating-header {
	text-align: center;
	margin-bottom: 64px;

	.rating-score-container {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 12px;

		.laurel-left,
		.laurel-right {
			.laurel-placeholder {
				/* width: 80px; */
				/* height: 80px; */
				width: 80px;
				height: 100%;
			}
		}

		.rating-score {
			padding-bottom: 12px;

			.score-number {
				font-size: 100px;
				font-weight: 600;
				color: var(--neutral-900);
				line-height: 1;
				margin-bottom: 12px;
			}
		}
	}

	.rating-subtitle {
		span {
			font-size: 16px;
			color: var(--neutral-700);
			font-weight: 350;
		}
	}
}

// Guest Favorite Section
.guest-favorite {
	text-align: center;
	margin-bottom: 48px;
	padding: 32px;
	background: var(--neutral-50);
	border-radius: 16px;
	border: 1px solid var(--neutral-200);

	h3 {
		font-size: 22px;
		font-weight: 600;
		color: var(--headline-color);
		margin-bottom: 12px;
	}

	p {
		font-size: 16px;
		color: var(--body-color);
		line-height: 1.5;
		max-width: 600px;
		margin: 0 auto;
	}
}

// Rating Categories
.rating-categories {
	margin-bottom: 48px;

	.categories-grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 24px;

		.category-row {
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: 16px;

			.category-info {
				display: flex;
				align-items: center;
				gap: 12px;
				flex: 1;

				:deep(svg) {
					color: var(--primary-500);
					flex-shrink: 0;
				}

				.category-name {
					font-size: 16px;
					font-weight: 500;
					color: var(--headline-color);
				}
			}

			.rating-bar-container {
				display: flex;
				align-items: center;
				gap: 12px;
				flex: 1;
				justify-content: flex-end;

				.rating-bar {
					width: 120px;
					height: 6px;
					background: var(--neutral-100);
					border-radius: 3px;
					overflow: hidden;

					.rating-fill {
						height: 100%;
						background: var(--neutral-900);
						border-radius: 3px;
						transition: width 0.3s ease;
					}
				}

				.category-score {
					font-size: 14px;
					font-weight: 600;
					color: var(--headline-color);
					min-width: 24px;
					text-align: right;
				}
			}
		}
	}
}

// Individual Reviews
.individual-reviews {
	margin-bottom: 64px;

	.reviews-grid {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 48px;

		.review-card {
			.review-header {
				display: flex;
				flex-direction: column;
				justify-content: space-between;
				align-items: flex-start;

				.reviewer-info {
					display: flex;
					align-items: center;
					gap: 12px;

					.reviewer-avatar {
						width: 40px;
						height: 40px;
						border-radius: 50%;
						background: var(--neutral-200);
						display: flex;
						align-items: center;
						justify-content: center;
						color: var(--neutral-600);
						font-weight: 500;
						font-size: 16px;
						flex-shrink: 0;
					}

					.reviewer-details {
						h4 {
							font-size: 16px;
							font-weight: 400;
							color: var(--headline-color);
							margin-bottom: 2px;
						}

						p {
							font-size: 12px;
							color: var(--body-color);
							margin: 0;
						}
					}
				}

				.review-rating {
					display: flex;
					align-items: center;
					gap: 6px;
					margin-top: 16px;
					margin-bottom: 4px;

					.review-separator {
						color: var(--neutral-600);
						font-size: 8px;
						font-weight: 400;
					}

					.review-date {
						font-size: 12px;
						color: var(--body-color);
					}
				}
			}

			.review-content {
				margin-right: 20%;
				p {
					font-size: 14px;
					line-height: 1.6;
					color: var(--neutral-700);
					margin: 0;
				}
			}
		}
	}
}

// Show More Button
.show-more-container {
	display: flex;
	justify-content: center;
	align-items: center;
}

// Mobile Styles
@media (max-width: 768px) {
	.hotel-section {
		padding: 0 16px;
	}

	.rating-header {
		.rating-score-container {
			gap: 16px;

			.rating-score .score-number {
				font-size: 48px;
			}

			.laurel-left,
			.laurel-right {
				.laurel-placeholder {
					font-size: 24px;
				}
			}
		}
	}

	.rating-categories {
		.categories-grid {
			grid-template-columns: 1fr;
			gap: 20px;

			.category-row {
				.rating-bar-container {
					.rating-bar {
						width: 100px;
					}
				}
			}
		}
	}

	.individual-reviews {
		.reviews-grid {
			grid-template-columns: 1fr;
			gap: 16px;

			.review-card {
				padding: 16px;
			}
		}
	}
}

// Tablet Styles
@media (min-width: 769px) and (max-width: 1024px) {
	.individual-reviews {
		.reviews-grid {
			grid-template-columns: repeat(2, 1fr);
		}
	}
}

.divider {
	height: 1px;
	width: 100%;
	background-color: var(--neutral-200);
	margin: 48px 0;
}
</style>
