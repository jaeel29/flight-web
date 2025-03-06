<template>
	<div class="flight-content-wrapper">
		<div class="flight-content">
			<div class="flight-content-header">
				<!-- <div class="flight-content-header-headline">
						<h5>Casablanca</h5>
						<Icon name="icons:arrow-ticket" size="20" mode="svg" />
						<h5>Berlin Hbf</h5>
					</div> -->

				<div class="flight-content-header-subhead">
					<Icon name="flight:ram" size="26" mode="svg" />

					<p>
						<span>RAM</span>
						<span>•</span>
						<span>Business Class</span>
					</p>
				</div>
			</div>

			<div :class="['flight-content-timeline', { backward: props.flightType === 'backward' }]">
				<p class="timeline-depart">12:30</p>

				<div class="timeline-line">
					<!-- <Icon name="icons:timeline" mode="svg" /> -->
					<!-- <NuxtImage src="/assets/icons/timeline.svg" alt="Dashed Line" width="100%" height="auto" /> -->
					<img src="assets/icons/timeline.svg" alt="Dashed Line" />

					<div class="timeline-line-estimation">
						<div class="icon-plane">
							<!-- <Icon name="icons:plane" mode="svg" size="24" /> -->
							<Icon name="icons:fancy-plane" mode="svg" size="40" />
						</div>

						<p class="">2h 15m</p>
					</div>
				</div>

				<p class="timeline-arrival">14:45</p>
			</div>

			<div class="flight-card-footer">
				<div class="flight-content-footer">
					<Icon name="icons:arrow-ticket-rotate" size="20" mode="svg" />

					<div class="flight-content-footer-inner">
						<span>CMN</span>
						<span>•</span>
						<span>Mohamed V</span>
					</div>
				</div>
				<div class="flight-content-footer">
					<Icon name="icons:arrow-ticket-rotate" size="20" mode="svg" />

					<div class="flight-content-footer-inner">
						<span>CMN</span>
						<span>•</span>
						<span>Mohamed V</span>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
const props = defineProps<{
	flightType: 'forward' | 'backward';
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

	span {
		font-size: 14px;
		color: var(--neutral-600);
	}
}

.flight-content-timeline {
	display: flex;
	align-items: center;
	gap: 16px;

	.timeline-depart,
	.timeline-arrival {
		font-weight: 600;
		font-size: 18px;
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

		p {
			font-weight: 400;
			font-size: 14px;
			font-weight: 600;
			color: var(--neutral-900);
			white-space: nowrap;
			margin-top: 12px;
		}

		.icon-plane {
			width: 40px;
			height: 40px;
			display: flex;
			align-items: center;
			justify-content: center;
			background-color: var(--base-white);
			border: 1px solid var(--neutral-200);
			border-radius: 50%;
			overflow: hidden;

			background: linear-gradient(180deg, #28292e 0%, #0c0d0f 100%);
			border: 1px solid rgba(255, 255, 255, 0.09);
			box-shadow:
				inset 0px 0.417145px 5.63145px rgba(255, 255, 255, 0.16),
				0px 0px 0px 2px white;

			&:deep(svg) {
				animation: moveForwardPlane 2.6s ease-in-out infinite;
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
		transform: translateX(-40px);
		opacity: 0;
	}
	20% {
		opacity: 1;
	}
	50% {
		opacity: 1;
	}

	100% {
		transform: translateX(100px);
		opacity: 1;
	}
}
</style>
