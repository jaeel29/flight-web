<template>
	<Modal v-model:modelValue="isVisible" title="Confirm Your Booking" @close="handleClose">

        <!-- {{ roomData?.roomType.offerId }} -->
		<!-- Loading state -->
		<div v-if="isLoading" class="booking-loading">
			<div class="loading-content">
				<Icon name="lucide:loader-2" class="loading-spinner" size="32" />

				<div class="loading-spinner-container">
					<h3>Preparing your booking...</h3>
					<p>Getting room details and pricing information</p>
				</div>
			</div>
		</div>

		<!-- Actual booking content -->
		<div v-else-if="roomData && hotelData" class="booking-preview">
			<!-- Hotel Summary -->
			<div class="hotel-summary">
				<div class="hotel-image">
					<img
						:src="hotelData.hotelImages?.[0]?.url || '/images/hotels.png'"
						:alt="hotelData.name"
						class="summary-image"
					/>
				</div>
				<div class="hotel-info">
					<h3>{{ hotelData.name }}</h3>
					<div class="hotel-rating">
						<Rating :modelValue="hotelData.starRating || 4" :size="16" />
						<span v-if="hotelData.rating" class="review-score">{{ hotelData.rating }}/10</span>
					</div>
					<div class="hotel-location">
						<Icon name="lucide:map-pin" size="16" />
						<span>{{ hotelData.address || `${hotelData.city}, ${hotelData.country}` }}</span>
					</div>
				</div>
			</div>

			<!-- Selected Room Details -->
			<div class="room-summary">
				<h4>Selected Room</h4>
				<div class="room-details">
					<p>
						<strong>{{ roomData.rate.name }}</strong>
					</p>
					<p>{{ roomData.rate.adultCount }} Adults • {{ roomData.rate.boardName }}</p>
					<div class="room-price">
						<span class="price">
							{{
								formatCurrency(
									roomData.rate.retailRate.total[0]?.amount || 0,
									roomData.rate.retailRate.total[0]?.currency || 'USD'
								)
							}}
						</span>
						<span class="price-label">Total</span>
					</div>
				</div>
			</div>

			<!-- Booking Dates -->
			<div class="booking-dates">
				<h4>Stay Dates</h4>
				<p>{{ formatDate(bookingDates.checkin) }} - {{ formatDate(bookingDates.checkout) }}</p>
				<p class="nights-count">{{ calculateNights(bookingDates.checkin, bookingDates.checkout) }} nights</p>
			</div>

			<!-- Action Buttons -->
			<div class="booking-actions">
				<Button @click="handleClose" label="Cancel" variant="outline" :disabled="isCreatingPrebook" />
				<Button
					@click="handleProceedWithBooking"
					:label="isCreatingPrebook ? 'Creating Prebook...' : 'Proceed to Checkout'"
					variant="primary"
					:loading="isCreatingPrebook"
					:disabled="isCreatingPrebook"
				/>
			</div>
		</div>
	</Modal>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
import Modal from '~/components/ui/modal.vue';
import Button from '~/components/ui/button.vue';
import Rating from '~/components/shared/Rating.vue';
import { formatCurrency, formatDate, calculateNights } from '~/utils/booking';

// ============================================================================
// PROPS AND EMITS
// ============================================================================
interface Props {
	modelValue: boolean;
	isLoading?: boolean;
	isCreatingPrebook?: boolean;
	roomData?: {
		rate: any;
		roomType: any;
	} | null;
	hotelData?: any;
	bookingDates: {
		checkin: string;
		checkout: string;
	};
}

interface Emits {
	(e: 'update:modelValue', value: boolean): void;
	(e: 'close'): void;
	(e: 'proceed-with-booking'): void;
}

const props = withDefaults(defineProps<Props>(), {
	isLoading: false,
	isCreatingPrebook: false,
	roomData: null,
	hotelData: null,
});

const emit = defineEmits<Emits>();

// ============================================================================
// COMPUTED PROPERTIES
// ============================================================================
const isVisible = computed({
	get: () => props.modelValue,
	set: (value: boolean) => emit('update:modelValue', value),
});

// ============================================================================
// EVENT HANDLERS
// ============================================================================
const handleClose = () => {
	emit('close');
};

const handleProceedWithBooking = () => {
	emit('proceed-with-booking');
};
</script>

