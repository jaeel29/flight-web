<template>
	<div class="flight-detail-wrapper">
		<div class="flight-detail">
			<!-- <h1>Flight detail {{ flightId }}</h1> -->

			<div class="progress"></div>

			<div class="flight-detail-content">
				<div class="header">
					<p>
						<span>Round trip</span>
						<span>•</span>
						<span>1 traveller</span>
						<span>•</span>
						<span>Thu 13 Feb - Fri 23 Feb</span>
					</p>

					<h3>Select your ticket</h3>
				</div>

				<div class="details">
					<CardCheckout>
						<div class="card">
							<Icon name="icons:plane-checkout" mode="svg" size="48" />

							<h3 class="">Standart ticket</h3>

							<div class="options">
								<div class="option">
									<Icon name="icons:done" size="28" mode="svg" />
									<p>Cheapest price</p>
								</div>

								<div class="option">
									<Icon name="icons:cancel" size="28" mode="svg" />
									<p>No need for flexibility - you’re sure of your plans</p>
								</div>
							</div>
						</div>
					</CardCheckout>

					<CardCheckout>
						<div class="card">
							<Icon name="icons:global-checkout" mode="svg" size="48" />

							<h3 class="">Standart ticket</h3>

							<div class="options">
								<div class="option">
									<Icon name="icons:done" size="28" mode="svg" />
									<p>Cheapest price</p>
								</div>

								<div class="option">
									<Icon name="icons:cancel" size="28" mode="svg" />

									<p>No need for flexibility - you’re sure of your plans</p>
								</div>
							</div>
						</div>
					</CardCheckout>

					<CardCheckout>
						<div class="card-third">
							<div class="header">
								<h4>Ticket summary</h4>
							</div>

							<div class="content">
								<div class="depart">
									<div class="depart-header">
										<Icon name="flight:ram" size="36" mode="svg" />
										<div class="inner-content">
											<p class="title">Outband flight</p>
											<p class="airline-details">
												<span>Airline</span>
												<span>•</span>
												<span>Business Class</span>
											</p>
										</div>
									</div>

									<div class="depart-timeline">
										<p>12:30</p>

										<div class="stops">
											<Icon name="icons:plane-stops" size="18" mode="svg" />
											<span>2 stops</span>
										</div>

										<p>14:45</p>
									</div>

									<div class="depart-content">
										<div class="from-to">
											<div class="from">
												<p>CMN</p>
												<span>Casablanca</span>
											</div>

											<div class="to">
												<p>BER</p>
												<span>Berlin Hbf</span>
											</div>
										</div>

										<div class="date-time">
											<div class="date">
												<Icon name="icons:calendar-3" size="20" mode="svg" />
												<p>Feb 14, 2025</p>
											</div>

											<div class="time">
												<Icon name="icons:clock" size="20" mode="svg" />
												<p>2h 15m</p>
											</div>
										</div>
									</div>
								</div>
							</div>
						</div>
					</CardCheckout>
				</div>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import CardCheckout from '~/components/cardCheckout.vue';

definePageMeta({
	layout: 'search',
});

const route = useRoute();

const flightId = ref();

onMounted(() => {
	flightId.value = route.params.id;
	console.log('Hotel ID:', flightId.value);
});
</script>

<style scoped lang="scss">
.flight-detail-wrapper {
	flex: 1;
	width: 100%;
	background-color: var(--neutral-100);
	height: 100%;
	display: flex;
	flex-direction: column;
}

.flight-detail {
	max-width: 1200px;
	margin: 0 auto;
	/* background-color: red; */
	padding-top: 40px;
	height: 100%;
	width: 100%;
	flex: 1;
	padding: 24px;
}

.flight-detail-content {
	display: flex;
	flex-direction: column;
	gap: 32px;

	.header {
		display: flex;
		flex-direction: column;
		gap: 4px;

		p {
			font-weight: 400;
			font-size: 14px;
			color: var(--neutral-700);

			display: flex;
			align-items: center;
			flex-wrap: wrap;
			gap: 4px;
		}

		h3 {
			font-weight: 600;
			font-size: 24px;
			color: var(--neutral-900);
		}
	}

	.details {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;

		& > * {
			height: 500px;
			flex: 1;
			min-width: 300px;
			/* width: minmax(240px, 400px); */
		}
	}
}

.card {
	padding: 24px;

	h3 {
		font-family: var(--font-libre);
		font-style: italic;
		font-weight: 400;
		font-size: 24px;
		color: var(--neutral-900);
		margin-top: 28px;
	}

	.options {
		display: flex;
		flex-direction: column;
		gap: 10px;
		margin-top: 20px;

		.option {
			display: flex;
			gap: 8px;

			p {
				font-weight: 400;
				font-size: 14px;
				color: var(--neutral-700);
				line-height: 28px;
			}
		}
	}
}

.card-third {
	padding: 0;

	.header {
		border-bottom: 1px solid var(--neutral-200);
		background: var(--base-white);

		height: 64px;
		display: flex;
		justify-content: center;
		padding: 24px;

		h4 {
			font-weight: 600;
			font-size: 18px;
			color: var(--neutral-900);
		}
	}

	.content {
		padding: 24px;
		/* border: 1px solid blue; */

		.depart {
			display: flex;
			flex-direction: column;
			gap: 24px;

			.depart-header {
				display: flex;
				align-items: center;
				gap: 12px;

				.inner-content {
					display: flex;
					flex-direction: column;
					gap: 2px;

					.title {
						font-weight: 600;
						font-size: 14px;
						color: var(--neutral-900);
					}

					.airline-details {
						font-weight: 400;
						font-size: 14px;
						line-height: 17px;
						color: var(--neutral-700);
						display: flex;
						align-items: center;
						gap: 6px;
					}
				}
			}

			.depart-timeline {
				display: flex;
				align-items: center;
				justify-content: space-between;

				p {
					font-weight: 600;
					font-size: 22px;
					color: var(--neutral-900);
				}

				.stops {
					display: flex;
					flex-direction: row;
					align-items: center;
					padding: 6px;
					gap: 4px;

					background: var(--base-white);
					border: 1px solid var(--neutral-200);
					box-shadow: 0px 0.643663px 1.28733px rgba(0, 0, 0, 0.05);
					border-radius: 8px;

					font-weight: 500;
					font-size: 12px;
				}
			}

			.depart-content {
				/* border: 1px solid lime; */
				display: flex;
				flex-direction: column;
				gap: 20px;

				.from-to {
					display: flex;
					align-items: center;
					justify-content: space-between;

					.from,
					.to {
						font-weight: 400;
						font-size: 14px;
						color: var(--neutral-600);

						p {
							font-weight: 600;
							font-size: 16px;
							color: var(--neutral-900);
						}
					}

					.to {
						text-align: end;
					}
				}

				.date-time {
					display: flex;
					align-items: center;
					justify-content: space-between;

					.date,
					.time {
						display: flex;
						align-items: center;
						gap: 6px;

						font-weight: 400;
						font-size: 14px;
						color: var(--neutral-700);
					}
				}
			}
		}
	}
}
</style>
