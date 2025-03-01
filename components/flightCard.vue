<template>
	<div class="flight-card-wrapper" @click="flightDetailHandler">
		<div class="flight-header">
			<span class="btn-recommended">Recommended</span>
			<span class="btn-seats">30 seats left</span>
		</div>

		<div class="flight-content-wrapper">
			<div class="flight-content">
				<div class="flight-content-header">
					<div class="flight-content-header-headline">
						<h5>Casablanca</h5>
						<Icon name="icons:arrow-ticket" size="20" mode="svg" />
						<h5>Berlin Hbf</h5>
					</div>

					<div class="flight-content-header-subhead">
						<span>RAM</span>
						<span>•</span>
						<span>Business Class</span>
					</div>
				</div>

				<div class="flight-content-timeline">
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

		<div class="flight-footer">
			<!-- <div class="divider"></div> -->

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
		</div>
	</div>
</template>

<script lang="ts" setup>
import { navigateTo } from 'nuxt/app';

const flightDetailHandler = () => {
	navigateTo('/flights/ckdjsn');
};
</script>

<style scoped lang="scss">
.flight-card-wrapper {
	width: 100%;
	background-color: var(--base-white);
	border: 1px solid var(--neutral-300);
	border-radius: 16px;
	cursor: pointer;
	transition: all 0.4s ease-out;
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
	padding: 24px;
	display: flex;
	align-items: center;
	gap: 8px;
	border-bottom: 1.5px solid var(--neutral-200);
}

.btn {
	height: 32px;
	padding: 10px;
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
		@extend .btn;
		color: var(--base-white);

		background: linear-gradient(180deg, #28292e 0%, #0c0d0f 100%);
		border: 1px solid rgba(255, 255, 255, 0.09);
		box-shadow: inset 0px 0.417145px 5.63145px rgba(255, 255, 255, 0.16);
	}

	&-seats {
		@extend .btn;
		background-color: #f3f3f3;
		color: var(--neutral-900);

		background: linear-gradient(180deg, #eeeeee 0%, #ebecec 100%);
		border: 1px solid rgba(114, 114, 114, 0.1);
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

.flight-content-wrapper {
}

.flight-content {
	padding: 24px;
	display: flex;
	flex-direction: column;
	gap: 40px;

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

.flight-footer {
	position: relative;
	padding: 24px;
	display: flex;
	align-items: center;
	justify-content: space-between;
	border-top: 1.5px solid var(--neutral-200);
}

.flight-content-timeline {
	display: flex;
	align-items: center;
	gap: 8px;

	.timeline-depart,
	.timeline-arrival {
		font-weight: 600;
		font-size: 24px;
		color: var(--neutral-900);
	}

	.timeline-line {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		height: 24px;
		position: relative;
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
			box-shadow: inset 0px 0.417145px 5.63145px rgba(255, 255, 255, 0.16);

			&:deep(svg) {
				animation: movePlane 2.6s ease-in-out infinite;
			}
		}
	}
}
@keyframes movePlane {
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
	font-size: 24px;
	line-height: 34px;
	color: #04ac79;
	text-align: end;
	white-space: nowrap;
}
</style>
