<template>
	<div class="recent-search-card" @click="handleClick">
		<div class="card-icon">
			<Icon name="lucide:building" mode="svg" size="24" />
		</div>
		<div class="card-content">
			<h3 class="search-title">{{ title }}</h3>
			<p class="search-dates">{{ dates }}</p>
			<p class="search-details">{{ travelers }} • {{ rooms }}</p>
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
	gap: 20px;
	padding: 12px 16px;
	background: var(--neutral-100);
    border: 1px solid var(--neutral-200);
	border-radius: 20px;
	cursor: pointer;
	transition: all 0.2s ease;
	min-width: 300px;
	/* max-height: 110px; */

	&:hover {
		background: #e8ebef;
		transform: translateY(-2px);
		/* box-shadow: 0 6px 20px rgba(0, 0, 0, 0.08); */
	}

	@media (max-width: $br-tablet) {
		min-width: 280px;
		padding: 20px;
		gap: 16px;
		min-height: 100px;
	}

	@media (max-width: $br-mobile) {
		min-width: 260px;
		padding: 20px;
		gap: 16px;
		min-height: 95px;
	}

	.card-icon {
		width: 52px;
		height: 52px;
		background: var(--neutral-700);
		border-radius: 12px;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;

		@media (max-width: $br-tablet) {
			width: 48px;
			height: 48px;
			border-radius: 10px;
		}

		@media (max-width: $br-mobile) {
			width: 44px;
			height: 44px;
			border-radius: 10px;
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

		.search-title {
			font-size: 16px;
			font-weight: 500;
			color: var(--neutral-900);
			margin: 0;
			line-height: 1.2;

			@media (max-width: $br-tablet) {
				font-size: 17px;
			}

			@media (max-width: $br-mobile) {
				font-size: 16px;
			}
		}

		.search-dates {
			font-size: 13px;
			color: var(--neutral-600);
			margin: 0;
			line-height: 1.3;

			@media (max-width: $br-tablet) {
				font-size: 14px;
			}

			@media (max-width: $br-mobile) {
				font-size: 13px;
			}
		}

		.search-details {
			font-size: 14px;
			color: var(--neutral-600);
			margin: 0;
			line-height: 1.3;

			@media (max-width: $br-tablet) {
				font-size: 13px;
			}

			@media (max-width: $br-mobile) {
				font-size: 12px;
			}
		}
	}
}
</style>