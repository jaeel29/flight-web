/**
 * Composable to manage header visibility state
 * Allows sharing header visibility state between page and layout components
 */

export const useHideHeader = () => {
	// Global state for header visibility - always start with header visible to prevent hydration mismatches
	const isHeaderHidden = useState('hideHeader', () => false);

	// Set header visibility state
	const setHeaderHidden = (hidden: boolean) => {
		// Only update if we're on the client side to prevent hydration mismatches
		if (process.client) {
			isHeaderHidden.value = hidden;
		}
	};

	// Get header visibility state
	const getHeaderHidden = () => {
		return isHeaderHidden.value;
	};

	return {
		isHeaderHidden: readonly(isHeaderHidden),
		setHeaderHidden,
		getHeaderHidden
	};
}; 