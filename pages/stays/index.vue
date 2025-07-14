<template>
	<div class="wrapper">
		<div class="home-content">
			<div class="search-wrapper">
				<div class="search">
					<div class="search-content">
						<h1>Find Your Perfect Stay</h1>
						<p>Discover amazing hotels, apartments, and unique stays worldwide.</p>
					</div>

					<!-- Basic search form example -->
					<div class="search-form">
						<form @submit.prevent="searchHotels">
							<div class="form-group">
								<label>Country:</label>
								<select v-model="searchParams.countryCode" required>
									<option value="">Select Country</option>
									<option value="US">United States</option>
									<option value="FR">France</option>
									<option value="GB">United Kingdom</option>
									<option value="JP">Japan</option>
								</select>
							</div>

							<div class="form-group">
								<label>Check-in:</label>
								<input type="date" v-model="searchParams.checkin" required>
							</div>

							<div class="form-group">
								<label>Check-out:</label>
								<input type="date" v-model="searchParams.checkout" required>
							</div>

							<div class="form-group">
								<label>Adults:</label>
								<input type="number" v-model="searchParams.adults" min="1">
							</div>

							<button type="submit" :disabled="isLoading" class="search-button">
								{{ isLoading ? 'Searching...' : 'Search Hotels' }}
							</button>
						</form>
					</div>
				</div>
			</div>

			<!-- Search Results -->
			<div v-if="hotels.length > 0" class="search-results">
				<h2>Search Results</h2>
				<div class="hotels-grid">
					<div v-for="hotel in hotels" :key="hotel.id" class="hotel-card">
						<img :src="hotel.main_photo_url" :alt="hotel.name" class="hotel-image">
						<div class="hotel-info">
							<h3>{{ hotel.name }}</h3>
							<p class="hotel-location">{{ hotel.city }}, {{ hotel.country }}</p>
							<p class="hotel-rating">{{ hotel.star_rating }} Stars</p>
							<p class="hotel-price">From ${{ hotel.prices.price }}/night</p>
						</div>
					</div>
				</div>
			</div>

			<!-- Error Message -->
			<div v-if="error" class="error-message">
				{{ error }}
			</div>

			<div class="stays-banner">
				<div class="stays-content">
					<h3>Summer Escape: Save up to 30%</h3>
					<p>
						Book your dream vacation now and save big on premium hotels and resorts. Limited time offer with exclusive member benefits.
					</p>
					<NuxtLink to="/stays/search" class="cta-button">Search Hotels</NuxtLink>
				</div>
			</div>

			<div class="features-section">
				<h2>Why Choose Our Stays</h2>
				<div class="features-grid">
					<div class="feature-card">
						<div class="feature-icon">🏨</div>
						<h4>Premium Hotels</h4>
						<p>Hand-picked luxury hotels with exceptional service and amenities.</p>
					</div>
					<div class="feature-card">
						<div class="feature-icon">💰</div>
						<h4>Best Prices</h4>
						<p>Guaranteed lowest prices with exclusive member discounts.</p>
					</div>
					<div class="feature-card">
						<div class="feature-icon">🛡️</div>
						<h4>Secure Booking</h4>
						<p>Safe and secure booking process with 24/7 customer support.</p>
					</div>
				</div>
			</div>

			<div class="destinations-section">
				<div class="destinations-header">
					<h2>Popular Destinations</h2>
					<p>Explore the world's most beautiful places</p>
				</div>
				<div class="destinations-grid">
					<div class="destination-card">
						<div class="destination-image">
							<div class="placeholder-image">Paris</div>
						</div>
						<h4>Paris, France</h4>
						<p>From $120/night</p>
					</div>
					<div class="destination-card">
						<div class="destination-image">
							<div class="placeholder-image">Tokyo</div>
						</div>
						<h4>Tokyo, Japan</h4>
						<p>From $95/night</p>
					</div>
					<div class="destination-card">
						<div class="destination-image">
							<div class="placeholder-image">New York</div>
						</div>
						<h4>New York, USA</h4>
						<p>From $180/night</p>
					</div>
					<div class="destination-card">
						<div class="destination-image">
							<div class="placeholder-image">London</div>
						</div>
						<h4>London, UK</h4>
						<p>From $150/night</p>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { ref, reactive } from 'vue';
