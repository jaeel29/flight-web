<template>
	<div class="wishlist-page">
		<div class="container">
			<!-- Header -->
			<div class="page-header">
				<h1>My Wishlist</h1>
			</div>

			<!-- Wishlist Content -->
			<div class="wishlist-content">
				<!-- Stats -->
				<div class="wishlist-stats">
					<div class="stat-item">
						<span class="stat-number">{{ wishlistItems.length }}</span>
						<span class="stat-label">Saved Hotels</span>
					</div>
					<div class="stat-item">
						<span class="stat-number">{{ totalEstimatedCost }}</span>
						<span class="stat-label">Estimated Total</span>
					</div>
				</div>

				<!-- Wishlist List -->
				<div class="wishlist-list">
					<div v-if="isLoading" class="loading-state">
						<Icon name="lucide:loader-circle" size="32" mode="svg" />
						<p>Loading your wishlist...</p>
					</div>

					<div v-else-if="wishlistItems.length === 0" class="empty-state">
						<Icon name="lucide:heart-off" size="48" mode="svg" />
						<h3>Your wishlist is empty</h3>
						<p>Start exploring hotels and add them to your wishlist to save them for later.</p>
						<NuxtLink to="/" class="search-button">
							<Icon name="lucide:search" size="18" mode="svg" />
							Explore Hotels
						</NuxtLink>
					</div>

					<div v-else class="wishlist-grid">
						<div
							v-for="item in wishlistItems"
							:key="item.id"
							class="wishlist-card"
						>
							<div class="hotel-image">
								<img :src="item.image" :alt="item.name" />
								<button class="remove-button" @click="removeFromWishlist(item)">
									<Icon name="lucide:heart" size="16" mode="svg" />
								</button>
							</div>

							<div class="hotel-info">
								<div class="hotel-header">
									<h3>{{ item.name }}</h3>
									<div class="hotel-rating">
										<Icon name="lucide:star" size="14" mode="svg" />
										<span>{{ item.rating }}</span>
									</div>
								</div>

								<p class="hotel-location">{{ item.location }}</p>

								<div class="hotel-features">
									<span v-for="feature in item.features" :key="feature" class="feature-tag">
										{{ feature }}
									</span>
								</div>

								<div class="hotel-price">
									<div class="price-info">
										<span class="price">{{ formatPrice(item.price) }}</span>
										<span class="per-night">per night</span>
									</div>
									<button class="book-button" @click="bookHotel(item)">
										<Icon name="lucide:calendar" size="16" mode="svg" />
										Book Now
									</button>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue';
import { useHead } from 'nuxt/app';

// SEO
useHead({
	title: 'My Wishlist - My Account',
	meta: [{ name: 'description', content: 'View and manage your saved hotels.' }],
});

definePageMeta({
	layout: 'header-layout',
});

// Reactive state
const isLoading = ref(true);

// Sample wishlist data (in a real app, this would come from an API)
const wishlistItems = ref([
	{
		id: 1,
		name: 'Grand Hotel & Spa',
		location: 'New York, NY',
		image: '/images/hotels.png',
		rating: 4.8,
		price: 250,
		features: ['Free WiFi', 'Spa', 'Pool'],
	},
	{
		id: 2,
		name: 'Seaside Resort',
		location: 'Miami, FL',
		image: '/images/hotels.png',
		rating: 4.6,
		price: 180,
		features: ['Beach Access', 'Restaurant', 'Gym'],
	},
	{
		id: 3,
		name: 'Mountain View Lodge',
		location: 'Denver, CO',
		image: '/images/hotels.png',
		rating: 4.9,
		price: 320,
		features: ['Mountain View', 'Hiking', 'Restaurant'],
	},
	{
		id: 4,
		name: 'Urban Boutique Hotel',
		location: 'San Francisco, CA',
		image: '/images/hotels.png',
		rating: 4.7,
		price: 280,
		features: ['City View', 'Bar', 'Concierge'],
	},
]);

// Computed properties
const totalEstimatedCost = computed(() => {
	const total = wishlistItems.value.reduce((sum, item) => sum + item.price, 0);
	return formatPrice(total);
});

// Format price
const formatPrice = (price: number) => {
	return new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency: 'USD',
	}).format(price);
};

// Actions
const removeFromWishlist = (item: any) => {
	const index = wishlistItems.value.findIndex(i => i.id === item.id);
	if (index > -1) {
		wishlistItems.value.splice(index, 1);
	}
	// In a real app, you would also call an API to remove from wishlist
};

const bookHotel = (item: any) => {
	console.log('Book hotel:', item);
	// Navigate to booking page with hotel details
	// navigateTo(`/hotel/book?hotelId=${item.id}`);
};

// Load wishlist
const loadWishlist = async () => {
	isLoading.value = true;
	try {
		// Simulate API call
		await new Promise(resolve => setTimeout(resolve, 1000));
		// In a real app, you would fetch wishlist from your API
	} catch (error) {
		console.error('Failed to load wishlist:', error);
	} finally {
		isLoading.value = false;
	}
};

// Load data on mount
onMounted(() => {
	loadWishlist();
});
</script>

