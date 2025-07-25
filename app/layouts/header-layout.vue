<template>
	<div class="layout-wrapper" :key="$route.fullPath">
		<HeaderDefault v-show="!isHeaderHidden" />
		<slot />
	</div>
</template>

<script lang="ts" setup>
import HeaderDefault from '~/components/layout/Header-default.vue';

const { isHeaderHidden } = useHideHeader();
</script>

<style scoped>
.layout-wrapper {
	min-height: 100vh;
	width: 100vw;
	display: flex;
	flex-direction: column;
	background: var(--white);
}
</style>
