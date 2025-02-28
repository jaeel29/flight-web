<template>
	<header class="header">
		<div class="header-content">
			<nav>
				<NuxtLink to="/">
					<Icon name="main:logo" size="36" mode="svg" />
				</NuxtLink>

				<div class="ctas">
					<!-- <button class="theme" @click="toggleTheme">Switch theme to {{ theme === 'dark' ? 'light' : 'dark' }}</button> -->

					<div :class="['theme', { 'theme-dark': theme === 'dark' }]" @click="toggleTheme">
						<Icon v-if="theme === 'dark'" name="icons:light-mode" size="20" mode="svg" />
						<Icon v-else name="icons:dark-mode" size="20" mode="svg" />
					</div>

					<NuxtLink to="login" class="login">
						<p>Login</p>
					</NuxtLink>
				</div>
			</nav>
		</div>
	</header>
</template>

<script setup lang="ts">
import { useTheme } from '~/composables/useTheme';

const { theme, toggleTheme } = useTheme();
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
	background-color: var(--base-white);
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
	color: var(--base-white);
	cursor: pointer;
	text-decoration: none;
}
</style>
