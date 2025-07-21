<template>
	<div class="loading-state">
		<div class="back-nav-skeleton">
			<div class="back-button-skeleton skeleton-shimmer"></div>
		</div>
		<div class="hotel-details-skeleton">
			<div class="hotel-header-skeleton">
				<div class="hotel-images-skeleton">
					<div class="main-image-skeleton skeleton-shimmer"></div>
					<div class="image-grid-skeleton">
						<div class="grid-image-skeleton skeleton-shimmer"></div>
						<div class="grid-image-skeleton skeleton-shimmer"></div>
						<div class="grid-image-skeleton skeleton-shimmer"></div>
						<div class="more-photos-skeleton skeleton-shimmer"></div>
					</div>
				</div>
				<div class="hotel-info-skeleton">
					<div class="hotel-rating-skeleton skeleton-shimmer"></div>
					<div class="hotel-name-skeleton skeleton-shimmer"></div>
					<div class="hotel-location-skeleton skeleton-shimmer"></div>
					<div class="reviews-skeleton skeleton-shimmer"></div>
				</div>
			</div>
			<div class="amenities-skeleton">
				<div class="amenities-title-skeleton skeleton-shimmer"></div>
				<div class="amenities-grid-skeleton">
					<div class="amenity-item-skeleton skeleton-shimmer"></div>
					<div class="amenity-item-skeleton skeleton-shimmer"></div>
					<div class="amenity-item-skeleton skeleton-shimmer"></div>
					<div class="amenity-item-skeleton skeleton-shimmer"></div>
					<div class="amenity-item-skeleton skeleton-shimmer"></div>
					<div class="amenity-item-skeleton skeleton-shimmer"></div>
				</div>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
// This component handles the skeleton loading state for hotel details
</script>

<style scoped lang="scss">
.loading-state {
	/* background-color: red; */
	min-height: 100vh;

	.back-nav-skeleton {
		max-width: 1000px;
		margin: 0 auto;
		padding-top: 32px;
		margin-bottom: 24px;

		.back-button-skeleton {
			width: 140px;
			height: 40px;
			border-radius: 10px;
			background: var(--neutral-200);
			padding: 10px;
			border: 1px solid var(--neutral-200);
			overflow: hidden;
		}
	}

	.hotel-details-skeleton {
		/* background: var(--white); */
		max-width: 1000px;
		margin: 0 auto;
		margin-bottom: 40px;

		.hotel-header-skeleton {
			display: flex;
			flex-direction: column;
			gap: 32px;
			margin-bottom: 40px;

			.hotel-images-skeleton {
				display: grid;
				grid-template-columns: 2fr 1fr 1fr;
				grid-template-rows: 200px 190px;
				gap: 8px;
				height: 400px;

				.main-image-skeleton {
					grid-row: 1 / 3;
					grid-column: 1 / 2;
					/* background: var(--neutral-200); */
					border-radius: 12px;
				}

				.image-grid-skeleton {
					display: contents;

					.grid-image-skeleton {
						background: var(--neutral-200);
						border-radius: 8px;

						&:nth-child(1) {
							grid-row: 1;
							grid-column: 2;
						}

						&:nth-child(2) {
							grid-row: 1;
							grid-column: 3;
						}

						&:nth-child(3) {
							grid-row: 2;
							grid-column: 2;
						}
					}

					.more-photos-skeleton {
						grid-row: 2;
						grid-column: 3;
						background: var(--neutral-200);
						border-radius: 8px;
					}
				}
			}

			.hotel-info-skeleton {
				display: flex;
				flex-direction: column;
				gap: 20px;

				.hotel-rating-skeleton {
					width: 100px;
					height: 24px;
					background: var(--neutral-200);
					border-radius: 4px;
				}

				.hotel-name-skeleton {
					width: 60%;
					height: 28px;
					background: var(--neutral-200);
					border-radius: 4px;
				}

				.hotel-location-skeleton {
					width: 80%;
					height: 18px;
					background: var(--neutral-200);
					border-radius: 4px;
				}

				.reviews-skeleton {
					width: 150px;
					height: 36px;
					background: var(--neutral-200);
					border-radius: 18px;
				}
			}
		}

		.amenities-skeleton {
			.amenities-title-skeleton {
				width: 140px;
				height: 24px;
				background: var(--neutral-200);
				border-radius: 4px;
				margin-bottom: 20px;
			}

			.amenities-grid-skeleton {
				display: grid;
				grid-template-columns: repeat(3, 1fr);
				gap: 20px 40px;

				.amenity-item-skeleton {
					width: 80%;
					height: 24px;
					background: var(--neutral-200);
					border-radius: 4px;
				}
			}
		}
	}

	// Divider skeleton
	.divider-skeleton {
		height: 1px;
		width: 100%;
		background-color: var(--neutral-200);
		margin: 40px 0;
		max-width: 1000px;
		margin-left: auto;
		margin-right: auto;
	}
}

