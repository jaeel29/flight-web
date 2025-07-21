<template>
	<div class="hotel-search-page">
		<div class="container-wrapper">
			<TransitionGroup name="container-item" tag="div">
				<!-- Error Message -->
				<Transition key="error" name="error-fade">
					<div v-if="error" class="error-section">
						<div class="container">
							<div class="error-message">
								<Icon name="icons:cancel" mode="svg" size="24" />
								{{ error }}

								<Icon name="icons:close" mode="svg" size="20" class="error-dismiss" @click="clearError" />
							</div>
						</div>
					</div>
				</Transition>

				<!-- Search Header -->
				<div key="search-header" class="search-header">
					<div class="container">
						<div class="header-content">
							<h1>Find the Best Hotels</h1>
							<!-- <p>Discover amazing stays for your next trip</p> -->
						</div>

						<!-- Search Form -->
						<div class="search-form">
							<div class="search-inputs" @keydown.enter="handleSearch">
								<div class="input-group">
									<!-- <label>Destination</label> -->
									<input
										type="text"
										v-model="searchParams.cityName"
										placeholder="Where are you going?"
										class="input-base"
										@keydown.enter="handleSearch"
									/>
								</div>

								<div class="input-group">
									<InputSearch
										v-model="dateRange"
										type="datePicker"
										icon="calendar"
										placeholder="Check-in and check-out dates"
									/>
								</div>

								<div class="input-group">
									<InputSearch
										v-model="passengers"
										type="passengers"
										icon="users"
										placeholder="Select guests"
									/>
								</div>

								<!-- :disabled="isLoading || !searchParams.cityName" -->
								<Button @click="handleSearch" label="Search" size="large" variant="primary">
									<Icon v-if="isLoading" name="icons:clock" class="loading-icon" size="24" />
									<Icon v-else name="icons:search" size="24" />
									{{ isLoading ? 'Searching...' : 'Search Hotels' }}
								</Button>

								<!-- Quick test button -->
								<!-- <Button @click="testQuickSearch" type="button" label="Test NYC" size="large" variant="danger" /> -->
							</div>
						</div>
					</div>
				</div>
			</TransitionGroup>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted } from 'vue';
import { useHead, useRouter, useRoute, navigateTo, definePageMeta } from '#imports';
import type { HotelSearchParams } from '~/types/liteAPI/search-params';
import type { PassengersType } from '~/types/search';
import Button from '~/components/button.vue';

// SEO and meta
useHead({
	title: 'Search Hotels - Find Your Perfect Stay',
	meta: [{ name: 'description', content: 'Search and discover hotels worldwide with liteAPI.' }],
});

definePageMeta({
	layout: 'home',
});

// Composables
const router = useRouter();
const route = useRoute();

// Reactive state
const isLoading = ref(false);
const error = ref('');

// Search parameters
const searchParams = reactive<HotelSearchParams>({
	cityName: '',
	checkin: '',
	checkout: '',
	adults: 2,
});

// Form inputs
const dateRange = ref('');
const passengers = ref<PassengersType>({
	adults: 2,
	children: [],
	infantsOnLap: 0,
	students: 0,
});

// Set default dates (today and tomorrow)
const setDefaultDates = () => {
	const today = new Date();
	const tomorrow = new Date(today);
	tomorrow.setDate(tomorrow.getDate() + 1);

	const checkinDate = today.toISOString().split('T')[0];
	const checkoutDate = tomorrow.toISOString().split('T')[0];

	dateRange.value = `${checkinDate} → ${checkoutDate}`;
};

