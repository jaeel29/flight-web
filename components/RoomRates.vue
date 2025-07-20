<template>
	<div class="room-rates" id="rooms">
		<div class="room-rates-container">
			<h2>Rooms</h2>
			<!-- Loading state for room rates -->
			<RoomRatesSkeleton v-if="roomRatesLoading" />

			<!-- Room rates error -->
			<div v-else-if="roomRatesError" class="room-rates-error">
				<p>{{ roomRatesError }}</p>
				<button @click="fetchRoomRates" class="retry-button">Try Again</button>
			</div>

			<!-- Room rates content -->
			<div
				v-else-if="roomRatesData && roomRatesData.roomTypes && roomRatesData.roomTypes.length > 0"
				class="room-rates-content"
			>
				<div v-for="roomType in roomRatesData.roomTypes" :key="roomType.roomTypeId" class="room-type-card">
					<div class="room-type-header">
						<div class="room-type-image">
							<img
								:src="hotel?.data?.hotelImages?.[0]?.url || '/images/hotels.png'"
								:alt="roomType.rates[0]?.name || 'Room'"
								@error="onImageError"
							/>
						</div>

						<div class="room-type-info">
							<h3 class="room-type-name">{{ roomType.rates[0]?.name || 'Standard Room' }}</h3>
							<div class="room-type-details">
								<div class="room-detail-item">
									<Icon name="lucide:bed" class="room-detail-icon" />
									<span>{{ roomType.rates[0]?.adultCount || 2 }} Guests</span>
								</div>
								<div class="room-detail-item">
									<Icon name="lucide:maximize" class="room-detail-icon" />
									<span>22 m²</span>
								</div>
								<div class="room-detail-item">
									<Icon name="lucide:bath" class="room-detail-icon" />
									<span>Private Bathroom</span>
								</div>
								<div class="room-detail-item">
									<Icon name="lucide:wifi" class="room-detail-icon" />
									<span>Wi-Fi (Free)</span>
								</div>
								<div class="room-detail-item">
									<Icon name="lucide:shower-head" class="room-detail-icon" />
									<span>Shower</span>
								</div>
							</div>
						</div>
					</div>

					<!-- Room rates pricing -->
					<div class="room-rates-pricing">
						<!-- <div class="pricing-header">
						<h4>Prices for {{ calculateNights(searchParams.checkin, searchParams.checkout) }} nights • 1 room • {{ searchParams.adults }} adults:</h4>
					</div> -->

						<div class="pricing-options">
							<div v-for="rate in roomType.rates.slice(0, 2)" :key="rate.rateId" class="pricing-option">
								<div class="pricing-option-content">
									<div class="pricing-left">
										<div class="cancellation-policy">
											<Icon
												:name="
													getRefundableStatus(rate.cancellationPolicies).isRefundable
														? 'lucide:check-circle'
														: 'lucide:x-circle'
												"
												size="16"
												mode="svg"
											/>
											<span class="cancellation-policy-text">{{
												getRefundableStatus(rate.cancellationPolicies).text
											}}</span>
										</div>
									</div>

									<div class="pricing-right">
										<div class="price-details">
											<div class="total-price">
												{{
													formatCurrency(
														rate.retailRate.total[0]?.amount || 0,
														rate.retailRate.total[0]?.currency || 'USD'
													)
												}}
												<span class="price-label">Total</span>
											</div>
											<div class="per-night-price">
												{{
													formatCurrency(
														(rate.retailRate.total[0]?.amount || 0) /
															calculateNights(searchParams.checkin, searchParams.checkout),
														rate.retailRate.total[0]?.currency || 'USD'
													)
												}}
												/ night
											</div>
											<div class="price-includes">Incl tax & fees</div>
										</div>

										<Button
											class="book-button"
											variant="primary"
											label="Book"
											@click="handleBookRoom(rate, roomType)"
										/>
									</div>
								</div>
							</div>
						</div>

						<!-- Show more deals -->
						<div v-if="roomType.rates.length > 2" class="show-more-deals">
							<button class="show-more-button">
								Show {{ roomType.rates.length - 2 }} more deals
								<Icon name="lucide:chevron-down" />
							</button>
						</div>
					</div>
				</div>
			</div>

			<!-- No room rates available -->
			<div v-else class="no-room-rates">
				<div class="no-rates-content">
					<Icon name="lucide:calendar-x" size="48" />
					<h3>No room rates available</h3>
					<p>
						Room rates are not available for the selected dates. Please try different dates or contact the hotel
						directly.
					</p>
				</div>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { ref, onMounted, nextTick } from 'vue';
