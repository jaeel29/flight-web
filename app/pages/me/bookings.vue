<template>
	<div class="bookings-page">
		<div class="container">
			<!-- Header -->
			<div class="page-header">
				<h1>My Bookings</h1>
			</div>

			<!-- Bookings Content -->
			<div class="bookings-content">
				<!-- Tabs -->
				<div class="tabs">
					<button
						v-for="tab in tabs"
						:key="tab.id"
						@click="activeTab = tab.id"
						class="tab-button"
						:class="{ active: activeTab === tab.id }"
					>
						{{ tab.label }}
						<span class="tab-count">{{ tab.count }}</span>
					</button>
				</div>

				<!-- Bookings List -->
				<div class="bookings-list">
					<div v-if="isLoading" class="loading-state">
						<Icon name="lucide:loader-circle" size="32" mode="svg" />
						<p>Loading your bookings...</p>
					</div>

					<div v-else-if="filteredBookings.length === 0" class="empty-state">
						<Icon name="lucide:calendar-x" size="48" mode="svg" />
						<h3>No bookings found</h3>
						<p>{{ getEmptyStateMessage() }}</p>
						<NuxtLink to="/" class="search-button">
							<Icon name="lucide:search" size="18" mode="svg" />
							Search Hotels
						</NuxtLink>
					</div>

					<div v-else class="bookings-grid">
						<div
							v-for="booking in filteredBookings"
							:key="booking.id"
							class="booking-card"
						>
							<div class="booking-header">
								<div class="hotel-info">
									<h3>{{ booking.hotelName }}</h3>
									<p>{{ booking.location }}</p>
								</div>
								<div class="booking-status" :class="booking.status">
									{{ booking.status }}
								</div>
							</div>

							<div class="booking-details">
								<div class="detail-row">
									<div class="detail-item">
										<Icon name="lucide:calendar" size="16" mode="svg" />
										<span>{{ formatDate(booking.checkin) }} - {{ formatDate(booking.checkout) }}</span>
									</div>
									<div class="detail-item">
										<Icon name="lucide:users" size="16" mode="svg" />
										<span>{{ booking.guests }} guests</span>
									</div>
								</div>

								<div class="detail-row">
									<div class="detail-item">
										<Icon name="lucide:bed" size="16" mode="svg" />
										<span>{{ booking.rooms }} room{{ booking.rooms > 1 ? 's' : '' }}</span>
									</div>
									<div class="detail-item">
										<Icon name="lucide:credit-card" size="16" mode="svg" />
										<span>{{ formatPrice(booking.totalPrice) }}</span>
									</div>
								</div>
							</div>

							<div class="booking-actions">
								<button class="action-button secondary" @click="viewBookingDetails(booking)">
									<Icon name="lucide:eye" size="16" mode="svg" />
									View Details
								</button>
								<button v-if="booking.status === 'upcoming'" class="action-button primary" @click="modifyBooking(booking)">
									<Icon name="lucide:edit" size="16" mode="svg" />
									Modify
								</button>
								<button v-if="booking.status === 'upcoming'" class="action-button danger" @click="cancelBooking(booking)">
									<Icon name="lucide:x" size="16" mode="svg" />
									Cancel
								</button>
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
	title: 'My Bookings - My Account',
	meta: [{ name: 'description', content: 'View and manage your hotel bookings.' }],
});

definePageMeta({
	layout: 'header-layout',
});

// Reactive state
const isLoading = ref(true);
const activeTab = ref('upcoming');

// Sample booking data (in a real app, this would come from an API)
const bookings = ref([
	{
		id: 1,
		hotelName: 'Grand Hotel & Spa',
		location: 'New York, NY',
		checkin: '2024-02-15',
		checkout: '2024-02-18',
		guests: 2,
		rooms: 1,
		totalPrice: 450,
		status: 'upcoming',
	},
	{
		id: 2,
		hotelName: 'Seaside Resort',
		location: 'Miami, FL',
		checkin: '2024-01-20',
		checkout: '2024-01-25',
		guests: 4,
		rooms: 2,
		totalPrice: 1200,
		status: 'completed',
	},
	{
		id: 3,
		hotelName: 'Mountain View Lodge',
		location: 'Denver, CO',
		checkin: '2024-03-10',
		checkout: '2024-03-12',
		guests: 2,
		rooms: 1,
		totalPrice: 300,
		status: 'cancelled',
	},
]);

// Tabs configuration
const tabs = computed(() => [
	{
		id: 'upcoming',
		label: 'Upcoming',
		count: bookings.value.filter(b => b.status === 'upcoming').length,
	},
	{
		id: 'completed',
		label: 'Completed',
		count: bookings.value.filter(b => b.status === 'completed').length,
	},
	{
		id: 'cancelled',
		label: 'Cancelled',
		count: bookings.value.filter(b => b.status === 'cancelled').length,
	},
]);

// Filtered bookings based on active tab
const filteredBookings = computed(() => {
	if (activeTab.value === 'all') {
		return bookings.value;
	}
	return bookings.value.filter(booking => booking.status === activeTab.value);
});

// Format date
const formatDate = (dateString: string) => {
	const date = new Date(dateString);
	return date.toLocaleDateString('en-US', {
		month: 'short',
		day: 'numeric',
	});
};