<style scoped lang="scss">
.wishlist-page {
	min-height: 100vh;
	background: var(--bg-surface);
	padding: 24px 0;

	.container {
		max-width: 1200px;
		margin: 0 auto;
		padding: 0 24px;
	}
}

.page-header {
	display: flex;
	align-items: center;
	gap: 24px;
	margin-bottom: 32px;

	.back-button {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 8px 16px;
		border-radius: 8px;
		text-decoration: none;
		color: var(--neutral-600);
		font-size: 14px;
		font-weight: 500;
		transition: all 0.2s ease;

		&:hover {
			background: var(--neutral-100);
			color: var(--neutral-900);
		}
	}

	h1 {
		font-size: 32px;
		font-weight: 600;
		color: var(--headline-color);
		margin: 0;
	}
}

.wishlist-content {
	.wishlist-stats {
		display: flex;
		gap: 24px;
		margin-bottom: 32px;
		padding: 24px;
		background: var(--white);
		border-radius: 16px;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);

		.stat-item {
			display: flex;
			flex-direction: column;
			align-items: center;
			gap: 4px;

			.stat-number {
				font-size: 24px;
				font-weight: 600;
				color: var(--primary-600);
			}

			.stat-label {
				font-size: 14px;
				color: var(--neutral-600);
			}
		}
	}
}

.loading-state,
.empty-state {
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	padding: 80px 20px;
	text-align: center;

	:deep(svg) {
		color: var(--neutral-400);
		margin-bottom: 16px;
	}

	h3 {
		font-size: 20px;
		font-weight: 600;
		color: var(--headline-color);
		margin: 0 0 8px 0;
	}

	p {
		font-size: 16px;
		color: var(--neutral-600);
		margin: 0 0 24px 0;
		max-width: 400px;
	}
}

.search-button {
	display: flex;
	align-items: center;
	gap: 8px;
	padding: 12px 24px;
	background: var(--primary-500);
	color: var(--white);
	border: none;
	border-radius: 8px;
	font-size: 14px;
	font-weight: 500;
	text-decoration: none;
	transition: all 0.2s ease;

	&:hover {
		background: var(--primary-600);
	}
}

.wishlist-grid {
	display: grid;
	grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
	gap: 24px;
}

.wishlist-card {
	background: var(--white);
	border-radius: 16px;
	box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
	overflow: hidden;
	transition: all 0.2s ease;

	&:hover {
		box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
		transform: translateY(-2px);
	}
}

.hotel-image {
	position: relative;
	height: 200px;
	overflow: hidden;

	img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.remove-button {
		position: absolute;
		top: 12px;
		right: 12px;
		width: 32px;
		height: 32px;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.9);
		border: none;
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		transition: all 0.2s ease;
		color: var(--red-500);

		&:hover {
			background: var(--red-500);
			color: var(--white);
		}
	}
}

.hotel-info {
	padding: 20px;

	.hotel-header {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		margin-bottom: 8px;

		h3 {
			font-size: 18px;
			font-weight: 600;
			color: var(--headline-color);
			margin: 0;
			flex: 1;
		}

		.hotel-rating {
			display: flex;
			align-items: center;
			gap: 4px;
			font-size: 14px;
			font-weight: 500;
			color: var(--neutral-600);

			:deep(svg) {
				color: var(--yellow-500);
			}
		}
	}

	.hotel-location {
		font-size: 14px;
		color: var(--neutral-600);
		margin: 0 0 16px 0;
	}

	.hotel-features {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-bottom: 20px;

		.feature-tag {
			padding: 4px 8px;
			background: var(--neutral-100);
			color: var(--neutral-700);
			border-radius: 12px;
			font-size: 12px;
			font-weight: 500;
		}
	}

	.hotel-price {
		display: flex;
		justify-content: space-between;
		align-items: center;

		.price-info {
			display: flex;
			flex-direction: column;

			.price {
				font-size: 20px;
				font-weight: 600;
				color: var(--headline-color);
			}

			.per-night {
				font-size: 12px;
				color: var(--neutral-500);
			}
		}

		.book-button {
			display: flex;
			align-items: center;
			gap: 6px;
			padding: 8px 16px;
			background: var(--primary-500);
			color: var(--white);
			border: none;
			border-radius: 8px;
			font-size: 14px;
			font-weight: 500;
			cursor: pointer;
			transition: all 0.2s ease;

			&:hover {
				background: var(--primary-600);
			}
		}
	}
}

/* Mobile responsive */
@media (max-width: $br-tablet) {
	.wishlist-page {
		padding: 16px 0;

		.container {
			padding: 0 16px;
		}
	}

	.page-header {
		flex-direction: column;
		align-items: flex-start;
		gap: 16px;
		margin-bottom: 24px;

		h1 {
			font-size: 28px;
		}
	}

	.wishlist-stats {
		padding: 20px;
		flex-direction: column;
		gap: 16px;

		.stat-item {
			flex-direction: row;
			justify-content: space-between;
		}
	}

	.wishlist-grid {
		grid-template-columns: 1fr;
		gap: 16px;
	}

	.hotel-info {
		padding: 16px;

		.hotel-price {
			flex-direction: column;
			gap: 12px;
			align-items: flex-start;

			.book-button {
				width: 100%;
				justify-content: center;
			}
		}
	}
}
</style> 