import { useRouter } from 'vue-router';
import { useHotelRates } from '~/composables/liteapi';
import type { HotelDetailResponse } from '~/types/liteAPI/hotel-data/hotels/hotel-details';
import type { HotelData, Rate, RoomType } from '~/types/liteAPI/search/hotels-rates';
import Button from '~/components/button.vue';
import RoomRatesSkeleton from '~/components/RoomRatesSkeleton.vue';

// Props
interface Props {
	hotel: HotelDetailResponse | null;
	hotelId: string;
	searchParams: {
		checkin: string;
		checkout: string;
		adults: number;
		currency: string;
		guestNationality: string;
		countryCode: string;
		city: string;
	};
}

const props = defineProps<Props>();

// Composables
const { fetchHotelRates } = useHotelRates();
const router = useRouter();

// Room rates state
const roomRatesLoading = ref(false);
const roomRatesError = ref('');
const roomRatesData = ref<HotelData | null>(null);

// Fetch room rates
const fetchRoomRates = async () => {
	if (
		!props.hotelId ||
		!props.searchParams.checkin ||
		!props.searchParams.checkout ||
		!props.searchParams.countryCode
	) {
		console.log('⚠️ Missing required parameters for room rates fetch');
		return;
	}

	roomRatesLoading.value = true;
	roomRatesError.value = '';

	try {
		console.log('🔍 Fetching room rates for hotel:', props.hotelId);
		console.log('📅 Search params:', props.searchParams);

		const response = await fetchHotelRates({
			checkin: props.searchParams.checkin,
			checkout: props.searchParams.checkout,
			countryCode: props.searchParams.countryCode,
			currency: props.searchParams.currency,
			guestNationality: props.searchParams.guestNationality,
			occupancies: [{ adults: props.searchParams.adults }],
		});

		console.log('📦 Room rates response:', response);

		// Find the current hotel's rates in the response
		if (!response) {
			console.log('❌ No response received');
			return;
		}
		const currentHotelRates = response.data?.find((data) => data.hotelId === props.hotelId);

		if (currentHotelRates) {
			roomRatesData.value = currentHotelRates;
			console.log('✅ Room rates loaded successfully');
		} else {
			console.log('⚠️ No rates found for this hotel');
			roomRatesData.value = null;
		}
	} catch (err: any) {
		console.error('❌ Error fetching room rates:', err);
		roomRatesError.value = err.message || 'Failed to load room rates';
	} finally {
		roomRatesLoading.value = false;
	}
};

// Utility function to format currency
const formatCurrency = (amount: number, currency: string): string => {
	const formatter = new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency: currency,
		minimumFractionDigits: 0,
		maximumFractionDigits: 0,
	});
	return formatter.format(amount);
};

// Utility function to calculate number of nights
const calculateNights = (checkin: string, checkout: string): number => {
	const checkinDate = new Date(checkin);
	const checkoutDate = new Date(checkout);
	const timeDiff = checkoutDate.getTime() - checkinDate.getTime();
	return Math.ceil(timeDiff / (1000 * 3600 * 24));
};

// Utility function to get refundable status
const getRefundableStatus = (cancellationPolicies: any): { isRefundable: boolean; text: string } => {
	if (!cancellationPolicies) return { isRefundable: false, text: 'Non-refundable' };

	const { refundableTag } = cancellationPolicies;
	if (refundableTag === 'RFN') {
		return { isRefundable: true, text: 'Free cancellation' };
	} else {
		return { isRefundable: false, text: 'Non-refundable' };
	}
};

