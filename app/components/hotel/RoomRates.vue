<template>
	<div class="room-rates" id="rooms">
		<div class="room-rates-container">
			<h2>Rooms</h2>
		<!-- Loading state for room rates or initial state (before data fetch starts) -->
		<RoomRatesSkeleton v-if="props.roomRatesLoading || (!props.roomRatesError && !props.roomRatesData)" />

		<!-- Room rates error -->
		<div v-else-if="props.roomRatesError" class="room-rates-error">
			<p>{{ props.roomRatesError }}</p>
			<p class="retry-message">Please refresh the page to try again.</p>
		</div>

				<!-- Room rates content -->
		<div
			v-else-if="props.roomRatesData && props.roomRatesData.roomTypes && props.roomRatesData.roomTypes.length > 0"
			class="room-rates-content"
		>
			<!-- Group all rates by room name across all room types -->
			<div v-for="(rateGroup, roomName) in groupAllRatesByName(props.roomRatesData.roomTypes)" :key="String(roomName)" class="room-type-card">
				<div class="room-type-header">
					<div class="room-type-image">
						<img
							:src="getRoomImageUrl(String(roomName))"
							:alt="String(roomName)"
							@error="onImageError"
						/>
					</div>

					<div class="room-type-info">
						<h3 class="room-type-name">{{ String(roomName) }}</h3>
						<div class="room-type-details">
							<div class="room-detail-item">
								<Icon name="lucide:bed" class="room-detail-icon" />
								<span>{{ getRoomOccupancy(String(roomName)) }} Guests</span>
							</div>
														<div class="room-detail-item">
								<Icon name="lucide:maximize" class="room-detail-icon" />
								<span class="room-size">
									{{ getRoomSize(String(roomName)).size }}
									<span class="unit">
										<span class="base-unit">{{ getRoomSize(String(roomName)).unit.replace('²', '') }}</span><span class="superscript">²</span>
									</span>
								</span>
							</div>
														<div
								v-for="amenity in getRoomAmenities(String(roomName))"
								:key="amenity.name"
								class="room-detail-item"
							>
								<Icon :name="amenity.icon" class="room-detail-icon" />
								<span>{{ amenity.name }}</span>
							</div>
						</div>
					</div>
				</div>

				<!-- Room rates pricing -->
				<div class="room-rates-pricing">
					<div class="pricing-options">
						<!-- First 2 deals - always visible -->
						<div v-for="rateData in rateGroup.rates.slice(0, 2)" :key="rateData.rate.rateId" class="pricing-option">
							<div class="pricing-option-content">
								<div class="pricing-left">
									<div class="board-name">
										<Icon name="lucide:utensils" size="16" mode="svg" />
										<span class="board-name-text">{{ rateData.rate.boardName || 'Room Only' }}</span>
									</div>
								</div>

								<div class="pricing-right">
									<div class="price-section">
										<div class="price-details">
											<!-- Commission Tag -->
											<div v-if="rateData.rate.commission && rateData.rate.commission.length > 0" class="commission-tag">
												{{ formatCurrency(rateData.rate.commission[0]?.amount || 0, rateData.rate.commission[0]?.currency || 'USD') }} OFF
											</div>

											<!-- Initial Price (strikethrough if different from total) -->
											<div
												v-if="rateData.rate.retailRate.initialPrice && rateData.rate.retailRate.initialPrice[0] &&
													   rateData.rate.retailRate.initialPrice[0].amount !== rateData.rate.retailRate.total[0]?.amount"
												class="initial-price"
											>
												{{
													formatCurrency(
														rateData.rate.retailRate.initialPrice[0]?.amount || 0,
														rateData.rate.retailRate.initialPrice[0]?.currency || 'USD'
													)
												}}
											</div>

											<div class="total-price">
												{{
													formatCurrency(
														rateData.rate.retailRate.total[0]?.amount || 0,
														rateData.rate.retailRate.total[0]?.currency || 'USD'
													)
												}}
												<span class="price-label">Total</span>
											</div>
											<div class="per-night-price">
												{{
													formatCurrency(
														(rateData.rate.retailRate.total[0]?.amount || 0) /
															calculateNights(props.checkin, props.checkout),
														rateData.rate.retailRate.total[0]?.currency || 'USD'
													)
												}}
												/ night
											</div>
											<div class="price-includes">Incl tax & fees</div>
										</div>

										<Button
											class="book-button"
											variant="primary"
											:label="isRateBooking(rateData.rate, rateData.roomType) ? 'Booking...' : 'Book'"
											:loading="isRateBooking(rateData.rate, rateData.roomType)"
											:disabled="isAnyRateBooking()"
											@click="handleBookRoom(rateData.rate, rateData.roomType)"
										/>
									</div>
								</div>
							</div>
						</div>

						<!-- Additional deals with transition -->
						<Transition name="room-expand" mode="out-in">
							<div v-if="isRoomExpanded(String(roomName))" class="additional-deals">
								<div v-for="rateData in rateGroup.rates.slice(2)" :key="rateData.rate.rateId" class="pricing-option">
									<div class="pricing-option-content">
										<div class="pricing-left">
											<div class="board-name">
												<Icon name="lucide:utensils" size="16" mode="svg" />
												<span class="board-name-text">{{ rateData.rate.boardName || 'Room Only' }}</span>
											</div>
										</div>

										<div class="pricing-right">
											<div class="price-section">
												<div class="price-details">
													<!-- Commission Tag -->
													<div v-if="rateData.rate.commission && rateData.rate.commission.length > 0" class="commission-tag">
														{{ formatCurrency(rateData.rate.commission[0]?.amount || 0, rateData.rate.commission[0]?.currency || 'USD') }} Commission
													</div>

													<!-- Initial Price (strikethrough if different from total) -->
													<div
														v-if="rateData.rate.retailRate.initialPrice && rateData.rate.retailRate.initialPrice[0] &&
															   rateData.rate.retailRate.initialPrice[0].amount !== rateData.rate.retailRate.total[0]?.amount"
														class="initial-price"
													>
														{{
															formatCurrency(
																rateData.rate.retailRate.initialPrice[0]?.amount || 0,
																rateData.rate.retailRate.initialPrice[0]?.currency || 'USD'
															)
														}}
													</div>

													<div class="total-price">
														{{
															formatCurrency(
																rateData.rate.retailRate.total[0]?.amount || 0,
																rateData.rate.retailRate.total[0]?.currency || 'USD'
															)
														}}
														<span class="price-label">Total</span>
													</div>
													<div class="per-night-price">
														{{
															formatCurrency(
																(rateData.rate.retailRate.total[0]?.amount || 0) /
																	calculateNights(props.checkin, props.checkout),
																rateData.rate.retailRate.total[0]?.currency || 'USD'
															)
														}}
														/ night
													</div>
													<div class="price-includes">Incl tax & fees</div>
												</div>

												<Button
													class="book-button"
													variant="primary"
													:label="isRateBooking(rateData.rate, rateData.roomType) ? 'Booking...' : 'Book'"
													:loading="isRateBooking(rateData.rate, rateData.roomType)"
													:disabled="isAnyRateBooking()"
													@click="handleBookRoom(rateData.rate, rateData.roomType)"
												/>
											</div>
										</div>
									</div>
								</div>
							</div>
						</Transition>
					</div>

					<!-- Show more deals -->
					<div v-if="rateGroup.rates.length > 2" class="show-more-deals">
						<button class="show-more-button" @click="toggleRoomDeals(String(roomName))">
							<template v-if="!isRoomExpanded(String(roomName))">
								Show {{ rateGroup.rates.length - 2 }} more deals
								<Icon name="lucide:chevron-down" size="16" mode="svg" />
							</template>
							<template v-else>
								Show less
								<Icon name="lucide:chevron-up" size="16" mode="svg" />
							</template>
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
import { ref } from 'vue';
import type { HotelData, Rate, RoomType } from '~/types/liteAPI/rates/hotels-rates';
import Button from '~/components/ui/button.vue';
import RoomRatesSkeleton from '~/components/hotel/RoomRatesSkeleton.vue';
import { formatCurrency, calculateNights } from '~/utils/booking';

