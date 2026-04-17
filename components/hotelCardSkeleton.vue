<template>
	<div class="hotel-card-skeleton">
		<div class="hotel-image-skeleton">
			<div class="skeleton-shimmer"></div>

		</div>

		<div class="hotel-info-skeleton">
			<div class="hotel-info-header-skeleton">
				<div class="hotel-name-skeleton skeleton-shimmer"></div>
				<div class="hotel-location-skeleton">
					<!-- <div class="location-icon-skeleton skeleton-shimmer"></div> -->
					<!-- <div class="location-text-skeleton skeleton-shimmer"></div> -->
				</div>

				<div class="hotel-details-skeleton">
					<div class="detail-item-skeleton">
						<!-- <div class="detail-icon-skeleton skeleton-shimmer"></div> -->
						<div class="detail-text-skeleton skeleton-shimmer"></div>
					</div>
					<div class="detail-item-skeleton">
						<!-- <div class="detail-icon-skeleton skeleton-shimmer"></div> -->
						<!-- <div class="detail-text-skeleton skeleton-shimmer"></div> -->
					</div>
				</div>
			</div>

			<div class="hotel-actions-skeleton">
				<!-- <div class="button-skeleton skeleton-shimmer"></div> -->
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
// No props needed for skeleton component
</script>

<style scoped lang="scss">
.hotel-card-skeleton {
	background: var(--white);
	border-radius: 16px;
	overflow: hidden;
	/* box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1); */
    border: 1px solid var(--neutral-200);
	display: flex;
	flex-direction: column;
	opacity: 0.8;

	.hotel-image-skeleton {
		position: relative;
		height: 220px;
		background: var(--neutral-200);

		.skeleton-shimmer {
			width: 100%;
			height: 100%;
			background: linear-gradient(
				90deg,
				var(--neutral-200) 0%,
				var(--neutral-300) 50%,
				var(--neutral-200) 100%
			);
			animation: shimmer 2s infinite;
		}

		.hotel-rating-skeleton {
			position: absolute;
			top: 12px;
			right: 12px;
			width: 80px;
			height: 28px;
			border-radius: 6px;
			background: var(--neutral-300);

			.skeleton-shimmer {
				border-radius: 6px;
			}
		}
	}

	.hotel-info-skeleton {
		padding: 24px;
		flex: 1;
		display: flex;
		flex-direction: column;

		.hotel-info-header-skeleton {
			flex: 1;
		}

		.hotel-name-skeleton {
			height: 24px;
			width: 70%;
			margin-bottom: 12px;
			border-radius: 40px;
			background: var(--neutral-200);
		}

		.hotel-location-skeleton {
			display: flex;
			align-items: center;
			gap: 6px;
			/* margin-bottom: 16px; */

			.location-icon-skeleton {
				width: 18px;
				height: 18px;
				border-radius: 2px;
				background: var(--neutral-200);
			}

			.location-text-skeleton {
				height: 16px;
				width: 80%;
				border-radius: 4px;
				background: var(--neutral-200);
			}
		}

		.hotel-details-skeleton {
			margin-bottom: 20px;

			.detail-item-skeleton {
				display: flex;
				align-items: center;
				gap: 8px;
				/* margin-bottom: 8px; */

				&:last-child {
					margin-bottom: 0;
				}

				.detail-icon-skeleton {
					width: 16px;
					height: 16px;
					border-radius: 2px;
					background: var(--neutral-200);
				}

				.detail-text-skeleton {
					height: 20px;
					width: 50%;
					border-radius: 40px;
					background: var(--neutral-200);
				}
			}
		}

		.hotel-actions-skeleton {
			.button-skeleton {
				width: 100%;
				height: 44px;
				border-radius: 12px;
				background: var(--neutral-200);
			}
		}
	}
}

.skeleton-shimmer {
	background: linear-gradient(
		90deg,
		var(--neutral-200) 0%,
		var(--neutral-300) 50%,
		var(--neutral-200) 100%
	);
	animation: shimmer 2s infinite;
}

@keyframes shimmer {
	0% {
		background-position: -200px 0;
	}
	100% {
		background-position: calc(200px + 100%) 0;
	}
}
</style>