// Handle booking a room
const handleBookRoom = (rate: Rate, roomType: RoomType) => {
	// Debug logs
	console.log('🔍 handleBookRoom called with:', { rate, roomType });
	console.log('🔍 roomRatesData.value:', roomRatesData.value);
	console.log('🔍 sessionId: Not available in HotelData type');
	console.log('🔍 rateId:', rate.rateId);
	console.log('🔍 offerId:', roomType.offerId);
	console.log('🔍 hotel data:', props.hotel);

	// Prepare room data for checkout with complete hotel information
	const roomData = {
		rateId: rate.rateId, // Keep for display purposes
		offerId: roomType.offerId, // This is what LiteAPI prebook needs
		hotelName: props.hotel?.data?.name || '',
		name: rate.name,
		price: {
			amount: rate.retailRate.total[0]?.amount || 0,
			currency: rate.retailRate.total[0]?.currency || 'USD',
		},
		taxesAndFees: rate.retailRate.taxesAndFees?.[0]?.amount || 0,
		cancellationPolicy: getRefundableStatus(rate.cancellationPolicies).text,
		sessionId: '', // Session ID will be available from response but not in HotelData type
		boardType: rate.boardType,
		boardName: rate.boardName,
		maxOccupancy: rate.maxOccupancy,
		adultCount: rate.adultCount,
		childCount: rate.childCount,
		// Add complete hotel information
		address: props.hotel?.data?.address || props.hotel?.data?.city || '',
		starRating: props.hotel?.data?.starRating || 4,
		imageUrl: props.hotel?.data?.hotelImages?.[0]?.url || '/images/hotels.png',
		city: props.hotel?.data?.city || '',
		country: props.hotel?.data?.country || '',
		// Add hotel ID for reference
		hotelId: props.hotel?.data?.id || props.hotelId || '',
		// Add review information if available
		reviewScore: props.hotel?.data?.rating || null,
		reviewCount: props.hotel?.data?.reviewCount || null,
	};

	console.log('🔍 Prepared roomData:', roomData);
	console.log('🔍 roomData.offerId:', roomData.offerId);
	console.log('🔍 roomType.offerId:', roomType.offerId);

	// Validate required fields before navigation
	if (!roomData.offerId) {
		console.error('❌ Missing offerId');
		alert('Error: Missing offer ID. Please try again.');
		return;
	}

	// SessionId is optional - warn if missing but don't block
	if (!roomData.sessionId) {
		console.warn('⚠️ SessionId not available, will proceed without it');
	}

	// Navigate to checkout page with room data
	console.log('🚀 Navigating to checkout with roomData:', roomData);
	router.push({
		path: '/hotel/checkout',
		query: {
			room: JSON.stringify(roomData),
			checkin: props.searchParams.checkin,
			checkout: props.searchParams.checkout,
			guests: props.searchParams.adults.toString(),
			currency: props.searchParams.currency,
			guestNationality: props.searchParams.guestNationality,
			countryCode: props.searchParams.countryCode,
		},
	});
};

// Handle image error
const onImageError = (event: Event) => {
	const target = event.target as HTMLImageElement;
	target.src = '/images/hotels.png';
};

// Fetch room rates when component is mounted and search params are available
onMounted(() => {
	if (props.searchParams.checkin && props.searchParams.checkout && props.searchParams.countryCode) {
		nextTick(() => {
			fetchRoomRates();
		});
	}
});

// Expose fetchRoomRates for parent component
defineExpose({
	fetchRoomRates,
});
</script>