// ============================================================================
// COMPONENT PROPS
// ============================================================================
interface Props {
	/** Room rates data passed from parent component */
	roomRatesData: HotelData | null;
	/** Loading state for room rates */
	roomRatesLoading: boolean;
	/** Error message for room rates */
	roomRatesError: string;
	/** Check-in date for nights calculation */
	checkin: string;
	/** Check-out date for nights calculation */
	checkout: string;
	/** Hotel details data including room information */
	hotelDetails: any | null;
}

const props = defineProps<Props>();

// Define emit events
const emit = defineEmits<{
	'book-room': [data: { rate: Rate; roomType: RoomType }];
}>();

// ============================================================================
// REACTIVE STATE
// ============================================================================

// Show more deals state - tracks which rooms have their deals expanded
const expandedRooms = ref<{ [key: string]: boolean }>({});

// Booking loading state - tracks which room rates are being booked
const bookingLoading = ref<{ [key: string]: boolean }>({});

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Get room details from hotel data by room name
 * @param roomName - Name of the room to find details for
 * @returns Room details object or null if not found
 */
const getRoomDetails = (roomName: string) => {
	if (!props.hotelDetails?.rooms) return null;

	// Try to find room by exact name match
	const room = props.hotelDetails.rooms.find((r: any) =>
		r.roomName?.toLowerCase() === roomName.toLowerCase()
	);

	// If no exact match, try partial match
	if (!room) {
		return props.hotelDetails.rooms.find((r: any) =>
			r.roomName?.toLowerCase().includes(roomName.toLowerCase()) ||
			roomName.toLowerCase().includes(r.roomName?.toLowerCase())
		);
	}

	return room;
};

