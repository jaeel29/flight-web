<template>
	<Modal v-model="isOpen" @update:model-value="$emit('update:modelValue', $event)" content-class="reviews-modal">
			<!-- Header -->
			<div class="modal-header">
				<button class="close-btn" @click="closeModal">
					<Icon name="lucide:x" size="24" />
				</button>
				<div class="header-content">
					<div class="rating-display">
                        <Rating :modelValue="1" :size="20" />
						<!-- <span class="rating-score">{{ formatScore(averageRating) }}</span> -->
						<span class="review-count">{{ totalReviewsCount }} reviews</span>
					</div>
				</div>
			</div>

			<!-- Search Bar -->
			<div class="search-section" v-if="!props.loading && props.reviews && props.reviews.length > 0">
				<div class="search-input-wrapper">
					<Icon name="lucide:search" size="16" class="search-icon" />
					<input
						v-model="searchQuery"
						type="text"
						placeholder="Search reviews"
						class="search-input"
					/>
				</div>
			</div>

			<!-- Loading State -->
			<div v-if="props.loading" class="reviews-loading">
				<div class="loading-content">
					<Icon name="lucide:loader-2" class="loading-spinner" size="32" />
					<div class="loading-spinner-container">
						<h3>Loading reviews...</h3>
						<p>Getting guest reviews and ratings</p>
					</div>
				</div>
			</div>

			<!-- Empty State -->
			<div v-if="!props.loading && (!props.reviews || props.reviews.length === 0)" class="empty-state">
				<div class="empty-content">
					<Icon name="lucide:message-circle" class="empty-icon" size="48" />
					<div class="empty-text">
						<h3>No reviews yet</h3>
						<p>Be the first to share your experience at this hotel</p>
					</div>
				</div>
			</div>

			<!-- Main Content -->
			<div class="modal-body" v-if="!props.loading && props.reviews && props.reviews.length > 0">
				<!-- Left Sidebar -->
				<div class="sidebar">
					<div class="rating-breakdown">
						<h3>Overall rating</h3>
						<div class="rating-bars">
							<div
								class="rating-row"
								v-for="(bar, index) in ratingBars"
								:key="index"
							>
								<span class="rating-number">{{ bar.rating }}</span>
								<div class="bar-container">
									<div
										class="bar-fill"
										:style="{ width: bar.percentage + '%' }"
									></div>
								</div>
							</div>
						</div>
					</div>

					<!-- Category Ratings -->
					<div class="category-ratings">
						
						<div
							class="category-item"
							v-for="category in ratingCategories"
							:key="category.name"
						>
							<div class="category-left">
								<div class="category-icon">
									<Icon :name="category.icon" size="20" mode="svg" />
								</div>
								<span class="category-name">{{ category.name }}</span>
							</div>
							<span class="category-score">{{ category.score }}</span>
						</div>
					</div>
				</div>

				<!-- Right Content - Reviews -->
				<div class="reviews-content">
					<div class="reviews-list">
						<div
							class="review-item"
							v-for="review in filteredReviews"
							:key="review.id"
						>
							<div class="review-header">
								<div class="reviewer-info">
									<div class="reviewer-avatar">
										<span>{{ review.initials }}</span>
									</div>
									<div class="reviewer-details">
										<h4 class="reviewer-name">{{ review.name }}</h4>
										<p class="reviewer-location">{{ review.country }}</p>
									</div>
								</div>
								<div class="review-meta">
									<Rating :modelValue="review.rating" :size="12" />
									<span class="review-separator">•</span>
									<span class="review-date">{{ review.date }}</span>
								</div>
							</div>
							<div class="review-text">
								<p>{{ review.comment }}</p>
							</div>
						</div>
					</div>
				</div>
			</div>
	</Modal>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import Modal from '~/components/ui/modal.vue'

interface Props {
	modelValue: boolean
	reviews: any[]
	averageRating: number | null
	totalReviewsCount: string | number | null
	ratingCategories: Array<{
		name: string
		icon: string
		score: number
	}>
	loading?: boolean
}

const props = defineProps<Props>()

// Debug log to check the data
// console.log('ReviewsModal ratingCategories:', props.ratingCategories)

const emit = defineEmits<{
	'update:modelValue': [value: boolean]
}>()

const isOpen = ref(props.modelValue)
const searchQuery = ref('')

watch(() => props.modelValue, (newValue) => {
	isOpen.value = newValue
})

const closeModal = () => {
	emit('update:modelValue', false)
}


// Rating distribution bars (mock data - you can make this dynamic)
const ratingBars = ref([
	{ rating: 5, percentage: 85 },
	{ rating: 4, percentage: 10 },
	{ rating: 3, percentage: 3 },
	{ rating: 2, percentage: 1 },
	{ rating: 1, percentage: 1 }
])

// Filter reviews based on search query
const filteredReviews = computed(() => {
	if (!searchQuery.value.trim()) {
		return props.reviews
	}

	const query = searchQuery.value.toLowerCase()
	return props.reviews.filter(review =>
		review.comment?.toLowerCase().includes(query) ||
		review.name?.toLowerCase().includes(query) ||
		review.country?.toLowerCase().includes(query)
	)
})
</script>

