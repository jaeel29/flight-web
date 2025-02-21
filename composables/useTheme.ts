import { ref, onMounted, onBeforeMount } from 'vue';

export const useTheme = () => {
	const theme = ref<'light' | 'dark'>('light');

	// Ensure theme logic runs only on the client
	if (import.meta.client) {
		const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
		const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
		const initialTheme = savedTheme || systemTheme;

		theme.value = initialTheme;
		document.documentElement.classList.remove('light', 'dark');
		document.documentElement.classList.add(initialTheme);
	}

	// Function to update the HTML class
	const updateThemeClass = (newTheme: 'light' | 'dark') => {
		if (import.meta.client) {
			document.documentElement.classList.remove('light', 'dark');
			document.documentElement.classList.add(newTheme);
		}
	};

	// Function to set the theme
	const setTheme = (newTheme: 'light' | 'dark', savePreference = true) => {
		if (theme.value !== newTheme) {
			// console.log('🟢', theme.value, newTheme);
			theme.value = newTheme;
			updateThemeClass(newTheme);
			if (savePreference && import.meta.client) {
				localStorage.setItem('theme', newTheme);
			}
		}
	};

	// Function to toggle the theme
	const toggleTheme = () => {
		const newTheme = theme.value === 'light' ? 'dark' : 'light';
		setTheme(newTheme);
	};

	// Ensure theme is correctly applied on mount
	onBeforeMount(() => {
		if (import.meta.client) {
			const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
			const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
			const initialTheme = savedTheme || systemTheme;

			setTheme(initialTheme, false);

			// Listen for system theme changes
			if (!savedTheme) {
				window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
					setTheme(e.matches ? 'dark' : 'light', false);
				});
			}
		}
	});

	return {
		theme,
		toggleTheme,
	};
};