import { useLiteAPI } from '~/composables/useLiteAPI';
import type { HotelSearchParams, Hotel } from '~/composables/useLiteAPI';

// Example of how to use the liteAPI composable
const { searchHotels: searchHotelsAPI } = useLiteAPI();

const isLoading = ref(false);
const error = ref('');
const hotels = ref<Hotel[]>([]);

const searchParams = reactive<HotelSearchParams>({
	checkin: '',
	checkout: '',
	countryCode: '',
	adults: 1,
	children: 0,
	currency: 'USD',
	limit: 10,
	offset: 0,
});

const searchHotels = async () => {
	isLoading.value = true;
	error.value = '';

	try {
		const response = await searchHotelsAPI(searchParams);
		hotels.value = response.data;
	} catch (err: any) {
		error.value = err.message || 'Failed to search hotels';
		console.error('Search error:', err);
	} finally {
		isLoading.value = false;
	}
};

// Set default dates (tomorrow and day after)
const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);
const dayAfter = new Date();
dayAfter.setDate(dayAfter.getDate() + 2);

searchParams.checkin = tomorrow.toISOString().split('T')[0];
searchParams.checkout = dayAfter.toISOString().split('T')[0];
</script>

<style scoped lang="scss">
.wrapper {
	height: 100%;
	padding: 24px;
	transition: all 0.3s ease-out;
	min-height: 100vh;
	transition: all 0.6s ease-out;
	padding-bottom: 40px;
}

.home-content {
	max-width: 1200px;
	margin: 0 auto;
	display: flex;
	flex-direction: column;
	gap: 40px;
}

.search-wrapper {
	display: flex;
	align-items: center;
	justify-content: center;
	padding-top: 80px;
	position: relative;
	z-index: 10;

	@media (max-width: 600px) {
		padding-top: 28px;
	}
}

.search {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 40px;
	flex: 1;

	&-content {
		display: flex;
		flex-direction: column;
		gap: 12px;

		h1 {
			color: var(--headline-color);
			font-family: var(--font-libre);
			font-size: 38px;
			font-style: italic;
			line-height: normal;
			text-align: center;
		}

		p {
			color: var(--body-color);
			text-align: center;
			font-size: 20px;
			line-height: normal;
		}
	}

	@media (max-width: 600px) {
		gap: 40px;
		width: 100%;

		&-content {
			h1 {
				font-size: 28px;
			}

			p {
				font-size: 16px;
			}
		}
	}
}

.search-form {
	background: white;
	padding: 24px;
	border-radius: 16px;
	box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
	max-width: 600px;
	margin: 20px auto;

	.form-group {
		margin-bottom: 16px;

		label {
			display: block;
			margin-bottom: 4px;
			font-weight: 500;
			color: var(--headline-color);
		}

		input, select {
			width: 100%;
			padding: 8px 12px;
			border: 1px solid #ddd;
			border-radius: 8px;
			font-size: 14px;
		}
	}

	.search-button {
		width: 100%;
		background-color: var(--neutral-900);
		color: white;
		border: none;
		padding: 12px;
		border-radius: 8px;
		font-size: 16px;
		font-weight: 500;
		cursor: pointer;
		transition: all 0.3s ease-out;

		&:hover:not(:disabled) {
			background-color: var(--neutral-800);
		}

		&:disabled {
			background-color: #ccc;
			cursor: not-allowed;
		}
	}
}

.search-results {
	margin-top: 40px;

	h2 {
		font-family: var(--font-libre);
		font-size: 28px;
		color: var(--headline-color);
		margin-bottom: 24px;
		text-align: center;
	}

	.hotels-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
		gap: 24px;

		.hotel-card {
			background: white;
			border-radius: 16px;
			overflow: hidden;
			box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
			transition: transform 0.3s ease-out;

			&:hover {
				transform: translateY(-4px);
			}

			.hotel-image {
				width: 100%;
				height: 200px;
				object-fit: cover;
			}

			.hotel-info {
				padding: 16px;

				h3 {
					font-size: 18px;
					font-weight: 600;
					color: var(--headline-color);
					margin-bottom: 8px;
				}

				.hotel-location {
					color: var(--body-color);
					font-size: 14px;
					margin-bottom: 4px;
				}

				.hotel-rating {
					color: var(--body-color);
					font-size: 14px;
					margin-bottom: 8px;
				}

				.hotel-price {
					font-size: 16px;
					font-weight: 600;
					color: var(--headline-color);
				}
			}
		}
	}
}

