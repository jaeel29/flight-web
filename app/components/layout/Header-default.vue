<template>
	<header class="header">
		<div class="header-content">
			<nav>
				<NuxtLink to="/" >
					<Icon name="main:logo" size="36" mode="svg" />
				</NuxtLink>

				<div class="ctas">
					<div :class="['theme', { 'theme-dark': theme === 'dark' }]" @click="toggleTheme">
						<Icon v-if="theme === 'dark'" name="icons:light-mode" size="20" mode="svg" />
						<Icon v-else name="icons:dark-mode" size="20" mode="svg" />
					</div>

					<Button variant="outline" @click="navigateTo('/login')">
						<Icon name="lucide:user" size="16" />
						Sign in
					</Button>
				</div>
			</nav>
		</div>
	</header>
</template>

<script setup lang="ts">
import { useTheme } from '~/composables/useTheme';
import { navigateTo } from 'nuxt/app';
import Button from '~/components/ui/button.vue';

const { theme, toggleTheme } = useTheme();

</script>

<style scoped>
.header {
	position: sticky;
	top: 0;
	z-index: 100;
	padding: 0 24px;
	color: var(--body-color);
	height: 80px;
	display: flex;
	align-items: center;
	justify-content: center;
	background: var(--bg-surface);
	backdrop-filter: blur(8px);
	border-bottom: 1px solid var(--neutral-100);
}

@media (max-width: 768px) {
	.header {
		padding: 0 16px;
		height: 70px;
	}
}

.header-content {
	max-width: 1200px;
	width: 100%;
	margin: 0 auto;
	position: relative;
}

nav {
	display: flex;
	justify-content: space-between;
	align-items: center;
	width: 100%;
}

.ctas {
	display: flex;
	align-items: center;
	gap: 12px;
}

.theme {
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 8px;
	border-radius: 40px;
	border: 1px solid var(--neutral-300);
	background-color: var(--neutral-100);
	cursor: pointer;
	transition: all 0.2s ease;
	width: 40px;
	height: 40px;
}

.theme:hover {
	background-color: var(--neutral-200);
}

.theme-dark {
	background-color: var(--neutral-900);
	border-color: var(--neutral-700);
}

.theme-dark:hover {
	background-color: var(--neutral-800);
}

@media (max-width: 480px) {
	.header {
		padding: 0 12px;
	}

	.ctas {
		gap: 8px;
	}
}
</style>