// Search function
const handleSearch = async () => {
	console.log('🚀 Frontend: handleSearch called');
	console.log('📍 Frontend: searchParams:', JSON.stringify(searchParams, null, 2));
	console.log('📅 Frontend: dateRange:', dateRange.value);
	console.log('👥 Frontend: passengers:', JSON.stringify(passengers.value, null, 2));

	if (!searchParams.cityName || searchParams.cityName.trim() === '') {
		error.value = 'Please enter a city name';
		console.log('❌ Frontend: No city name provided');
		return;
	}

	if (!dateRange.value || dateRange.value.trim() === '') {
		error.value = 'Please select check-in and check-out dates';
		console.log('❌ Frontend: No dates provided');
		return;
	}

	// Parse date range into checkin and checkout dates
	let checkin = '';
	let checkout = '';

	try {
		// Handle both formats: "YYYY-MM-DD → YYYY-MM-DD" and "YYYY-MM-DD to YYYY-MM-DD"
		if (dateRange.value.includes(' → ')) {
			const dates = dateRange.value.split(' → ');
			checkin = dates[0].trim();
			checkout = dates[1].trim();
		} else if (dateRange.value.includes(' to ')) {
			const dates = dateRange.value.split(' to ');
			checkin = dates[0].trim();
			checkout = dates[1].trim();
		} else {
			// Fallback: use today and tomorrow if parsing fails
			const today = new Date();
			const tomorrow = new Date(today);
			tomorrow.setDate(tomorrow.getDate() + 1);

			checkin = today.toISOString().split('T')[0];
			checkout = tomorrow.toISOString().split('T')[0];

			console.log('⚠️ Frontend: Could not parse date range, using default dates');
		}
	} catch (err) {
		// Fallback dates
		const today = new Date();
		const tomorrow = new Date(today);
		tomorrow.setDate(tomorrow.getDate() + 1);

		checkin = today.toISOString().split('T')[0];
		checkout = tomorrow.toISOString().split('T')[0];

		console.log('⚠️ Frontend: Date parsing failed, using default dates');
	}

	console.log('📅 Frontend: Parsed dates - checkin:', checkin, 'checkout:', checkout);

	// Update searchParams with the parsed dates
	searchParams.checkin = checkin;
	searchParams.checkout = checkout;
	searchParams.adults = passengers.value.adults || 2;

	// Prepare search parameters for the new API
	const searchData = {
		cityName: searchParams.cityName,
		checkin,
		checkout,
		adults: searchParams.adults,
		currency: 'USD',
		guestNationality: 'US',
	};

	console.log('✅ Frontend: Search data prepared:', JSON.stringify(searchData, null, 2));
	isLoading.value = true;
	error.value = '';

	try {
		console.log('🔍 Frontend: Redirecting to search page with params:', searchData);

		// Don't set countryCode here - let the backend resolve it dynamically
		// The server will use the liteAPI places endpoint to determine the country

		// Redirect to search page with query parameters - add timestamp to prevent caching
		const query = {
			city: searchParams.cityName,
			checkin: searchParams.checkin,
			checkout: searchParams.checkout,
			adults: searchParams.adults.toString(),
			currency: 'USD',
			guestNationality: 'US',
			// Add timestamp to force fresh navigation and prevent caching issues
			t: Date.now().toString(),
		};

		// Use navigateTo with replace: true to avoid caching issues
		await navigateTo(
			{
				path: '/hotel/search',
				query,
			},
			{ replace: false }
		);

		console.log('✅ Frontend: Redirected to search page');
	} catch (err: any) {
		// Handle different types of errors with user-friendly messages
		if (err.statusCode === 504) {
			error.value =
				'The search is taking longer than expected. Please try again or search for a different destination.';
		} else if (err.statusCode === 503) {
			error.value =
				'Unable to connect to the hotel search service. Please check your internet connection and try again.';
		} else if (err.statusCode === 400) {
			error.value = 'Please check your search criteria and try again.';
		} else {
			error.value = err.message || 'Failed to search hotels. Please try again.';
		}
		console.error('💥 Frontend: Search error:', err);
	} finally {
		isLoading.value = false;
		console.log('🏁 Frontend: Search process finished');
	}
};

// Quick test function
const testQuickSearch = () => {
	searchParams.cityName = 'New York';
	// Use default dates
	setDefaultDates();
	passengers.value.adults = 2;

	handleSearch();
};

// Clear error function
const clearError = () => {
	error.value = '';
};

// Clear form function to prevent state persistence
const clearForm = () => {
	searchParams.cityName = '';
	searchParams.checkin = '';
	searchParams.checkout = '';
	searchParams.adults = 2;
	dateRange.value = '';
	passengers.value = {
		adults: 2,
		children: [],
		infantsOnLap: 0,
		students: 0,
	};
	error.value = '';
	// Reset to default dates
	setDefaultDates();
};

