<template>
	<div class="room-rates-skeleton">
		<div class="skeleton-room-card" v-for="i in 2" :key="i">
			<div class="skeleton-header">
				<div class="skeleton-image"></div>
				<div class="skeleton-info">
					<div class="skeleton-title"></div>
					<div class="skeleton-details">
						<div class="skeleton-detail-item" v-for="j in 5" :key="j">
							<div class="skeleton-icon"></div>
							<div class="skeleton-text"></div>
						</div>
					</div>
				</div>
			</div>
			<div class="skeleton-pricing">
				<div class="skeleton-pricing-header"></div>
				<div class="skeleton-pricing-options">
					<div class="skeleton-pricing-option" v-for="k in 2" :key="k">
						<div class="skeleton-policy">
							<div class="skeleton-policy-icon"></div>
							<div class="skeleton-policy-text"></div>
						</div>
						<div class="skeleton-price-section">
							<div class="skeleton-price-details">
								<div class="skeleton-total-price"></div>
								<!-- <div class="skeleton-per-night-price"></div> -->
								<div class="skeleton-price-includes"></div>
							</div>
							<div class="skeleton-book-button"></div>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
// No props or logic needed for this skeleton component
</script>

<style scoped lang="scss">
.room-rates-skeleton {
	display: flex;
	flex-direction: column;
	gap: 12px;

	.skeleton-room-card {
		border: 1px solid var(--neutral-300);
		border-radius: 20px;
		padding: 24px;
		background: var(--white);
		display: flex;
		gap: 24px;

		.skeleton-header {
			display: flex;
			flex-direction: column;
			gap: 16px;
			max-width: 300px;

			.skeleton-image {
				width: 120px;
				height: 120px;
				border-radius: 12px;
				background: var(--neutral-200);
				background-size: 200% 100%;
				animation: shimmer 1.5s infinite;
			}

			.skeleton-info {
				flex: 1;

				.skeleton-title {
					width: 80%;
					height: 20px;
					background: var(--neutral-200);
					background-size: 200% 100%;
					animation: shimmer 1.5s infinite;
					border-radius: 4px;
					margin-bottom: 16px;
				}

				.skeleton-details {
					display: flex;
					flex-wrap: wrap;
					gap: 12px;

					.skeleton-detail-item {
						display: flex;
						align-items: center;
						gap: 8px;

						.skeleton-icon {
							width: 16px;
							height: 16px;
							background: var(--neutral-200);
							background-size: 200% 100%;
							animation: shimmer 1.5s infinite;
							border-radius: 2px;
						}

						.skeleton-text {
							width: 60px;
							height: 14px;
							background: var(--neutral-200);
							background-size: 200% 100%;
							animation: shimmer 1.5s infinite;
							border-radius: 2px;
						}
					}
				}
			}
		}

		.skeleton-pricing {
			flex: 1;

			.skeleton-pricing-header {
				width: 60%;
				height: 20px;
				background: var(--neutral-200);
				background-size: 200% 100%;
				animation: shimmer 1.5s infinite;
				border-radius: 4px;
				margin-bottom: 16px;
			}

			.skeleton-pricing-options {
				display: flex;
				flex-direction: column;
				gap: 12px;

				.skeleton-pricing-option {
					border: 1px solid var(--neutral-300);
					border-radius: 12px;
					padding: 20px;
					display: flex;
					justify-content: space-between;
					align-items: center;

					.skeleton-policy {
						display: flex;
						align-items: center;
						gap: 8px;

						.skeleton-policy-icon {
							width: 16px;
							height: 16px;
							background: var(--neutral-200);
							background-size: 200% 100%;
							animation: shimmer 1.5s infinite;
							border-radius: 50%;
						}

						.skeleton-policy-text {
							width: 100px;
							height: 14px;
							background: var(--neutral-200);
							background-size: 200% 100%;
							animation: shimmer 1.5s infinite;
							border-radius: 2px;
						}
					}

					.skeleton-price-section {
						display: flex;
						align-items: center;
						gap: 20px;

						.skeleton-price-details {
							text-align: right;

							.skeleton-total-price {
								width: 80px;
								height: 24px;
								background: var(--neutral-200);
								background-size: 200% 100%;
								animation: shimmer 1.5s infinite;
								border-radius: 4px;
								margin-bottom: 4px;
							}

							.skeleton-per-night-price {
								width: 60px;
								height: 14px;
								background: var(--neutral-200);
								background-size: 200% 100%;
								animation: shimmer 1.5s infinite;
								border-radius: 2px;
								margin-bottom: 2px;
							}

							.skeleton-price-includes {
								width: 70px;
								height: 12px;
								background: var(--neutral-200);
								background-size: 200% 100%;
								animation: shimmer 1.5s infinite;
								border-radius: 2px;
							}
						}

						.skeleton-book-button {
							width: 120px;
							height: 40px;
							background: var(--neutral-200);
							background-size: 200% 100%;
							animation: shimmer 1.5s infinite;
							border-radius: 8px;
						}
					}
				}
			}
		}
	}

	@keyframes shimmer {
		0% { background-position: -200% 0; }
		100% { background-position: 200% 0; }
	}

	// Responsive design
	@media (max-width: 768px) {
		.skeleton-room-card {
			flex-direction: column;
			gap: 16px;

			.skeleton-header {
				max-width: 100%;

				.skeleton-image {
					width: 100%;
					height: 200px;
				}
			}

			.skeleton-pricing {
				.skeleton-pricing-options {
					.skeleton-pricing-option {
						flex-direction: column;
						align-items: stretch;
						gap: 16px;

						.skeleton-policy {
							justify-content: center;
						}

						.skeleton-price-section {
							justify-content: space-between;
							gap: 16px;

							.skeleton-price-details {
								text-align: left;
							}

							.skeleton-book-button {
								flex-shrink: 0;
							}
						}
					}
				}
			}
		}
	}
}
</style>