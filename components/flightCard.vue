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
							<Icon name="icons:plane" mode="svg" size="24" />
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

<style scoped>
.flight-card-wrapper {
	width: 100%;
	/* background-color: var(--surface-bg-flights); */
	background-color: var(--base-white);
	border: 1px solid var(--neutral-300);
	border-radius: 16px;
	cursor: pointer;
}

.flight-header {
	width: 100%;
	padding: 24px;
	display: flex;
	align-items: center;
	gap: 6px;
	border-bottom: 1.5px solid var(--neutral-200);
}

.btn-recommended,
.btn-seats {
	height: 32px;
	padding: 10px;
	display: flex;
	justify-content: center;
	align-items: center;
	gap: 8px;
	background-color: #2f92ff;
	/* border: 1px solid rgba(0, 0, 0, 0.1); */
	border-radius: 8px;
	/* cursor: pointer; */

	color: var(--base-white);
	font-weight: 400;
	font-size: 14px;
}

.btn-seats {
	background-color: #f3f3f3;
	color: var(--neutral-900);
}

/* .btn-recommended:hover {
	background-color: #137ae8;
}

.btn-seats:hover {
	background-color: #e2e2e2;
} */

.reset {
	font-weight: 500;
	font-size: 14px;
	color: #3279e5;
	cursor: pointer;
	transition: all 0.5s ease-out;
}

.reset:hover {
	text-decoration: underline;
}

.flight-content-wrapper {
	/* height: 200px; */
}

.flight-content {
	padding: 24px;
	display: flex;
	flex-direction: column;
	gap: 32px;
}

.flight-content h5 {
	font-weight: 500;
	font-size: 18px;

	color: var(--neutral-900);
}

.flight-content-header {
	display: flex;
	flex-direction: column;
	gap: 6px;
}

.flight-content-header-headline {
	display: flex;
	align-items: center;
	gap: 6px;
}

.flight-content-header-subhead {
	display: flex;
	align-items: center;
	gap: 6px;
}

.flight-content-header-subhead span,
.flight-content-footer span {
	font-size: 14px;
	color: var(--neutral-600);
}

.flight-content-timeline {
	/* height: 100px; */
	/* background-color: var(--neutral-100); */
	display: flex;
	align-items: center;
	gap: 8px;

	/* padding: 24px; */
}

.timeline-depart,
.timeline-arrival {
	font-weight: 600;
	font-size: 24px;
	color: var(--neutral-900);
}

.timeline-arrival {
}

.timeline-line {
	flex: 1;
	display: flex;
	align-items: center;
	justify-content: center;
	height: 24px;

	position: relative;
	/* border: 1px solid red; */
}

.timeline-line > * {
	/* width: 100%; */
	/* background-color: yellow; */
}

.timeline-line-estimation {
	position: absolute;
	top: 0px;

	display: flex;
	flex-direction: column;
	align-items: center;
}

.timeline-line-estimation p {
	font-weight: 400;
	font-size: 14px;
	color: var(--neutral-700);
	white-space: nowrap;
}

.flight-content-footer {
	display: flex;
	align-items: center;
	gap: 6px;
}

.flight-footer {
	position: relative;
	padding: 24px;
	/* padding-top: 48px; */
	display: flex;
	align-items: center;
	justify-content: space-between;

	border-top: 1.5px solid var(--neutral-200);
}

.flight-content-footer-inner {
	display: flex;
	align-items: center;
	gap: 6px;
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
}

.amenity {
	display: flex;
	align-items: center;
	padding: 8px;
	gap: 4px;
	height: 32px;

	/* display: inline-block; */

	background: var(--base-white);
	border: 1px solid #e9e9e9;
	border-radius: 8px;
}

.price {
	font-weight: 500;
	font-size: 28px;
	line-height: 34px;

	color: #fa473f;
}
</style>
