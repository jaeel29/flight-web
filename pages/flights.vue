<template>
	<div class="flights-wrapper container">
		<div class="header">
			<div class="left">Left</div>
			<div class="right">Right</div>
		</div>

		<div class="list-wrapper">
			<div class="list-filter">Filter</div>

			<div class="list-flights">Flights</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
definePageMeta({
	layout: 'search',
});
</script>

<style scoped>
.flights-wrapper {
	height: 100%;
	padding-top: 64px;
}

.header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 20px;
}

.list-wrapper {
	display: flex;
	gap: 16px;
	height: 100%;
	padding-bottom: 20px;

	/* border: 1px solid red; */
}

.list-filter {
	max-width: 420px;
	width: 100%;
	height: 2000px;

	border: 1px solid var(--neutral-300);
	background-color: var(--base-white);
	border-radius: 16px;

	display: flex;
	padding: 24px;
}

.list-flights {
	flex: 1;
	height: 3000px;

	border: 1px solid var(--neutral-300);
	background-color: var(--base-white);
	border-radius: 16px;

	display: flex;
	padding: 24px;
}
</style>
