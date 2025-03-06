<template>
	<NuxtLayout>
		<NuxtPage />
	</NuxtLayout>
</template>

<script setup lang="ts">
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
	transition: all 0.6s;
}
.fade-enter-from,
.fade-leave-to {
	opacity: 0;
	filter: blur(10px);
	/* backdrop-filter: blur(18px); */
}
</style>
