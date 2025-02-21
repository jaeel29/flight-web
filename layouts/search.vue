<template>
	<div class="wrapper">
		<HeaderHome />
		<slot />
	</div>
</template>

<script lang="ts" setup>
import HeaderHome from '~/components/headerHome.vue';
</script>

<style scoped>
.wrapper {
	/* height: 100vh; */
	width: 100%;
	background-color: var(--neutral-100);
}
</style>
