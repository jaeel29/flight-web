<template>
	<div class="layout-wrapper">
		<HeaderSearch v-if="!isHeaderHidden" />
		<slot />
		<!-- <Footer /> -->
	</div>
</template>

<script lang="ts" setup>
import Footer from '~/components/layout/footer.vue';
import HeaderHome from '~/components/layout/headerHome.vue';
import HeaderSearch from '~/components/layout/headerSearch.vue';

const { isHeaderHidden } = useHideHeader();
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
