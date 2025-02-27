<template>
	<div class="location-search">
		<div class="location-search-icon">
			<Icon name="icons:plane-2" size="16" mode="svg" />
		</div>

		<p class="location-search-title">London (LHR - Heathrow)</p>
	</div>
</template>

<script lang="ts" setup></script>

<style lang="scss" scoped>
.location-search {
	background-color: rgba(7, 12, 17, 0.32);
	border-radius: 8px;
	height: 48px;
	padding: 12px;
	color: var(--base-white);

	display: flex;
	align-items: center;
	gap: 6px;

	&-icon {
		width: 32px;
		height: 32px;
		border-radius: 50%;
		background-color: rgba(255, 255, 255, 0.04);

		display: flex;
		align-items: center;
		justify-content: center;
	}

	&-title {
	}
}
</style>