<style lang="scss">
// Override and extend modal-content styles for reviews modal
.reviews-modal {
	// Override base modal padding
	padding: 0;
	
	// Set specific dimensions for reviews modal
	width: 100%;
	height: 100vh;
	height: 100dvh; // Dynamic viewport height for mobile browsers
	max-width: 900px;
	max-height: 75vh;
	
	// Layout styles
	display: flex;
	flex-direction: column;
	overflow: hidden;
	
	// Override border radius
	border-radius: 20px;
	
	@media (max-width: $br-mobile) {
		width: 100vw;
		height: 100vh;
		height: 100dvh;
		max-width: none;
		max-height: none;
		border-radius: 0;
	}
	
	@media (min-width: $br-tablet-sm) and (max-width: $br-tablet) {
		width: 85vw;
		height: 80vh;
		max-width: 700px;
		max-height: 650px;
		border-radius: 16px;
	}
	
	@media (min-width: $br-desktop) {
		width: 80vw;
		height: 75vh;
		max-width: 900px;
		max-height: 700px;
	}
}

.modal-header {
	padding: 0 20px;
	border-bottom: 1px solid var(--neutral-200);
	display: flex;
	align-items: center;
	justify-content: space-between;
	min-height: 60px;
	
	@media (min-width: $br-desktop) {
		padding: 0 24px;
		min-height: 70px;
	}

	.close-btn {
		position: absolute;
		top: 16px;
		right: 20px;
		
		@media (min-width: $br-desktop) {
			top: 20px;
			right: 24px;
		}
		background: none;
		border: none;
		cursor: pointer;
		padding: 8px;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		transition: background-color 0.2s ease;
		z-index: 1;

		&:hover {
			background-color: var(--neutral-100);
		}

		:deep(svg) {
			color: var(--neutral-600);
		}
	}

	.header-content {
		display: flex;
		flex-direction: column;
		align-items: center;

		.rating-display {
			display: flex;
			align-items: center;
			gap: 12px;

			.star-icon {
				color: #FFD700;
				flex-shrink: 0;
			}

			.rating-score {
				font-size: 32px;
				font-weight: 600;
				color: var(--neutral-900);
			}

			.review-count {
				font-size: 18px;
				font-weight: 600;
				color: var(--neutral-900);
				
				@media (min-width: $br-desktop) {
					font-size: 20px;
				}
			}
		}

		.learn-link {
			color: var(--neutral-700);
			text-decoration: underline;
			font-size: 14px;
			margin-top: 8px;

			&:hover {
				color: var(--neutral-900);
			}
		}
	}
}

.search-section {
	padding: 0 20px;
	border-bottom: 1px solid var(--neutral-200);
	background: var(--white);
	min-height: 60px;
	display: flex;
	align-items: center;
	
	@media (min-width: $br-desktop) {
		padding: 0 24px;
		min-height: 70px;
	}


	.search-input-wrapper {
		position: relative;

		.search-icon {
			position: absolute;
			left: 16px;
			top: 50%;
			transform: translateY(-50%);
			color: var(--neutral-500);
		}

		.search-input {
			width: 100%;
			padding: 12px 16px 12px 44px;
			border: 1px solid var(--neutral-300);
			border-radius: 32px;
			font-size: 16px;
			outline: none;
			transition: border-color 0.2s ease;

			&:focus {
				border-color: var(--primary-500);
			}

			&::placeholder {
				color: var(--neutral-500);
			}
		}
	}
}

.modal-body {
	display: flex;
	flex: 1;
	overflow: hidden;
	
	@media (max-width: $br-mobile) {
		flex-direction: column;
	}
}

.sidebar {
	padding: 20px;
	border-right: 1px solid var(--neutral-200);
	overflow-y: auto;
	width: 280px;
	flex-shrink: 0;
	
	@media (max-width: $br-mobile) {
		width: 100%;
		border-right: none;
		border-bottom: 1px solid var(--neutral-200);
		padding: 16px;
		overflow-y: visible;
	}
	
	@media (min-width: $br-tablet-sm) and (max-width: $br-tablet) {
		width: 260px;
		padding: 18px;
	}
	
	@media (min-width: $br-desktop) {
		width: 300px;
		padding: 24px;
	}

	.rating-breakdown {
		margin-bottom: 32px;
		
		@media (min-width: $br-desktop) {
			margin-bottom: 40px;
		}

		h3 {
			font-size: 16px;
			font-weight: 600;
			color: var(--neutral-900);
			margin-bottom: 16px;
		}

		.rating-bars {
			display: flex;
			flex-direction: column;
			gap: 8px;

			.rating-row {
				display: flex;
				align-items: center;
				gap: 8px;

				.rating-number {
					font-size: 14px;
					font-weight: 500;
					min-width: 8px;
					color: var(--neutral-700);
				}

				.bar-container {
					flex: 1;
					height: 8px;
					background: var(--neutral-200);
					border-radius: 4px;
					overflow: hidden;

					.bar-fill {
						height: 100%;
						background: var(--neutral-900);
						transition: width 0.3s ease;
					}
				}
			}
		}
	}

	.category-ratings {
		.category-item {
			display: flex;
			justify-content: space-between;
			align-items: center;
			padding: 16px 0;
			border-bottom: 1px solid var(--neutral-200);

			&:last-child {
				border-bottom: none;
			}

			.category-left {
				display: flex;
				align-items: center;
				gap: 12px;

				.category-icon {
					width: 20px;
					height: 20px;

					& path, & circle, & rect {
						stroke: var(--primary-500) !important;
						fill: var(--primary-100);
					}
				}

				.category-name {
					font-size: 16px;
					color: var(--neutral-900);
				}
			}

			.category-score {
				font-size: 16px;
				font-weight: 600;
				color: var(--neutral-900);
			}
		}
	}
}

