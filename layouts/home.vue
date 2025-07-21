<template>
	<div class="layout-wrapper">
		<!-- <HeaderSearch /> -->
		<slot />
		<!-- <Footer /> -->
	</div>
</template>

<script lang="ts" setup>
import Footer from '~/components/footer.vue';
import HeaderHome from '~/components/headerHome.vue';
</script>

<style scoped>
.layout-wrapper {
	min-height: 100vh;
	overflow: hidden;
	/* height: 100vh; */
	width: 100vw;
	/* background-color: var(--surface-bg-flights); */
	display: flex;
	flex-direction: column;
	/* background-color: yellow; */
	background: var(--bg-gradient);
	background: var(--white);
}
</style>
