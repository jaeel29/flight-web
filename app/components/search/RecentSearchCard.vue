<template>
	<div class="recent-search-card" @click="handleClick">
		<div class="card-icon">
			<Icon name="lucide:building" mode="svg" size="18" />
		</div>
		<div class="card-content">
			<h3 class="search-title">{{ title }}</h3>
			<p class="search-dates">{{ dates }}</p>
			<!-- <p class="search-details">{{ travelers }} • {{ rooms }}</p> -->
		</div>
	</div>
</template>

<script lang="ts" setup>
interface Props {
	title: string;
	dates: string;
	travelers: string;
	rooms: string;
	destination?: string;
	checkin?: string;
	checkout?: string;
	adults?: number;
	children?: number;
	placeId?: string;
}

const props = defineProps<Props>();

const emit = defineEmits<{
	click: [search: Props];
}>();

const handleClick = () => {
	emit('click', props);
};
</script>

<style scoped lang="scss">
.recent-search-card {
	display: flex;
	align-items: center;
	gap: 16px;
	padding: 16px;
	background: var(--neutral-100);
    border: 1px solid var(--neutral-200);
	border-radius: 20px;
	cursor: pointer;
	transition: all 0.2s ease;
	width: 100%;
	// min-height: 100px;
	box-sizing: border-box;

	&:hover {
		background: var(--neutral-200);
		border: 1px solid var(--neutral-300);
		transform: translateY(-2px);
		// box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
	}

	@media (max-width: $br-tablet-lg) {
		padding: 16px;
		gap: 14px;
		min-height: 95px;
	}

	@media (max-width: $br-tablet) {
		padding: 16px;
		gap: 12px;
		min-height: 90px;
	}

	@media (max-width: $br-tablet-sm) {
		padding: 14px;
		gap: 12px;
		min-height: 85px;
	}

	@media (max-width: $br-mobile) {
		padding: 14px;
		gap: 12px;
		min-height: 80px;
	}

	.card-icon {
		width: 44px;
		height: 44px;
		background: var(--neutral-700);
		border-radius: 12px;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;

		@media (max-width: $br-tablet-lg) {
			width: 40px;
			height: 40px;
			border-radius: 10px;
		}

		@media (max-width: $br-tablet) {
			width: 38px;
			height: 38px;
			border-radius: 10px;
		}

		@media (max-width: $br-tablet-sm) {
			width: 36px;
			height: 36px;
			border-radius: 8px;
		}

		@media (max-width: $br-mobile) {
			width: 34px;
			height: 34px;
			border-radius: 8px;
		}

		:deep(svg) {
			color: var(--white);
		}
	}

	.card-content {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 4px;
		overflow: hidden;

		@media (max-width: $br-tablet-lg) {
			gap: 3px;
		}

		@media (max-width: $br-tablet-sm) {
			gap: 2px;
		}

		.search-title {
			font-size: 15px;
			font-weight: 500;
			color: var(--neutral-900);
			margin: 0;
			line-height: 1.2;
			white-space: nowrap;
			overflow: hidden;
			text-overflow: ellipsis;

			@media (max-width: $br-desktop) {
				font-size: 14px;
			}

			@media (max-width: $br-tablet-lg) {
				font-size: 14px;
			}

			@media (max-width: $br-tablet) {
				font-size: 14px;
			}

			@media (max-width: $br-tablet-sm) {
				font-size: 13px;
			}

			@media (max-width: $br-mobile) {
				font-size: 13px;
			}
		}

		.search-dates {
			font-size: 12px;
			color: var(--neutral-600);
			margin: 0;
			line-height: 1.3;
			white-space: nowrap;
			overflow: hidden;
			text-overflow: ellipsis;

			@media (max-width: $br-desktop) {
				font-size: 11px;
			}

			@media (max-width: $br-tablet-lg) {
				font-size: 11px;
			}

			@media (max-width: $br-tablet) {
				font-size: 11px;
			}

			@media (max-width: $br-tablet-sm) {
				font-size: 10px;
			}

			@media (max-width: $br-mobile) {
				font-size: 10px;
			}
		}

		.search-details {
			font-size: 12px;
			color: var(--neutral-600);
			margin: 0;
			line-height: 1.3;
			white-space: nowrap;
			overflow: hidden;
			text-overflow: ellipsis;

			@media (max-width: $br-desktop) {
				font-size: 11px;
			}

			@media (max-width: $br-tablet-lg) {
				font-size: 11px;
			}

			@media (max-width: $br-tablet) {
				font-size: 10px;
			}

			@media (max-width: $br-tablet-sm) {
				font-size: 10px;
			}

			@media (max-width: $br-mobile) {
				font-size: 9px;
			}
		}
	}
}
</style>