/**
 * Get room image URL from room details
 * @param roomName - Name of the room
 * @returns Image URL or fallback
 */
const getRoomImageUrl = (roomName: string) => {
	const roomDetails = getRoomDetails(roomName);

	console.log(`🖼️ Getting image for room: ${roomName}`, {
		roomDetails: roomDetails,
		hasPhotos: !!(roomDetails?.photos),
		photosLength: roomDetails?.photos?.length,
		firstPhoto: roomDetails?.photos?.[0]
	});

	// Try to get room-specific photos first
	if (roomDetails?.photos && Array.isArray(roomDetails.photos) && roomDetails.photos.length > 0) {
		const roomPhoto = roomDetails.photos[0];
		if (roomPhoto?.url) {
			console.log(`✅ Using room photo: ${roomPhoto.url}`);
			return roomPhoto.url;
		}
	}

	console.log(`⚠️ No room photos found for ${roomName}, using fallback`);
	// Only fallback to hotel image if no room photos exist
	return '/images/hotels.png';
};

/**
 * Get room size with unit
 * @param roomName - Name of the room
 * @returns Formatted room size object with number and unit
 */
const getRoomSize = (roomName: string) => {
	const roomDetails = getRoomDetails(roomName);
	if (roomDetails?.roomSizeSquare && roomDetails?.roomSizeUnit) {
		const size = roomDetails.roomSizeSquare;
		let unit = roomDetails.roomSizeUnit;

		// Format unit for proper display
		if (unit.toLowerCase().includes('m2') || unit.toLowerCase().includes('m²') || unit.toLowerCase() === 'sqm') {
			unit = 'm²';
		} else if (unit.toLowerCase().includes('ft2') || unit.toLowerCase().includes('ft²') || unit.toLowerCase() === 'sqft') {
			unit = 'ft²';
		}

		return { size, unit };
	}
	return { size: 22, unit: 'm²' }; // Fallback
};

/**
 * Get total occupancy for room
 * @param roomName - Name of the room
 * @returns Total occupancy count
 */
const getRoomOccupancy = (roomName: string) => {
	const roomDetails = getRoomDetails(roomName);
	if (roomDetails) {
		const adults = roomDetails.maxAdults || 0;
		const children = roomDetails.maxChildren || 0;
		const maxOccupancy = roomDetails.maxOccupancy || 0;
		// Use the highest value as some hotels set maxOccupancy differently
		return Math.max(adults + children, maxOccupancy);
	}
	return 2; // Fallback
};

/**
 * Get Lucide icon name based on amenity name
 * @param amenityName - Name of the amenity
 * @returns Lucide icon name
 */
