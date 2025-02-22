<template>
	<header class="header container">
		<nav>
			<NuxtLink to="/">
				<Icon name="main:logo" size="36" mode="svg" />
			</NuxtLink>

			<div class="ctas">
				<button class="theme" @click="toggleTheme">Switch theme to {{ theme === 'dark' ? 'light' : 'dark' }}</button>
				<button class="login">Login</button>
			</div>
		</nav>
	</header>
</template>

<script setup lang="ts">
import { useTheme } from '~/composables/useTheme';

const { theme, toggleTheme } = useTheme();
</script>

<style scoped>
.header {
	/* padding: 1rem; */
	/* background-color: var(--background); */
	color: var(--text);
	height: 80px;
	display: flex;
	align-items: center;
	justify-content: center;
	/* border: 1px solid red; */
	position: sticky;
	top: 0;
	width: 100%;
}

nav {
	/* border: 1px solid red; */
	display: flex;
	justify-content: space-between;
	align-items: center;
	width: 100%;
}

.ctas {
	display: flex;
	align-items: center;
	gap: 10px;
}

.theme {
	display: flex;
	align-items: center;
	padding: 6px 8px;
	gap: 8px;
	padding: 8px 16px;
	border-radius: 40px;
	border: 1px solid rgba(7, 12, 17, 0.1);
	background-color: var(--base-white);
	cursor: pointer;
	font-size: 14px;
	letter-spacing: -0.14px;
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
	color: var(--base-white);
	cursor: pointer;
}
</style>