// No need for image error handler since it's in the component

// Initialize with default dates
onMounted(() => {
	// Set default dates
	if (!dateRange.value) {
		setDefaultDates();
	}
});

// Clear form when page is activated (user navigates back)
// onActivated(() => {
// 	console.log('🔄 Index page activated - clearing form to prevent stale data');
// 	clearForm();
// });
</script>

<style scoped lang="scss">
.hotel-search-page {
	height: 100vh;
	background-image: url('/images/hero-bg.png');
	background-size: cover;
	background-position: center;


	.container-wrapper {
		transition: all 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
		height: 100%;

		& > div {
			height: 100%;
		}
	}

	// Consistent 1200px container for all sections
	.container {
		max-width: 1200px;
		margin: 0 auto;
		padding: 0 24px;
		height: 100%;

		@media (max-width: $br-tablet) {
			padding: 0 20px;
		}

		@media (max-width: $br-mobile) {
			padding: 0 16px;
		}
	}

	// Section spacing
	.error-section {
		padding: 40px 0;

		@media (max-width: $br-tablet) {
			padding: 32px 0;
		}

		@media (max-width: $br-mobile) {
			padding: 24px 0;
		}
	}
}

.search-header {
	width: 100%;
	height: 100%;
	margin: 0 auto;
	min-height: 600px;
	display: flex;
	flex-direction: column;
	justify-content: center;
	align-items: center;
	transition: all 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
	/* background-color: var(--bg-surface-secondary); */

	.container {
		height: 100%;
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
	}

	@media (max-width: $br-tablet) {
		margin: 16px 0;
		padding: 40px 20px 32px;
		min-height: 350px;
		border-radius: 24px;
	}

	@media (max-width: $br-mobile) {
		margin: 12px 0;
		padding: 32px 16px 24px;
		min-height: 300px;
		border-radius: 20px;
	}

	.header-content {
		text-align: center;
		margin-bottom: 24px;

		@media (max-width: $br-tablet) {
			margin-bottom: 32px;
		}

		@media (max-width: $br-mobile) {
			margin-bottom: 24px;
		}

		h1 {
			font-family: var(--font-libre);
			font-size: 48px;
			font-weight: 700;
			color: var(--headline-color);
			/* margin-bottom: 12px; */

			@media (max-width: $br-tablet) {
				font-size: 32px;
				margin-bottom: 10px;
			}

			@media (max-width: $br-mobile) {
				font-size: 28px;
				margin-bottom: 8px;
			}
		}

		p {
			font-size: 16px;
			opacity: 0.9;
			margin: 0;
			color: var(--neutral-600);

			@media (max-width: $br-tablet) {
				font-size: 15px;
			}

			@media (max-width: $br-mobile) {
				font-size: 14px;
			}
		}
	}

	.search-form {
		z-index: 10;
		width: 80%;

		@media (max-width: $br-tablet) {
			padding: 16px;
		}

		@media (max-width: $br-mobile) {
			padding: 12px;
		}

		.search-inputs {
			position: relative;
			z-index: 0;
			display: grid;
			grid-template-columns: 2fr 1.5fr 1fr auto;
			gap: 8px;
			align-items: end;
			padding: 24px;

			&::before {
				content: '';
				position: absolute;
				width: 100%;
				height: 100%;
				/* background: linear-gradient(
					90deg,
					rgba(255, 21, 68, 0.8) 15%,
					rgba(255, 134, 20, 0.8) 50%,
					rgba(237, 225, 9, 0.8) 100%
				); */
				background: linear-gradient(
					90deg,
					rgba(255, 255, 255, 0.2) 0%,
					rgba(255, 255, 255, 0.1) 100%
				);
				border-radius: 20px;
				filter: blur(20px);
				z-index: -1;
				opacity: 0.8;
			}

			&::after {
				content: '';
				position: absolute;
				top: 0;
				left: 0;
				right: 0;
				bottom: 0;
				background: rgba(255, 255, 255, 0.9);
				backdrop-filter: blur(4px);
				/* box-shadow:
					0px 2px 8px 0px rgba(39, 36, 41, 0.1),
					0px 0px 2px 0px rgba(39, 36, 41, 0.1); */
				border-radius: 24px;
				z-index: -1;
			}

			@media (max-width: $br-desktop) {
				grid-template-columns: 1fr 1fr;
				gap: 16px;
				padding: 20px;
			}

			@media (max-width: $br-tablet) {
				grid-template-columns: 1fr;
				gap: 16px;
				padding: 20px;
			}

			@media (max-width: $br-mobile) {
				grid-template-columns: 1fr;
				gap: 12px;
				padding: 16px;

				&::before {
					top: 0px;
					left: 0px;
				}
			}

			.input-group {
				display: flex;
				flex-direction: column;
				gap: 8px;
				position: relative;
				z-index: 1;

				@media (max-width: $br-mobile) {
					gap: 6px;
				}

				label {
					font-size: 14px;
					font-weight: 500;
					color: var(--neutral-900);

					@media (max-width: $br-mobile) {
						font-size: 13px;
					}
				}

				// Ensure InputSearch components work properly
				:deep(.input-search) {
					width: 100%;

					.content .input {
						background: white;
						/* border: 1px solid var(--neutral-300); */

						&:focus {
							/* border-color: #667eea; */
							/* box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1); */
						}
					}
				}

				// Ensure dropdown appears above other elements
				:deep(.dropdown) {
					z-index: 1000;
				}
			}

			// Style the search button for better mobile experience
			:deep(.btn) {
				@media (max-width: $br-desktop) {
					grid-column: 1 / -1;
					justify-self: center;
					min-width: 200px;
					max-width: 300px;
				}

				@media (max-width: $br-mobile) {
					width: 100%;
					max-width: none;
				}
			}
		}
	}
}

