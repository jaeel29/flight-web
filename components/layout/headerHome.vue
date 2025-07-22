<template>
	<header class="header">
		<div class="header-content">
			<nav>
				<NuxtLink to="/">
					<Icon name="main:logo" size="36" mode="svg" />
				</NuxtLink>
				<!-- Tabs Section -->

				<div class="ctas">
					<!-- <button class="theme" @click="toggleTheme">Switch theme to {{ theme === 'dark' ? 'light' : 'dark' }}</button> -->

					<div :class="['theme', { 'theme-dark': theme === 'dark' }]" @click="toggleTheme">
						<Icon v-if="theme === 'dark'" name="icons:light-mode" size="20" mode="svg" />
						<Icon v-else name="icons:dark-mode" size="20" mode="svg" />
					</div>

					<!-- <NuxtLink to="login" class="login">
						<p>Login</p>
					</NuxtLink> -->
				</div>
			</nav>
		</div>
	</header>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { useTheme } from '~/composables/useTheme';

const { theme, toggleTheme } = useTheme();
const route = useRoute();

// Check if flights tab should be active (for index or /flight routes)
const isFlightsActive = computed(() => {
	return route.path === '/' || route.path === '/flight' || route.path.startsWith('/flights');
});

// Check if stays tab should be active (for stays-related routes)
const isStaysActive = computed(() => {
	return route.path.startsWith('/stays');
});
</script>

<style scoped>
.header {
	position: sticky;
	top: 0;
	z-index: 100;
	padding: 0 24px;

	color: var(--text);
	height: 80px;
	display: flex;
	align-items: center;
	justify-content: center;
	/* border: 1px solid red; */

	background: rgba(250, 253, 254, 0.01);
	backdrop-filter: blur(8px);
	/* background-color: red; */
}

.header-content {
	max-width: 1200px;
	width: 100%;
	margin: 0 auto;
}

nav {
	/* border: 1px solid red; */
	display: flex;
	justify-content: space-between;
	align-items: center;
	width: 100%;
}

.tabs {
	display: flex;
	align-items: center;
	gap: 4px;
	background-color: var(--neutral-100);
	padding: 4px;
	border-radius: 40px;
	border: 1px solid rgba(7, 12, 17, 0.1);
}

.tab {
	display: flex;
	align-items: center;
	gap: 6px;
	padding: 8px 16px;
	border-radius: 36px;
	border: none;
	background: transparent;
	cursor: pointer;
	font-size: 14px;
	font-weight: 500;
	letter-spacing: -0.14px;
	color: var(--text);
	transition: all 0.2s ease;
	white-space: nowrap;
	text-decoration: none;
}

.tab:hover {
	background-color: var(--neutral-200);
}

.tab :deep(svg path) {
	stroke: var(--neutral-600);
	transition: all 0.2s ease;
}

.tab.active {
	background-color: var(--white);
	color: var(--text);
	box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.tab.active :deep(svg path), .tab.active :deep(svg rect), .tab.active :deep(svg circle) {
	stroke: var(--primary-500);
}


/* Dark theme overrides */
.theme-dark ~ .tabs,
:global(.dark) .tabs {
	background-color: var(--neutral-900);
	border-color: rgba(255, 255, 255, 0.1);
}



.ctas {
	display: flex;
	align-items: center;
	gap: 6px;
}

.theme {
	display: flex;
	align-items: center;
	gap: 8px;
	padding: 8px 12px;
	border-radius: 40px;
	border: 1px solid rgba(7, 12, 17, 0.1);
	background-color: var(--white);
	cursor: pointer;
	font-size: 14px;
	letter-spacing: -0.14px;
	background-color: var(--neutral-100);
}

.theme-dark {
	background-color: var(--neutral-900);
}

.login {
	display: flex;
	padding: 8px 16px;
	justify-content: center;
	align-items: center;
	gap: 8px;
	font-size: 14px;
	border-radius: 24px;
	letter-spacing: -0.14px;
	border: 0;
	background: #070c11;
	color: var(--white);
	cursor: pointer;
	text-decoration: none;
}
</style>