const getAmenityIcon = (amenityName: string) => {
	if (!amenityName) return 'lucide:check';

	const firstWord = amenityName.toLowerCase().split(' ')[0];

	// Map common amenity words to Lucide icons
	const iconMap: { [key: string]: string } = {
		'wifi': 'lucide:wifi',
		'wi-fi': 'lucide:wifi',
		'internet': 'lucide:wifi',
		'bathroom': 'lucide:bath',
		'bath': 'lucide:bath',
		'shower': 'lucide:shower-head',
		'tv': 'lucide:tv',
		'television': 'lucide:tv',
		'air': 'lucide:snowflake', // air conditioning
		'conditioning': 'lucide:snowflake',
		'minibar': 'lucide:refrigerator',
		'fridge': 'lucide:refrigerator',
		'refrigerator': 'lucide:refrigerator',
		'safe': 'lucide:shield',
		'security': 'lucide:shield',
		'balcony': 'lucide:home',
		'terrace': 'lucide:home',
		'view': 'lucide:eye',
		'window': 'lucide:eye',
		'bed': 'lucide:bed',
		'pillow': 'lucide:bed',
		'towel': 'lucide:shirt',
		'towels': 'lucide:shirt',
		'coffee': 'lucide:coffee',
		'tea': 'lucide:coffee',
		'kettle': 'lucide:coffee',
		'phone': 'lucide:phone',
		'telephone': 'lucide:phone',
		'desk': 'lucide:laptop',
		'workspace': 'lucide:laptop',
		'chair': 'lucide:armchair',
		'seating': 'lucide:armchair',
		'closet': 'lucide:cabinet',
		'wardrobe': 'lucide:cabinet',
		'iron': 'lucide:shirt',
		'ironing': 'lucide:shirt',
		'hair': 'lucide:zap', // hair dryer
		'dryer': 'lucide:zap',
		'heating': 'lucide:thermometer',
		'temperature': 'lucide:thermometer',
		'private': 'lucide:lock',
		'soundproof': 'lucide:volume-x',
		'noise': 'lucide:volume-x',
		'carpet': 'lucide:square',
		'floor': 'lucide:square',
		'smoking': 'lucide:cigarette',
		'non-smoking': 'lucide:ban',
		'smoke': 'lucide:cigarette',
	};

		// Check if we have a specific icon for this amenity
	if (firstWord && iconMap[firstWord]) {
		return iconMap[firstWord];
	}

	// Check for partial matches in the full amenity name
	const lowerAmenityName = amenityName.toLowerCase();
	for (const [key, icon] of Object.entries(iconMap)) {
		if (key && lowerAmenityName.includes(key)) {
			return icon;
		}
	}

	// Default fallback icon
	return 'lucide:check';
};

/**
 * Get first 3 room amenities with their appropriate icons
 * @param roomName - Name of the room
 * @returns Array of first 3 amenities with icon names
 */
const getRoomAmenities = (roomName: string) => {
	const roomDetails = getRoomDetails(roomName);
	if (roomDetails?.roomAmenities && roomDetails.roomAmenities.length > 0) {
		return roomDetails.roomAmenities.slice(0, 3).map((amenity: any) => ({
			name: amenity.name,
			icon: getAmenityIcon(amenity.name)
		}));
	}
	// Fallback amenities with appropriate icons
	return [
		{ name: 'Private Bathroom', icon: 'lucide:bath' },
		{ name: 'Wi-Fi (Free)', icon: 'lucide:wifi' },
		{ name: 'Shower', icon: 'lucide:shower-head' }
	];
};

/**
 * Group all room rates by room name across all room types
 * @param roomTypes - Array of room types
 * @returns Object with room names as keys and objects containing rates and room type info as values
 */
const groupAllRatesByName = (roomTypes: RoomType[]) => {
	const groupedRates: { [key: string]: { rates: Array<{ rate: Rate; roomType: RoomType }> } } = {};

	// Iterate through all room types and collect all rates
	roomTypes.forEach(roomType => {
		roomType.rates.forEach(rate => {
			const roomName = rate.name || 'Standard Room';

			if (!groupedRates[roomName]) {
				groupedRates[roomName] = {
					rates: []
				};
			}

			// Store both the rate and its associated room type
			groupedRates[roomName].rates.push({
				rate,
				roomType
			});
		});
	});

	// Sort each group by price (ascending)
	Object.keys(groupedRates).forEach(roomName => {
		groupedRates[roomName]?.rates.sort((a, b) => {
			const priceA = a.rate.retailRate.total[0]?.amount || 0;
			const priceB = b.rate.retailRate.total[0]?.amount || 0;
			return priceA - priceB;
		});
	});

	return groupedRates;
};

/**
 * Handle image loading errors by setting fallback image
 * @param event - Image error event
 */
const onImageError = (event: Event) => {
	const target = event.target as HTMLImageElement;
	target.src = '/images/hotels.png';
};

/**
 * Toggle the expanded state for a specific room
 * @param roomName - Name of the room to toggle
 */
const toggleRoomDeals = (roomName: string) => {
	expandedRooms.value[roomName] = !expandedRooms.value[roomName];
};

/**
 * Check if a room's deals are expanded
 * @param roomName - Name of the room to check
 * @returns Boolean indicating if room deals are expanded
 */
const isRoomExpanded = (roomName: string) => {
	return expandedRooms.value[roomName] || false;
};



/**
 * Handle room booking - emits the event to parent component
 * @param rate - Selected room rate
 * @param roomType - Room type information
 */
