<template>
	<div class="login-layout">
		<slot />
	</div>
</template>

<script lang="ts" setup>
import HeaderHome from '~/components/layout/headerHome.vue';
</script>

<style scoped>
.login-layout {
	min-height: 100vh;
	width: 100vw;
	background-color: var(--surface-bg-flights);
	display: flex;
	flex-direction: column;
	/* background-color: yellow; */
	background: var(--neutral-100);
}
</style>