// Format price
const formatPrice = (price: number) => {
	return new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency: 'USD',
	}).format(price);
};

// Get empty state message
const getEmptyStateMessage = () => {
	switch (activeTab.value) {
		case 'upcoming':
			return "You don't have any upcoming bookings. Start planning your next trip!";
		case 'completed':
			return "You haven't completed any bookings yet.";
		case 'cancelled':
			return "You don't have any cancelled bookings.";
		default:
			return "You don't have any bookings yet.";
	}
};

// Booking actions
const viewBookingDetails = (booking: any) => {
	console.log('View booking details:', booking);
	// Navigate to booking details page
};

const modifyBooking = (booking: any) => {
	console.log('Modify booking:', booking);
	// Navigate to booking modification page
};

const cancelBooking = (booking: any) => {
	console.log('Cancel booking:', booking);
	// Show cancellation confirmation modal
};

// Load bookings
const loadBookings = async () => {
	isLoading.value = true;
	try {
		// Simulate API call
		await new Promise(resolve => setTimeout(resolve, 1000));
		// In a real app, you would fetch bookings from your API
	} catch (error) {
		console.error('Failed to load bookings:', error);
	} finally {
		isLoading.value = false;
	}
};

// Load data on mount
onMounted(() => {
	loadBookings();
});
</script>

<style scoped lang="scss">
.bookings-page {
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

.bookings-content {
	.tabs {
		display: flex;
		gap: 8px;
		margin-bottom: 32px;
		border-bottom: 1px solid var(--neutral-200);
	}

	.tab-button {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 12px 20px;
		border: none;
		background: none;
		color: var(--neutral-600);
		font-size: 14px;
		font-weight: 500;
		cursor: pointer;
		transition: all 0.2s ease;
		border-bottom: 2px solid transparent;

		&:hover {
			color: var(--neutral-900);
		}

		&.active {
			color: var(--primary-600);
			border-bottom-color: var(--primary-600);
		}

		.tab-count {
			background: var(--neutral-200);
			color: var(--neutral-600);
			padding: 2px 8px;
			border-radius: 12px;
			font-size: 12px;
			font-weight: 600;
		}

		&.active .tab-count {
			background: var(--primary-100);
			color: var(--primary-600);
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

.bookings-grid {
	display: grid;
	gap: 20px;
}

.booking-card {
	background: var(--white);
	border-radius: 16px;
	overflow: hidden;
	transition: all 0.2s ease;
    border: 1px solid var(--neutral-300);
	box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);

	&:hover {
		box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
	}
}

.booking-header {
	display: flex;
	justify-content: space-between;
	align-items: flex-start;
	padding: 24px;
	border-bottom: 1px solid var(--neutral-100);

	.hotel-info {
		h3 {
			font-size: 18px;
			font-weight: 600;
			color: var(--headline-color);
			margin: 0 0 4px 0;
		}

		p {
			font-size: 14px;
			color: var(--neutral-600);
			margin: 0;
		}
	}

	.booking-status {
		padding: 4px 12px;
		border-radius: 20px;
		font-size: 12px;
		font-weight: 600;
		text-transform: capitalize;

		&.upcoming {
			background: var(--blue-100);
			color: var(--blue-700);
		}

		&.completed {
			background: var(--green-100);
			color: var(--green-700);
		}

		&.cancelled {
			background: var(--red-100);
			color: var(--red-700);
		}
	}
}

.booking-details {
	padding: 20px 24px;
	border-bottom: 1px solid var(--neutral-100);

	.detail-row {
		display: flex;
		justify-content: space-between;
		margin-bottom: 12px;

		&:last-child {
			margin-bottom: 0;
		}
	}

	.detail-item {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: 14px;
		color: var(--neutral-700);

		:deep(svg) {
			color: var(--neutral-500);
		}
	}
}

.booking-actions {
	display: flex;
	gap: 12px;
	padding: 20px 24px;

	.action-button {
		display: flex;
		align-items: center;
		gap: 6px;
		padding: 8px 16px;
		border: none;
		border-radius: 8px;
		font-size: 14px;
		font-weight: 500;
		cursor: pointer;
		transition: all 0.2s ease;

		&.primary {
			background: var(--primary-500);
			color: var(--white);

			&:hover {
				background: var(--primary-600);
			}
		}

		&.secondary {
			background: var(--neutral-100);
			color: var(--neutral-700);

			&:hover {
				background: var(--neutral-200);
			}
		}

		&.danger {
			background: var(--red-50);
			color: var(--red-600);

			&:hover {
				background: var(--red-100);
			}
		}
	}
}

/* Mobile responsive */
@media (max-width: $br-tablet) {
	.bookings-page {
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

	.tabs {
		overflow-x: auto;
		padding-bottom: 8px;

		.tab-button {
			flex-shrink: 0;
			padding: 10px 16px;
		}
	}

	.booking-header {
		padding: 20px;
		flex-direction: column;
		gap: 12px;
		align-items: flex-start;

		.booking-status {
			align-self: flex-start;
		}
	}

	.booking-details {
		padding: 16px 20px;

		.detail-row {
			flex-direction: column;
			gap: 8px;
		}
	}

	.booking-actions {
		padding: 16px 20px;
		flex-wrap: wrap;
		gap: 8px;

		.action-button {
			flex: 1;
			min-width: 120px;
		}
	}
}
</style> 