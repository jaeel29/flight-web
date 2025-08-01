<template>
	<div class="layout-wrapper" :key="$route.fullPath">
		<!-- <HeaderDefault /> -->
		<slot />
	</div>
</template>

<script lang="ts" setup>
// import HeaderDefault from '~/components/layout/Header-default.vue';

// const { isHeaderHidden } = useHideHeader();
</script>

<style scoped>
.layout-wrapper {
	min-height: 100vh;
	min-height: 100dvh; /* Dynamic viewport height for mobile browsers */
	width: 100vw;
	display: flex;
	flex-direction: column;
	background: var(--white);
	padding-top: env(safe-area-inset-top, 0); /* Safe area for mobile notch */
	padding-bottom: env(safe-area-inset-bottom, 0); /* Safe area for mobile home indicator */
}
</style>
