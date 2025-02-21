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
	height: 100vh;
	width: 100%;
	overflow: hidden;
	/* background-color: yellow; */
	background: var(--bg-gradient);
}
</style>