.skeleton-shimmer {
	background: linear-gradient(
		90deg,
		var(--neutral-200) 0%,
		var(--neutral-300) 50%,
		var(--neutral-200) 100%
	);
	background-size: 200% 100%;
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

// Mobile styles
@media (max-width: $br-mobile) {
	.loading-state {
		.back-nav-skeleton {
			padding-top: 16px;
			padding-left: 16px;
			padding-right: 16px;
		}

		.hotel-details-skeleton {
			margin: 0 16px;

			.hotel-header-skeleton {
				gap: 20px;
				margin-bottom: 24px;

				.hotel-images-skeleton {
					grid-template-columns: 1fr 1fr;
					grid-template-rows: 180px 90px;
					max-height: 270px;
					height: 270px;

					.main-image-skeleton {
						grid-row: 1;
						grid-column: 1 / 3;
					}

					.image-grid-skeleton {
						.grid-image-skeleton {
							&:nth-child(1) {
								grid-row: 2;
								grid-column: 1;
							}

							&:nth-child(2),
							&:nth-child(3) {
								display: none;
							}
						}

						.more-photos-skeleton {
							grid-row: 2;
							grid-column: 2;
						}
					}
				}

				.hotel-info-skeleton {
					.hotel-name-skeleton {
						height: 22px;
					}
				}
			}

			.amenities-skeleton {
				.amenities-grid-skeleton {
					grid-template-columns: 1fr;
					gap: 16px;
				}
			}
		}
	}
}

// Tablet styles
@media (min-width: #{$br-mobile + 1px}) and (max-width: $br-tablet) {
	.loading-state {
		.back-nav-skeleton {
			padding-top: 24px;
			padding-left: 24px;
			padding-right: 24px;
		}

		.hotel-details-skeleton {
			margin: 0 24px;

			.hotel-header-skeleton {
				.hotel-images-skeleton {
					grid-template-columns: 2fr 1fr;
					grid-template-rows: 220px 200px;
					max-height: 420px;
					height: 420px;

					.main-image-skeleton {
						grid-row: 1 / 3;
						grid-column: 1 / 2;
					}

					.image-grid-skeleton {
						.grid-image-skeleton {
							&:nth-child(1) {
								grid-row: 1;
								grid-column: 2;
							}

							&:nth-child(2) {
								grid-row: 2;
								grid-column: 2;
							}

							&:nth-child(3) {
								display: none;
							}
						}

						.more-photos-skeleton {
							display: none;
						}
					}
				}

				.hotel-info-skeleton {
					.hotel-name-skeleton {
						height: 26px;
					}
				}
			}

			.amenities-skeleton {
				.amenities-grid-skeleton {
					grid-template-columns: repeat(2, 1fr);
					gap: 18px 30px;
				}
			}
		}
	}
}

// Desktop styles
@media (min-width: #{$br-desktop + 1px}) {
	.loading-state {
		.back-nav-skeleton {
			padding-top: 40px;
		}

		.hotel-details-skeleton {
			.hotel-header-skeleton {
				.hotel-images-skeleton {
					max-height: 450px;
					height: 450px;
					grid-template-rows: 220px 220px;
				}

				.hotel-info-skeleton {
					.hotel-name-skeleton {
						height: 32px;
					}
				}
			}

			.amenities-skeleton {
				.amenities-grid-skeleton {
					grid-template-columns: repeat(4, 1fr);
					gap: 24px 50px;
				}
			}
		}
	}
}
</style>