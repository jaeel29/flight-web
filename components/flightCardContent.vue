<template>
	<div class="flight-content-wrapper">
		<div class="flight-content">
			<div class="flight-content-header">
				<div class="flight-content-header-subhead">
					<Icon :name="`airline:${flight.icon}`" size="26" mode="svg" />

					<p>
						<span>{{ flight.airline }}</span>
						<span>•</span>
						<span>{{ flight.class }}</span>
					</p>

					<div class="price">{{ flight.price }}</div>
				</div>
			</div>

			<div :class="['flight-content-timeline', { backward: props.flightType === 'backward' }]">
				<p class="timeline-depart">{{ flight.departureTime }}</p>

				<div class="timeline-line">
					<img src="assets/icons/timeline.svg" alt="Dashed Line" />

					<div class="timeline-line-estimation">
						<div class="icon-plane">
							<Icon name="icons:fancy-plane" mode="svg" size="32" />
						</div>

						<p class="duration">
							{{ flight.duration }}
							<span> • </span>
							Nonstop
						</p>
					</div>
				</div>

				<p class="timeline-arrival">{{ flight.arrivalTime }}</p>
			</div>

			<div class="flight-card-footer">
				<div class="flight-content-footer">
					<Icon name="icons:arrow-ticket-rotate" size="20" mode="svg" />

					<div class="flight-content-footer-inner">
						<span>{{ flight.departureAirportCode }}</span>
						<span>•</span>
						<span>{{ flight.departureAirportName }}</span>
					</div>
				</div>
				<div class="flight-content-footer">
					<Icon name="icons:arrow-ticket-rotate" size="20" mode="svg" />

					<div class="flight-content-footer-inner">
						<span>{{ flight.arrivalAirportCode }}</span>
						<span>•</span>
						<span>{{ flight.arrivalAirportName }}</span>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
import type { FlightSegment } from '~/types/flights';

const props = defineProps<{
	flightType: 'forward' | 'backward';
	flight: FlightSegment;
}>();
</script>

<style lang="scss" scoped>
.flight-content-wrapper {
	border-bottom: 1px solid var(--neutral-200);
}

.flight-content {
	padding: 20px;
	display: flex;
	flex-direction: column;
	gap: 24px;

	h5 {
		font-weight: 500;
		font-size: 18px;
		color: var(--neutral-900);
	}
}

.flight-content-header {
	display: flex;
	flex-direction: column;
	gap: 6px;

	&-headline,
	&-subhead {
		display: flex;
		align-items: center;
		gap: 6px;
	}

	.flight-content-header-subhead {
		display: flex;
		align-items: center;
		gap: 6px;

		p {
			font-weight: 400;
			font-size: 14px;
			color: var(--neutral-700);

			display: flex;
			align-items: center;
			gap: 4px;
		}

		.price {
			font-weight: 500;
			font-size: 20px;
			color: var(--neutral-900);
			text-align: end;
			white-space: nowrap;
			margin-left: auto;
		}
	}
}

.flight-card-footer {
	display: flex;
	align-items: center;
	justify-content: space-between;
}

.flight-content-footer {
	display: flex;
	align-items: center;
	gap: 6px;

	.flight-content-footer-inner {
		display: flex;
		align-items: center;
		gap: 4px;

		span {
			font-size: 14px;
			color: var(--neutral-600);
		}
	}
}

.flight-content-timeline {
	display: flex;
	align-items: center;
	gap: 16px;

	.timeline-depart,
	.timeline-arrival {
		font-weight: 500;
		font-size: 14px;
		color: var(--neutral-900);
	}

	.timeline-line {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		height: 24px;
		position: relative;

		img {
			width: 100%;
		}
	}

	.timeline-line-estimation {
		position: absolute;
		top: -8px;
		display: flex;
		flex-direction: column;
		align-items: center;

		.duration {
			font-size: 12px;
			font-weight: 400;
			color: var(--neutral-900);
			white-space: nowrap;
			margin-top: 8px;

			span {
				font-weight: 300;
				font-size: 12px;
				color: var(--neutral-500);
			}
		}

		.icon-plane {
			width: 60px;
			height: 40px;
			display: flex;
			align-items: center;
			justify-content: center;
			background-color: var(--base-white);
			border: 1px solid var(--neutral-200);
			border-radius: 40px;
			overflow: hidden;

			/* background: linear-gradient(180deg, #28292e 0%, #0c0d0f 100%); */
			background-color: var(--neutral-200);
			border: 1px solid rgba(255, 255, 255, 0.09);
			box-shadow:
				inset 0px 0.417145px 5.63145px rgba(255, 255, 255, 0.16),
				0px 0px 0px 2px white;

			&:deep(svg) {
				/* animation: moveForwardPlane 2.6s ease-out infinite; */
			}
		}
	}
}

.flight-content-timeline.backward {
	.timeline-line-estimation {
		.icon-plane {
			transform: rotate(180deg);
		}
	}
}

@keyframes moveForwardPlane {
	0% {
		transform: translateX(-80px) scale(0.3);
		opacity: 1;
	}

	50% {
		transform: scale(0.9);
		opacity: 1;
	}

	100% {
		transform: translateX(100px) scale(0.3);
		opacity: 1;
	}
}
</style>