.reviews-content {
	flex: 1;
	height: 100%;
	overflow-y: auto;
	min-width: 0;

	.reviews-list {
		padding: 20px;
		
		@media (max-width: $br-mobile) {
			padding: 16px;
		}
		
		@media (min-width: $br-desktop) {
			padding: 24px;
		}

		/* Hide scrollbar */
		scrollbar-width: none; /* Firefox */
		-ms-overflow-style: none; /* Internet Explorer 10+ */

		&::-webkit-scrollbar { /* WebKit */
			display: none;
		}

		.review-item {
			padding-bottom: 24px;
			margin-bottom: 24px;
			border-bottom: 1px solid var(--neutral-200);
			
			@media (min-width: $br-desktop) {
				padding-bottom: 28px;
				margin-bottom: 28px;
			}

			&:last-child {
				border-bottom: none;
				margin-bottom: 0;
			}

			.review-header {
				margin-bottom: 16px;

				.reviewer-info {
					display: flex;
					align-items: center;
					gap: 12px;
					margin-bottom: 8px;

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
						.reviewer-name {
							font-size: 16px;
							font-weight: 600;
							color: var(--neutral-900);
							margin: 0 0 2px 0;
						}

						.reviewer-location {
							font-size: 14px;
							color: var(--neutral-600);
							margin: 0;
						}
					}
				}

				.review-meta {
					display: flex;
					align-items: center;
					gap: 8px;

					.review-separator {
						color: var(--neutral-500);
						font-size: 12px;
					}

					.review-date {
						font-size: 14px;
						color: var(--neutral-600);
					}
				}
			}

			.review-text {
				p {
					font-size: 16px;
					line-height: 1.5;
					color: var(--neutral-800);
					margin: 0;
				}
			}
		}
	}
}

// Reviews Loading Modal Styles
.reviews-loading {
	padding: 60px 40px;
	text-align: center;
	flex: 1;
	display: flex;
	align-items: center;
	justify-content: center;
	min-height: 400px;

	.loading-content {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 20px;

		.loading-spinner {
			animation: spin 1s linear infinite;
			color: var(--primary-500);
		}

		.loading-spinner-container {
			display: flex;
			flex-direction: column;
			align-items: center;
			gap: 4px;
		}

		h3 {
			margin: 0;
			font-size: 20px;
			color: var(--neutral-900);
			font-weight: 600;
		}

		p {
			margin: 0;
			font-size: 16px;
			color: var(--neutral-600);
			opacity: 0.8;
		}
	}
}

// Empty State Styles
.empty-state {
	padding: 60px 40px;
	text-align: center;
	flex: 1;
	display: flex;
	align-items: center;
	justify-content: center;
	min-height: 400px;

	.empty-content {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 20px;

		.empty-icon {
			color: var(--neutral-400);
		}

		.empty-text {
			display: flex;
			flex-direction: column;
			align-items: center;
			gap: 8px;

			h3 {
				margin: 0;
				font-size: 20px;
				color: var(--neutral-900);
				font-weight: 600;
			}

			p {
				margin: 0;
				font-size: 16px;
				color: var(--neutral-600);
				opacity: 0.8;
			}
		}
	}

	@media (max-width: $br-mobile) {
		padding: 40px 16px;
		min-height: 300px;
		
		.empty-content {
			gap: 16px;
			
			.empty-icon {
				font-size: 40px;
			}
			
			.empty-text {
				h3 {
					font-size: 18px;
				}
				
				p {
					font-size: 15px;
				}
			}
		}
	}
}

// Animation keyframes
// Additional mobile responsive adjustments
@media (max-width: $br-mobile) {
	.modal-header {
		padding: 0 16px;
		
		.header-content {
			.rating-display {
				.review-count {
					font-size: 18px;
				}
			}
		}
	}
	
	.search-section {
		padding: 0 16px;
	}
	
	.reviews-loading {
		padding: 40px 16px;
		min-height: 300px;
	}
}

@media (min-width: $br-tablet-sm) and (max-width: $br-tablet) {
	.modal-header {
		padding: 0 20px;
	}
	
	.search-section {
		padding: 0 20px;
	}
}

@keyframes spin {
	0% { transform: rotate(0deg); }
	100% { transform: rotate(360deg); }
}
</style>