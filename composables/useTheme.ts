import { onBeforeMount, onMounted, ref } from 'vue';

export const useTheme = () => {
	const theme = ref<'light' | 'dark'>('light');

	// Ensure theme logic runs only on the client
	if (import.meta.client) {
		const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
		const initialTheme = savedTheme || 'light'; // Default to light theme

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
			const initialTheme = savedTheme || 'light'; // Default to light theme

			setTheme(initialTheme, false);

			// Only listen for system theme changes if user hasn't set a preference
			// and wants to follow system preference (removed auto-follow behavior)
		}
	});

	return {
		theme,
		toggleTheme,
	};
};
