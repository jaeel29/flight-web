<template>
	<div class="flight-layout-wrapper">
		<HeaderHome />
		<slot />
	</div>
</template>

<script lang="ts" setup>
import HeaderHome from '~/components/headerHome.vue';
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
