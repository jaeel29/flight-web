import { defineNuxtPlugin } from 'nuxt/app';

export default defineNuxtPlugin(() => {
	// console.log('🟢 Hello');
	if (import.meta.client) {
		const savedTheme = localStorage.getItem('theme');
		const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
		const theme = savedTheme || systemTheme;

		document.documentElement.classList.add(theme);
	}
});