<style scoped lang="scss">
// Booking Preview Modal Styles
.booking-preview {
	padding: 0;
	width: 100%;
	max-width: 600px;
	
	@media (max-width: $br-mobile) {
		width: 100vw;
		max-width: none;
	}

	.hotel-summary {
		display: flex;
		gap: 16px;
		margin-bottom: 24px;
		padding: 24px;

		.hotel-image {
			flex-shrink: 0;
			width: 80px;
			height: 80px;
			border-radius: 8px;
			overflow: hidden;

			.summary-image {
				width: 100%;
				height: 100%;
				object-fit: cover;
			}
		}

		.hotel-info {
			flex: 1;

			h3 {
				margin: 0 0 8px 0;
				font-size: 18px;
				color: var(--headline-color);
			}

			.hotel-rating {
				display: flex;
				align-items: center;
				gap: 8px;
				margin-bottom: 8px;

				.review-score {
					font-size: 14px;
					color: var(--body-color);
				}
			}

			.hotel-location {
				display: flex;
				align-items: center;
				gap: 6px;
				color: var(--body-color);
				font-size: 14px;
			}
		}
	}

	.room-summary,
	.booking-dates {
		padding: 0 24px;

		h4 {
			margin: 0 0 12px 0;
			font-size: 16px;
			color: var(--headline-color);
		}

		.room-details {
			p {
				margin: 0 0 8px 0;
				color: var(--body-color);
			}

			.room-price {
				margin-top: 12px;

				.price {
					font-size: 20px;
					font-weight: 700;
					color: var(--headline-color);
				}

				.price-label {
					font-size: 14px;
					color: var(--body-color);
					margin-left: 8px;
				}
			}
		}

		.nights-count {
			color: var(--body-color);
			font-size: 14px;
			margin: 4px 0 0 0;
		}
	}

	.booking-actions {
		display: flex;
		gap: 12px;
		justify-content: flex-end;
		border-top: 1px solid var(--neutral-200);
		padding: 24px;
		margin-top: 24px;
	}
}

// Booking Loading Modal Styles
.booking-loading {
	padding: 60px 40px;
	text-align: center;
	width: 100%;
	max-width: 500px;
	min-height: 200px;
	display: flex;
	align-items: center;
	justify-content: center;
	
	@media (max-width: $br-mobile) {
		width: 100vw;
		max-width: none;
		padding: 40px 20px;
	}

	.loading-content {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 20px;

		.loading-spinner {
			animation: spin 1s linear infinite;
			color: var(--primary-500);
		}

		.loading-spinner-container {
			display: flex;
			flex-direction: column;
			align-items: center;
			gap: 4px;
		}

		h3 {
			margin: 0;
			font-size: 20px;
			color: var(--headline-color);
			font-weight: 600;
		}

		p {
			margin: 0;
			font-size: 16px;
			color: var(--body-color);
			opacity: 0.8;
		}
	}
}

// Mobile responsive styles
@media (max-width: $br-mobile) {
	.booking-preview {
		.hotel-summary {
			padding: 16px;
			margin-bottom: 16px;
			
			.hotel-image {
				width: 60px;
				height: 60px;
			}
			
			.hotel-info {
				h3 {
					font-size: 16px;
					margin-bottom: 6px;
				}
				
				.hotel-location {
					font-size: 13px;
				}
			}
		}
		
		.room-summary,
		.booking-dates {
			padding: 0 16px;
			
			h4 {
				font-size: 15px;
				margin-bottom: 10px;
			}
			
			.room-details {
				.room-price {
					.price {
						font-size: 18px;
					}
					
					.price-label {
						font-size: 13px;
					}
				}
			}
		}
		
		.booking-actions {
			padding: 16px;
			margin-top: 16px;
			flex-direction: column-reverse;
			
			.btn {
				width: 100%;
				padding: 12px 16px;
				font-size: 16px;
			}
		}
	}
}

@media (min-width: $br-tablet-sm) and (max-width: $br-tablet) {
	.booking-preview {
		.hotel-summary {
			padding: 20px;
		}
		
		.room-summary,
		.booking-dates {
			padding: 0 20px;
		}
		
		.booking-actions {
			padding: 20px;
		}
	}
}

// Animation keyframes
@keyframes spin {
	0% { transform: rotate(0deg); }
	100% { transform: rotate(360deg); }
}
</style>