const handleBookRoom = (rate: Rate, roomType: RoomType) => {
	if (!roomType.offerId) {
		alert('Error: Missing offer ID. Please try again.');
		return;
	}

	// Set loading state for this specific rate
	const rateKey = `${rate.rateId}_${roomType.offerId}`;
	bookingLoading.value[rateKey] = true;

	// Emit the book room event to parent with the necessary data
	emit('book-room', {
		rate,
		roomType
	});
};

/**
 * Check if a specific rate is currently being booked
 * @param rate - Room rate to check
 * @param roomType - Room type to check
 * @returns Boolean indicating if this rate is being booked
 */
const isRateBooking = (rate: Rate, roomType: RoomType) => {
	const rateKey = `${rate.rateId}_${roomType.offerId}`;
	return bookingLoading.value[rateKey] || false;
};

/**
 * Check if any room rate is currently being booked (to disable all buttons)
 * @returns Boolean indicating if any rate is being booked
 */
const isAnyRateBooking = () => {
	return Object.values(bookingLoading.value).some(loading => loading);
};

/**
 * Reset loading state for a specific rate (exposed to parent)
 * @param rate - Room rate to reset loading for
 * @param roomType - Room type to reset loading for
 */
const resetBookingLoading = (rate: Rate, roomType: RoomType) => {
	const rateKey = `${rate.rateId}_${roomType.offerId}`;
	bookingLoading.value[rateKey] = false;
};

/**
 * Reset all booking loading states (exposed to parent)
 */
const resetAllBookingLoading = () => {
	bookingLoading.value = {};
};

// Expose methods to parent component
defineExpose({
	resetBookingLoading,
	resetAllBookingLoading
});

// ============================================================================
// COMPONENT SETUP COMPLETE
// ============================================================================
// This component is now a pure presentation component that receives all data via props
</script>

