<script lang="ts" setup></script>

<template>
	<Card class="seats">
		<SelectSeat />
		<SelectSeat />
	</Card>
</template>

<style lang="scss" scoped>
.seats {
	display: flex;
	flex-direction: column;
	/* gap: 24px; */

	& > div:last-child {
		border-bottom: 0 !important;
	}
}
</style>
