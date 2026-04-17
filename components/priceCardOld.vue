<script lang="ts" setup>
import Card from './card.vue';
</script>

<template>
	<Card>
		<div class="card">
			<Icon name="icons:plane-checkout" mode="svg" size="48" />

			<h3 class="">Standart ticket</h3>

			<div class="options">
				<div class="option">
					<Icon name="icons:done" size="28" mode="svg" />
					<p>Cheapest price</p>
				</div>

				<div class="option">
					<Icon name="icons:cancel" size="28" mode="svg" />
					<p>No need for flexibility - you’re sure of your plans</p>
				</div>
			</div>
		</div>
	</Card>
</template>

<style lang="scss" scoped>
.card {
	padding: 24px;

	h3 {
		font-family: var(--font-libre);
		font-style: italic;
		font-weight: 400;
		font-size: 24px;
		color: var(--neutral-900);
		margin-top: 28px;
	}

	.options {
		display: flex;
		flex-direction: column;
		gap: 10px;
		margin-top: 20px;

		.option {
			display: flex;
			gap: 8px;

			p {
				font-weight: 400;
				font-size: 14px;
				color: var(--neutral-700);
				line-height: 28px;
			}
		}
	}
}
</style>
