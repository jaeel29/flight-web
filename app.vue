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
			innerHTML: `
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

