import type { PrebookRequest, PrebookResponse } from '~/types/liteAPI/booking/prebook';
import { readonly, ref } from 'vue';

/**
 * Composable for handling hotel booking prebook operations
 *
 * @example
 * ```ts
 * const { createPrebook, isLoading, error, data } = usePrebook();
 *
 * try {
 *   const result = await createPrebook({
 *     offerId: 'room-offer-123',
 *     sessionId: 'session-456'
 *   });
 *   console.log('Prebook created:', result);
 * } catch (err) {
 *   console.error('Prebook failed:', err);
 * }
 * ```
 */
export const usePrebook = () => {
	// Reactive state
	const isLoading = ref(false);
	const error = ref<string | null>(null);
	const data = ref<PrebookResponse | null>(null);

	/**
	 * Create a prebook with the LiteAPI
	 */
	const createPrebook = async (requestData: PrebookRequest): Promise<PrebookResponse> => {
		isLoading.value = true;
		error.value = null;
		data.value = null;

		try {
			console.log('🔄 Creating prebook with composable...');
			console.log('📡 Prebook request data:', requestData);

			// Call prebook API using useFetch
			const { data: prebookResponse, error: prebookError } = await useFetch<PrebookResponse>(
				'/api/liteapi/booking/prebook',
				{
					method: 'POST',
					body: requestData,
					server: false, // Client-side only for user actions
					key: `prebook-${requestData.offerId}-${Date.now()}`, // Unique key to prevent caching
				}
			);

			if (prebookError.value) {
				// Safely extract error message from Nuxt error object
				let errorMessage = 'Failed to create prebook';

				if (typeof prebookError.value === 'string') {
					errorMessage = prebookError.value;
				} else if (prebookError.value.data?.message && typeof prebookError.value.data.message === 'string') {
					errorMessage = prebookError.value.data.message;
				} else if (prebookError.value.data?.statusMessage && typeof prebookError.value.data.statusMessage === 'string') {
					errorMessage = prebookError.value.data.statusMessage;
				} else if (prebookError.value.statusMessage && typeof prebookError.value.statusMessage === 'string') {
					errorMessage = prebookError.value.statusMessage;
				} else if (prebookError.value.message && typeof prebookError.value.message === 'string') {
					errorMessage = prebookError.value.message;
				}

				error.value = errorMessage;
				throw new Error(errorMessage);
			}

			if (!prebookResponse.value) {
				const errorMessage = 'No response from prebook API';
				error.value = errorMessage;
				throw new Error(errorMessage);
			}

			console.log('✅ Prebook created successfully:', prebookResponse.value);

			// Store successful response
			data.value = prebookResponse.value;

			return prebookResponse.value;
		} catch (err: any) {
			console.error('❌ Failed to create prebook:', err);

			// Ensure error is set with safe error message extraction
			if (!error.value) {
				let errorMessage = 'Unknown error occurred during prebook creation';

				if (typeof err === 'string') {
					errorMessage = err;
				} else if (err?.message && typeof err.message === 'string') {
					errorMessage = err.message;
				} else if (err?.statusMessage && typeof err.statusMessage === 'string') {
					errorMessage = err.statusMessage;
				} else if (err?.data?.message && typeof err.data.message === 'string') {
					errorMessage = err.data.message;
				} else if (err?.data?.statusMessage && typeof err.data.statusMessage === 'string') {
					errorMessage = err.data.statusMessage;
				}

				error.value = errorMessage;
			}

			throw err;
		} finally {
			isLoading.value = false;
		}
	};

	/**
	 * Reset the composable state
	 */
	const reset = () => {
		isLoading.value = false;
		error.value = null;
		data.value = null;
	};

	return {
		// State
		isLoading: readonly(isLoading),
		error: readonly(error),
		data: readonly(data),

		// Methods
		createPrebook,
		reset,
	};
};
