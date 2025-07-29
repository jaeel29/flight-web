<template>
	<div class="search-layout-wrapper" :key="$route.fullPath">
		<SearchHeader />
		<slot />
	</div>
</template>

<script lang="ts" setup>
import SearchHeader from '~/components/layout/SearchHeader.vue';
</script>

<style scoped>
.search-layout-wrapper {
	min-height: 100vh;
	min-height: 100dvh;
	width: 100vw;
	display: flex;
	flex-direction: column;
	background: var(--white);
	padding-top: env(safe-area-inset-top, 0);
	padding-bottom: env(safe-area-inset-bottom, 0);
}
</style>