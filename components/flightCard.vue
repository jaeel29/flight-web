<template>
	<div class="flight-card-wrapper" @click="flightDetailHandler">
		<div class="flight-header">
			<span class="tag-recommended">{{ flight.tag }}</span>

			<!-- <div class="price">{{ flight.totalPrice }}</div> -->
		</div>

		<div class="flight-cards">
			<FlightCardContent flightType="forward" @click="showModal = true" :flight="flight.departureFlight" />
			<FlightCardContent flightType="backward" @click="showModal = true" :flight="flight.returnFlight" />
		</div>

		<Modal v-model="showModal">
			<div class="modal-wrapper">
				<div class="modal-header">
					<h4>Select fare</h4>

					<div class="close-icon" @click="showModal = false">
						<Icon name="icons:close-2" size="10" mode="svg" />
					</div>
				</div>

				<div class="details">
					<p>12:30 - 14:45 (9h 20m, 2 stops)</p>

					<div class="supplier">
						<Icon name="airline:ram" size="26" mode="svg" />
						<p>Royal Air Maroc</p>
					</div>
				</div>

				<div class="pricing">
					<FlightPricingCard v-for="(item, index) in pricingOptions" :key="index" :pricingData="item" />
				</div>
			</div>
		</Modal>
	</div>
</template>

<script lang="ts" setup>
import FlightCardContent from './flightCardContent.vue';
import { ref } from 'vue';
import FlightPricingCard from './flightPricingCard.vue';
import type { RoundtripFlight } from '~/types/flights';
import { pricingOptions } from '~/types/pricingCards';

defineProps<{ flight: RoundtripFlight }>();

const showModal = ref(false);

const flightDetailHandler = () => {
	// navigateTo('/flights/ckdjsn');
};
</script>

<style scoped lang="scss">
.flight-card-wrapper {
	width: 100%;
	background-color: var(--base-white);
	border: 1px solid var(--neutral-300);
	border-radius: 16px;
	cursor: pointer;
	transition: all 0.3s ease-out;
	overflow: hidden;

	&:hover {
		/* background-color: var(--neutral-100); */
		border: 1px solid var(--neutral-900);
		box-shadow:
			0px 4px 4px 0px rgba(0, 0, 0, 0.25),
			0px 41px 67px 0px rgba(7, 12, 16, 0.02),
			0px 17.129px 27.991px 0px rgba(7, 12, 16, 0.03),
			0px 9.158px 14.965px 0px rgba(7, 12, 16, 0.04),
			0px 5.134px 8.389px 0px rgba(7, 12, 16, 0.04),
			0px 2.727px 4.456px 0px rgba(7, 12, 16, 0.05),
			0px 0px 0px 2px #070c10;
	}

	&:hover .flight-footer {
		background-color: #f4fffc;
	}
}

.flight-header {
	width: 100%;
	padding: 12px 20px;
	display: flex;
	align-items: center;
	gap: 16px;
	border-bottom: 1.5px solid var(--neutral-200);
}

.tag {
	/* height: 32px; */
	/* padding: 10px; */
	display: flex;
	justify-content: center;
	align-items: center;
	gap: 8px;
	border-radius: 8px;
	font-weight: 400;
	font-size: 14px;
	/* cursor: copy; */
	pointer-events: none;

	&-recommended {
		@extend .tag;
		color: var(--neutral-900);

		/* background: linear-gradient(180deg, #28292e 0%, #0c0d0f 100%); */
		/* border: 1px solid rgba(255, 255, 255, 0.09); */
		/* box-shadow: inset 0px 0.417145px 5.63145px rgba(255, 255, 255, 0.16); */
	}

	&-seats {
		@extend .tag;
		color: var(--neutral-900);

		/* background-color: #f3f3f3; */
		/* background: linear-gradient(180deg, #eeeeee 0%, #ebecec 100%); */
		/* border: 1px solid rgba(114, 114, 114, 0.1); */
		/* box-shadow: inset 0px 0.417145px 5.63145px rgba(255, 255, 255, 0.16); */
	}
}

.reset {
	font-weight: 500;
	font-size: 14px;
	color: #3279e5;
	cursor: pointer;
	transition: all 0.5s ease-out;

	&:hover {
		text-decoration: underline;
	}
}

.divider {
	position: absolute;
	left: 0;
	top: 24px;
	width: 100%;
	border: 1px dashed #ff0000;
}

.amenities {
	display: flex;
	align-items: center;
	gap: 6px;
	flex-wrap: wrap;
}

.amenity {
	display: flex;
	align-items: center;
	padding: 8px;
	gap: 4px;
	height: 32px;
	background: var(--base-white);
	border: 1px solid #e9e9e9;
	border-radius: 8px;
}

.price {
	font-weight: 500;
	font-size: 20px;
	color: var(--neutral-900);
	text-align: end;
	white-space: nowrap;
	margin-left: auto;
}

.flight-footer {
	position: relative;
	padding: 24px;
	display: flex;
	align-items: center;
	justify-content: space-between;
	/* border-top: 1.5px solid var(--neutral-200); */
}

.flight-cards {
	:deep(.flight-content-wrapper):last-of-type {
		border-bottom: 0;
	}
}

.modal-wrapper {
	max-width: 1200px;
	max-height: 900px;
	overflow: hidden;

	.modal-header {
		padding: 24px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		border-bottom: 1px solid var(--neutral-200);

		h4 {
			font-weight: 600;
			font-size: 20px;
			line-height: 24px;
			color: var(--neutral-900);
		}

		.close-icon {
			width: 30px;
			height: 30px;
			border: 1px solid var(--neutral-300);
			border-radius: 50%;
			display: flex;
			align-items: center;
			justify-content: center;
			cursor: pointer;

			&:hover {
				background-color: var(--neutral-100);
			}
		}
	}

	.details {
		padding: 24px;
		display: flex;
		flex-direction: column;
		gap: 10px;

		& > p {
			font-weight: 500;
			font-size: 18px;
			color: var(--neutral-900);
		}

		.supplier {
			display: flex;
			align-items: center;
			gap: 6px;

			p {
				font-weight: 400;
				font-size: 12px;
				color: var(--neutral-700);
			}
		}
	}

	.pricing {
		padding: 24px;
		display: flex;
		gap: 16px;
		overflow-y: auto;
	}
}
</style>

<!-- <div class="flight-footer">
			<div class="amenities">
				<div class="amenity">
					<Icon name="icons:wifi" size="16" mode="svg" />
					<p>Wifi</p>
				</div>

				<div class="amenity">
					<Icon name="icons:socket" size="16" mode="svg" />
					<p>Socket</p>
				</div>

				<div class="amenity">
					<Icon name="icons:baggage" size="16" mode="svg" />
					<p>baggage</p>
				</div>
			</div>

			<div class="price">USD 300$</div>
		</div> -->
