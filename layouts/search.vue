<template>
	<div class="flight-layout-wrapper">
		<HeaderSearch />
		<slot />
	</div>
</template>

<script lang="ts" setup>
import HeaderHome from '~/components/layout/headerHome.vue';
import HeaderSearch from '~/components/layout/headerSearch.vue';
</script>

<style scoped>
.flight-layout-wrapper {
	min-height: 100vh;
	width: 100%;
	background-color: var(--surface-bg-flights);
	display: flex;
	flex-direction: column;
}
</style>