.error-message {
	background-color: #fee;
	color: #c33;
	padding: 16px;
	border-radius: 8px;
	margin: 20px auto;
	max-width: 600px;
	text-align: center;
}

.stays-banner {
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	border-radius: 32px;
	height: 400px;
	position: relative;
	display: flex;
	align-items: center;
	justify-content: center;

	.stays-content {
		padding: 24px;
		max-width: 440px;
		background-color: rgba(255, 255, 255, 0.95);
		color: var(--neutral-900);
		border-radius: 16px;
		display: flex;
		flex-direction: column;
		gap: 16px;
		text-align: center;

		h3 {
			font-family: var(--font-libre);
			font-size: 24px;
			font-weight: 500;
		}

		p {
			font-size: 16px;
			font-weight: 400;
			color: var(--neutral-700);
		}

		.cta-button {
			background-color: var(--neutral-900);
			color: white;
			border: none;
			padding: 12px 24px;
			border-radius: 8px;
			font-size: 16px;
			font-weight: 500;
			cursor: pointer;
			transition: all 0.3s ease-out;
			align-self: center;
			margin-top: 8px;
			text-decoration: none;
			display: inline-block;

			&:hover {
				background-color: var(--neutral-800);
				transform: translateY(-2px);
			}
		}
	}
}

.features-section {
	display: flex;
	flex-direction: column;
	gap: 32px;
	text-align: center;

	h2 {
		font-family: var(--font-libre);
		font-size: 32px;
		font-weight: 500;
		color: var(--headline-color);
	}

	.features-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
		gap: 24px;
		margin-top: 16px;

		.feature-card {
			background-color: var(--white);
			border: 1px solid #f0f0f0;
			border-radius: 16px;
			padding: 32px 24px;
			display: flex;
			flex-direction: column;
			align-items: center;
			gap: 16px;
			transition: all 0.3s ease-out;

			&:hover {
				box-shadow: 0px 8px 24px rgba(0, 0, 0, 0.1);
				transform: translateY(-4px);
			}

			.feature-icon {
				font-size: 48px;
				margin-bottom: 8px;
			}

			h4 {
				font-size: 20px;
				font-weight: 500;
				color: var(--headline-color);
				margin-bottom: 8px;
			}

			p {
				color: var(--body-color);
				font-size: 16px;
				line-height: 1.5;
			}
		}
	}
}

.destinations-section {
	display: flex;
	flex-direction: column;
	gap: 32px;

	.destinations-header {
		text-align: center;

		h2 {
			font-family: var(--font-libre);
			font-size: 32px;
			font-weight: 500;
			color: var(--headline-color);
			margin-bottom: 8px;
		}

		p {
			color: var(--body-color);
			font-size: 18px;
		}
	}

	.destinations-grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
		gap: 24px;

		.destination-card {
			background-color: var(--white);
			border: 1px solid #f0f0f0;
			border-radius: 16px;
			overflow: hidden;
			transition: all 0.3s ease-out;
			cursor: pointer;

			&:hover {
				box-shadow: 0px 8px 24px rgba(0, 0, 0, 0.1);
				transform: translateY(-4px);
			}

			.destination-image {
				height: 200px;
				background: linear-gradient(45deg, #f0f0f0, #e0e0e0);
				display: flex;
				align-items: center;
				justify-content: center;
				position: relative;

				.placeholder-image {
					font-size: 24px;
					font-weight: 500;
					color: var(--neutral-600);
				}
			}

			h4 {
				font-size: 18px;
				font-weight: 500;
				color: var(--headline-color);
				padding: 16px 16px 8px;
			}

			p {
				color: var(--body-color);
				font-size: 16px;
				font-weight: 500;
				padding: 0 16px 16px;
			}
		}
	}
}
</style>