<style scoped lang="scss">
.room-rates {
	padding: 24px 0;
	/* background-color: var(--bg-surface-secondary); */

	@media (min-width: $br-tablet-sm) {
		padding: 32px 0;
	}

	@media (min-width: $br-desktop) {
		padding: 48px 0;
	}

	h2 {
		font-family: var(--font-libre);
		font-size: 20px;
		color: var(--headline-color);
		margin-bottom: 16px;
		font-weight: 600;

		@media (min-width: $br-tablet-sm) {
			font-size: 22px;
			margin-bottom: 20px;
		}

		@media (min-width: $br-desktop) {
			font-size: 24px;
			margin-bottom: 24px;
		}
	}

	.room-rates-container {
		max-width: 1000px;
		margin: 0 auto;
		padding: 0 16px;

		@media (min-width: $br-tablet-sm) {
			padding: 0 24px;
		}

		@media (min-width: $br-desktop) {
			padding: 0;
		}
	}

	.room-rates-error {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 40px;
		color: var(--body-color);
		text-align: center;

		.retry-message {
			margin-top: 12px;
			font-size: 14px;
			color: var(--neutral-600);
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
		flex-direction: column;
		gap: 24px;
		/* border: 1px solid red; */
		overflow: hidden;

		@media (min-width: $br-desktop) {
			flex-direction: row;
		}

		.room-type-header {
			display: flex;
			gap: 16px;
			margin-bottom: 0;
			max-width: 100%;
			flex-direction: row;

			@media (min-width: $br-tablet-sm) {
				gap: 20px;
			}

			@media (min-width: $br-desktop) {
				gap: 16px;
				max-width: 240px;
				flex-direction: column;
				margin-bottom: 0;
			}


			@media (max-width: $br-mobile) {
				flex-direction: column;
			}

			.room-type-image {
				flex-shrink: 0;
				width: 100px;
				height: 100px;
				border-radius: 12px;
				overflow: hidden;

				@media (min-width: $br-tablet-sm) {
					width: 110px;
					height: 110px;
				}

				@media (min-width: $br-desktop) {
					width: 120px;
					height: 120px;
				}

				@media (max-width: $br-mobile) {
					width: 100%;
					height: 100%;
				}

				img {
					width: 100%;
					height: 100%;
					object-fit: cover;
				}
			}

			.room-type-info {
				flex: 1;

				.room-type-name {
					font-size: 16px;
					font-weight: 500;
					color: var(--headline-color);
					margin-bottom: 12px;
					line-height: 1.3;

					@media (min-width: $br-tablet-sm) {
						font-size: 17px;
					}

					@media (min-width: $br-desktop) {
						font-size: 18px;
						margin-bottom: 16px;
					}
				}

				.room-type-details {
					display: flex;
					flex-direction: column;
					gap: 8px;

					@media (min-width: $br-tablet-sm) {
						gap: 10px;
					}

					@media (min-width: $br-desktop) {
						flex-wrap: wrap;
						flex-direction: row;
						gap: 12px;
					}

					.room-detail-item {
						display: flex;
						align-items: center;
						gap: 6px;
						color: var(--neutral-900);
						font-size: 13px;

						@media (min-width: $br-tablet-sm) {
							font-size: 13px;
							gap: 8px;
						}

						@media (min-width: $br-desktop) {
							font-size: 14px;
						}

						.room-detail-icon {
							width: 16px;
							height: 16px;
							flex-shrink: 0;
							color: var(--neutral-500);
						}

												.room-size {
							.unit {
								.base-unit {
									/* Keep base unit (m, ft) at normal size */
									font-size: inherit;
								}

								.superscript {
									font-size: 10px;
									vertical-align: super;
									line-height: 1;
								}
							}
						}
					}
				}
			}
		}

		.room-rates-pricing {
			flex: 1;
			padding: 12px;
			background: var(--neutral-100);
			border-radius: 16px;

			@media (min-width: $br-tablet-sm) {
				padding: 14px;
				border-radius: 18px;
			}

			@media (min-width: $br-desktop) {
				padding: 16px;
				border-radius: 20px;
			}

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
					flex-direction: column;
					gap: 16px;
					padding: 16px;

					@media (min-width: $br-tablet-sm) {
						padding: 18px;
					}

					@media (min-width: $br-desktop) {
						flex-direction: row;
						justify-content: space-between;
						gap: 20px;
						padding: 20px;
					}

					.pricing-left {

						.board-name {
							display: flex;
							align-items: center;
							gap: 8px;

							.board-name-text {
								font-size: 14px;
								color: var(--neutral-900);
								font-weight: 500;
							}

							:deep(svg path),
							:deep(svg rect),
							:deep(svg circle) {
								stroke: var(--primary-500);
								fill: var(--primary-100);
							}
						}
					}

					.pricing-right {
						display: flex;
						flex-direction: column;
						align-items: stretch;
						gap: 12px;

						@media (min-width: $br-desktop) {
							align-items: flex-end;
							gap: 8px;
						}

						.commission-tag {
							background: var(--primary-100);
							color: var(--primary-700);
							padding: 4px 8px;
							border-radius: 8px;
							font-size: 12px;
							font-weight: 500;
							margin-bottom: 8px;
							display: inline-block;
						}

						.price-section {
							display: flex;
							flex-direction: column;
							align-items: stretch;
							gap: 16px;

							@media (min-width: $br-desktop) {
								flex-direction: row;
								align-items: center;
								gap: 20px;
							}
						}

						.price-details {
							text-align: left;

							@media (min-width: $br-desktop) {
								text-align: right;
							}

							.initial-price {
								font-size: 16px;
								color: var(--neutral-500);
								text-decoration: line-through;
								margin-bottom: 4px;
							}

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
							width: 100%;
							transition: background-color 0.3s ease;

							@media (min-width: $br-desktop) {
								width: 120px;
							}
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
					transition: all 0.3s ease;


					&:hover {
						color: var(--primary-600);
					}

					&:active {
						transform: scale(0.94);
					}

					:deep(svg path),
					:deep(svg rect),
					:deep(svg circle) {
						stroke: var(--primary-500);
						fill: var(--primary-100);
						stroke-width: 2.5px;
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

	// Room expansion transition with blur
	.room-expand-enter-active,
	.room-expand-leave-active {
		transition: all 0.4s cubic-bezier(0.4, 0.0, 0.2, 1);
	}

	.room-expand-enter-from {
		opacity: 0;
		filter: blur(4px);
		transform: translateY(-8px);
	}

	.room-expand-leave-to {
		opacity: 0;
		filter: blur(4px);
		transform: translateY(-8px);
	}

	.additional-deals {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	// Mobile responsive design - additional adjustments
	@media (max-width: $br-mobile) {
		.room-rates {
			padding: 16px 0;
		}

		.room-type-card {
			padding: 16px;
			border-radius: 16px;
		}
	}

	// Tablet responsive design adjustments
	@media (min-width: $br-tablet-sm) and (max-width: $br-tablet) {
		.room-type-card {
			padding: 20px;
		}
	}
}
</style>