.error-message {
	padding: 16px;
	background: rgba(220, 53, 69, 0.1);
	border: 1px solid rgba(220, 53, 69, 0.2);
	border-radius: 12px;
	color: #dc3545;
	display: flex;
	align-items: center;
	gap: 8px;
	position: relative;
	font-size: 14px;

	@media (max-width: $br-tablet) {
		margin: 24px auto;
		padding: 12px;
		font-size: 13px;
	}

	@media (max-width: $br-mobile) {
		margin: 16px auto;
		padding: 12px;
		font-size: 13px;
		align-items: flex-start;
		gap: 6px;
	}

	& :deep(svg path) {
		fill: rgba(220, 53, 69, 0.2);
		stroke: #dc3545;
	}

	.error-dismiss {
		background: none;
		border: none;
		padding: 2px;
		margin-left: auto;
		cursor: pointer;
		transition: all 0.2s ease;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;

		@media (max-width: $br-mobile) {
			padding: 4px;
		}

		& :deep(rect) {
			fill: var(--neutral-900);
		}

		& :deep(path) {
			stroke: var(--white);
		}
	}
}

// Error message transition styles
.error-fade-enter-active {
	transition: all 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.error-fade-leave-active {
	transition: all 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.error-fade-enter-from {
	opacity: 0;
	transform: scale(0.8) translateY(-10px);
	filter: blur(10px);
}

.error-fade-leave-to {
	opacity: 0;
	transform: scale(0.9) translateY(-5px);
	filter: blur(10px);
}

.error-fade-enter-to,
.error-fade-leave-from {
	opacity: 1;
	transform: scale(1) translateY(0);
	filter: blur(0);
}

// Container item transition styles
.container-item-enter-active {
	transition: all 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.container-item-leave-active {
	transition: all 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

.container-item-enter-from {
	opacity: 0;
	transform: translateY(20px);
	filter: blur(10px);
}

.container-item-leave-to {
	opacity: 0;
	transform: translateY(-10px);
	filter: blur(10px);
}

.container-item-move {
	transition: transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

// Additional responsive improvements
@media (max-width: $br-mobile) {
	.search-header {
		.search-form {
			.search-inputs {
				// Ensure all inputs stack vertically on mobile
				display: flex;
				flex-direction: column;
				gap: 16px;

				.input-group {
					width: 100%;
				}
			}
		}
	}
}
</style>
