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
				<span>{{ totalReviewsCount }} reviews</span>
			</div>
		</div>

		<!-- Rating Categories -->
		<div class="rating-categories">
			<div class="categories-grid">
				<div class="category-row" v-for="category in ratingCategories" :key="category.name">
					<div class="category-info">
						<Icon :name="category.icon" size="20" />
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
						<p>{{ review.comment }}</p>
					</div>
				</div>
			</div>
		</div>

		<!-- Show More Button -->
		<div class="show-more-container">
			<Button variant="outline" class="show-more-reviews">
				<span>Show all {{ totalReviewsCount }} reviews</span>
				<Icon name="lucide:chevron-right" size="16" />
			</Button>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { useHotelReviews } from '~/composables/liteapi';
import { ref, computed, onMounted } from 'vue';
import Button from '~/components/button.vue';

// Props
interface Props {
	hotelId: string;
	reviews?: {
		score: number;
		count: string | number;
	};
}

const props = defineProps<Props>();

// Import the reviews composable
const { fetchHotelReviews, transformReviewForDisplay, getAverageRating } = useHotelReviews();

// Reactive data
const apiReviews = ref<any[]>([]);
const averageRating = ref(4.8);
const totalReviewsCount = ref('7,445');

// Format score to 1 decimal place
const formatScore = (score: number): string => {
	return score.toFixed(1);
};

// Rating categories with icons and scores
const ratingCategories = [
	{ name: 'Cleanliness', icon: 'lucide:sparkles', score: 4.8 },
	{ name: 'Accuracy', icon: 'lucide:check-circle', score: 4.7 },
	{ name: 'Check-in', icon: 'lucide:key', score: 4.9 },
	{ name: 'Communication', icon: 'lucide:message-circle', score: 4.8 },
	{ name: 'Location', icon: 'lucide:map-pin', score: 4.6 },
	{ name: 'Value', icon: 'lucide:dollar-sign', score: 4.5 },
];

// Computed properties for the reviews display
const displayReviews = computed(() => {
	if (apiReviews.value && apiReviews.value.length > 0) {
		// Filter out empty reviews and those with insufficient content
		const validReviews = apiReviews.value.filter((review) => {
			// Combine all review content
			const combinedContent = [review.headline || '', review.pros || '', review.cons || ''].join(' ').trim();

			// Must have content and be at least 20 characters long
			return combinedContent.length >= 20;
		});

		return validReviews
			.sort((a, b) => (b.averageScore || 0) - (a.averageScore || 0))
			.slice(0, 6)
			.map((review, index) => transformReviewForDisplay(review, index));
	}
	return [];
});

// Load reviews when component mounts
onMounted(async () => {
	if (props.hotelId) {
		try {
			console.log('🔄 Loading reviews for hotel:', props.hotelId);
			const reviewsResponse = await fetchHotelReviews(props.hotelId);

			if (reviewsResponse && reviewsResponse.data) {
				apiReviews.value = reviewsResponse.data;
				averageRating.value = getAverageRating();
				totalReviewsCount.value = reviewsResponse.total?.toString() || reviewsResponse.data.length.toString();
				console.log('✅ Reviews loaded successfully:', {
					count: reviewsResponse.data.length,
					averageRating: averageRating.value,
				});
			} else {
				console.log('⚠️ No reviews data received, using fallback');
			}
		} catch (err) {
			console.error('❌ Error loading reviews:', err);
			// Keep using fallback data on error
		}
	}
});
</script>

<style scoped lang="scss">
.hotel-section {
	max-width: 1000px;
	margin: 48px auto;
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
					background: var(--neutral-200);
					border-radius: 3px;
					overflow: hidden;

					.rating-fill {
						height: 100%;
						background: var(--primary-500);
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
	margin-bottom: 32px;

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
