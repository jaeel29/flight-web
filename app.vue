<template>
	<NuxtLayout>
		<NuxtPage />
	</NuxtLayout>
</template>

<script setup lang="ts">
import { useHead } from 'nuxt/app'

useHead({
	script: [
		{
			children: `
          (function() {
            const savedTheme = localStorage.getItem('theme');
            const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
            const theme = savedTheme || systemTheme;

            document.documentElement.classList.add(theme);
          })();
        `,
			type: 'text/javascript',
		},
	],
});
</script>

<style>
.fade-enter-active,
.fade-leave-active {
	transition: all 0.6s ease-out;
	/* transition:
		opacity 0.8s ease-out,
		filter 0.8s ease-out; */
}

.fade-enter-from,
.fade-leave-to {
	opacity: 0;
	filter: blur(10px);
}
</style>