<style scoped lang="scss">
.room-rates {
	padding: 48px 0;
	background-color: var(--bg-surface-secondary);

	h2 {
		font-family: var(--font-libre);
		font-size: 24px;
		color: var(--headline-color);
		margin-bottom: 24px;
		font-weight: 600;
	}

	.room-rates-container {
		max-width: 1000px;
		margin: 0 auto;
	}

	.room-rates-error {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 40px;
		color: var(--body-color);

		.retry-button {
			background: var(--primary-500);
			color: var(--white);
			border: none;
			padding: 8px 16px;
			border-radius: 6px;
			cursor: pointer;
			margin-top: 12px;
			transition: background-color 0.3s ease;

			&:hover {
				background: var(--primary-600);
			}
		}
	}

	.room-rates-content {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.room-type-card {
		border: 1px solid var(--neutral-300);
		border-radius: 20px;
		padding: 24px;
		background: var(--white);
		display: flex;
		gap: 24px;

		.room-type-header {
			display: flex;
			gap: 24px;
			margin-bottom: 24px;
			max-width: 300px;
			display: flex;
			flex-direction: column;
			max-width: 240px;

			.room-type-image {
				flex-shrink: 0;
				width: 120px;
				height: 120px;
				border-radius: 12px;
				overflow: hidden;

				img {
					width: 100%;
					height: 100%;
					object-fit: cover;
				}
			}

			.room-type-info {
				flex: 1;

				.room-type-name {
					font-size: 18px;
					font-weight: 500;
					color: var(--headline-color);
					margin-bottom: 16px;
					line-height: 1.3;
				}

				.room-type-details {
					display: flex;
					flex-wrap: wrap;
					gap: 12px;

					.room-detail-item {
						display: flex;
						align-items: center;
						gap: 8px;
						color: var(--neutral-900);
						font-size: 14px;

						.room-detail-icon {
							width: 16px;
							height: 16px;
							flex-shrink: 0;
							color: var(--neutral-500);
						}
					}
				}
			}
		}

		.room-rates-pricing {
			flex: 1;
			padding: 16px;
			background: var(--neutral-100);
			border-radius: 20px;

			.pricing-options {
				display: flex;
				flex-direction: column;
				gap: 12px;
			}

			.pricing-option {
				border: 1px solid var(--neutral-200);
				border-radius: 16px;
				overflow: hidden;
				transition: box-shadow 0.3s ease;
				background: var(--white);

				&:hover {
					/* box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08); */
				}

				.pricing-option-content {
					display: flex;
					justify-content: space-between;
					/* align-items: center; */
					padding: 20px;

					.pricing-left {

						.cancellation-policy {
							display: flex;
							align-items: center;
							gap: 8px;

							.cancellation-policy-text {
								font-size: 14px;
								color: var(--neutral-900);
								font-weight: 400;
								border-bottom: 1px dotted var(--neutral-600);
							}

							:deep(svg path),
							:deep(svg rect),
							:deep(svg circle) {
								stroke: var(--primary-500);
							}
						}
					}

					.pricing-right {
						display: flex;
						align-items: center;
						gap: 20px;

						.price-details {
							text-align: right;

							.total-price {
								font-size: 20px;
								font-weight: 700;
								color: var(--headline-color);
								margin-bottom: 4px;

								.price-label {
									font-size: 14px;
									font-weight: 500;
									color: var(--body-color);
									margin-left: 6px;
								}
							}

							.per-night-price {
								font-size: 14px;
								color: var(--body-color);
								margin-bottom: 2px;
							}

							.price-includes {
								font-size: 12px;
								color: var(--body-color);
								opacity: 0.7;
							}
						}

						.book-button {
							width: 120px;
							transition: background-color 0.3s ease;
						}
					}
				}
			}

			.show-more-deals {
				margin-top: 16px;
				text-align: center;

				.show-more-button {
					background: none;
					border: none;
					color: var(--primary-500);
					font-size: 14px;
					font-weight: 500;
					cursor: pointer;
					display: flex;
					align-items: center;
					gap: 8px;
					margin: 0 auto;
					transition: color 0.3s ease;

					&:hover {
						color: var(--primary-600);
					}

					svg {
						width: 16px;
						height: 16px;
					}
				}
			}
		}
	}

	.no-room-rates {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 60px 20px;

		.no-rates-content {
			text-align: center;
			color: var(--body-color);

			svg {
				margin-bottom: 16px;
				color: var(--neutral-500);
			}

			h3 {
				font-size: 20px;
				color: var(--headline-color);
				margin-bottom: 8px;
			}

			p {
				font-size: 16px;
				line-height: 1.5;
				max-width: 400px;
			}
		}
	}

	// Responsive design
	@media (max-width: 768px) {
		.room-type-card {
			flex-direction: column;
			gap: 16px;

			.room-type-header {
				flex-direction: column;
				gap: 16px;
				margin-bottom: 20px;
				max-width: 100%;

				.room-type-image {
					width: 100%;
					height: 200px;
				}

				.room-type-info {
					.room-type-name {
						font-size: 14px;
						margin-bottom: 12px;
					}

					.room-type-details {
						gap: 12px;
					}
				}
			}

			.room-rates-pricing {
				.pricing-option {
					.pricing-option-content {
						flex-direction: column;
						align-items: stretch;
						gap: 16px;

						.pricing-left {
							.cancellation-policy {
								justify-content: center;
							}
						}

						.pricing-right {
							justify-content: space-between;
							gap: 16px;

							.price-details {
								text-align: left;
							}

							.book-button {
								flex-shrink: 0;
							}
						}
					}
				}
			}
		}
	}
}
</style>
