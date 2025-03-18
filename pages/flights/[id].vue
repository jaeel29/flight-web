<template>
	<div class="flight-detail-wrapper">
		<div class="flight-detail">
			<!-- <h1>Flight detail {{ flightId }}</h1> -->

			<div class="progress">
				<Stepper :currentStep="currentStep" :steps="steps" />
			</div>

			<div class="flight-detail-content">
				<div class="header">
					<p>
						<span>Round trip</span>
						<span>•</span>
						<span>1 traveller</span>
						<span>•</span>
						<span>Thu 13 Feb - Fri 23 Feb</span>
					</p>

					<!-- <h3 v-if="currentStep === 1">Fill in your details</h3>
					<h3 v-if="currentStep === 2">Select your seats</h3>
					<h3 v-if="currentStep === 3">Confirm & Pay</h3> -->

					<h3>{{ steps[currentStep - 1].label }}</h3>
				</div>

				<div class="details">
					<div class="info-wrapper">
						<Transition name="fade" mode="out-in">
							<div :key="currentStep" class="info-content">
								<Card v-if="currentStep === 1" class="empty"> </Card>

								<Card v-if="currentStep === 2" class="seats">
									<SelectSeat />
									<SelectSeat />
								</Card>

								<Card v-if="currentStep === 3" class="details-baggages">
									<header>
										<h3>Add extra check-in bags</h3>
										<p>2 bags included for each passenger</p>
									</header>

									<div class="baggages-content">
										<div class="user">
											<h4>Passenger 1</h4>
											<p>Adult</p>
										</div>

										<div v-for="(item, index) in 2" :key="index" class="departure-arrival">
											<div class="departure-arrival-content">
												<div class="left">
													<Icon name="airline:ram" size="38" mode="svg" />

													<div class="content">
														<p class="headline">Departure</p>

														<div class="inner-content">
															<p>Casablanca</p>
															<Icon name="icons:arrow-right" size="20" mode="svg" />
															<p>Berlin Hbf</p>
														</div>
													</div>
												</div>

												<div class="right">
													<div class="baggage-amount">
														<p>
															<span>&#215;</span>
															<span>2</span>
														</p>

														<Icon name="icons:baggage" size="24" mode="svg" />
													</div>

													<div class="ctas">
														<Button label="Included" variant="success" size="small" />
														<Button label="Add baggage" size="small" />
													</div>
												</div>
											</div>
										</div>
									</div>
								</Card>

								<Card v-if="currentStep === 4" class="extras">
									<div class="extras-header">
										<h4>Security Fast Track</h4>
										<p>Access an exclusive Fast Track lane with short queues and breeze through security.</p>
									</div>

									<div class="extras-content">
										<div class="left">
											<Icon name="illus:fast-track" size="270" mode="svg" />
										</div>

										<div class="right">
											<h5>Why choose Security Fast Track?</h5>

											<div class="options">
												<div class="option">
													<Icon name="icons:check" size="22" mode="svg" />
													<p>Price match</p>
												</div>
												<div class="option">
													<Icon name="icons:check" size="22" mode="svg" />
													<p>Crowd free</p>
												</div>
												<div class="option">
													<Icon name="icons:check" size="22" mode="svg" />
													<p>Dedicated Fast Track Lane</p>
												</div>
												<div class="option">
													<Icon name="icons:check" size="22" mode="svg" />
													<p>Save Time</p>
												</div>
											</div>

											<div class="flights">
												<div class="departure">
													<div class="left-content">
														<!-- <Icon name="icons:plane-5" size="24" mode="svg" /> -->
														<p>Casablanca</p>
													</div>

													<div class="status">
														<Icon name="" mode="" size="16" />

														<p>Not available</p>
													</div>
												</div>

												<div class="departure">
													<div class="left-content">
														<!-- <Icon name="icons:plane-5" size="24" mode="svg" /> -->
														<p>Casablanca</p>
													</div>

													<div class="status">
														<Icon name="" mode="" size="16" />

														<p>Not available</p>
													</div>
												</div>
											</div>
										</div>
									</div>
								</Card>

								<Card v-if="currentStep === 4" class="travel">
									<div class="travel-header">
										<h4>Travel insurance</h4>
										<p>You can't put a price on peace of mind</p>
									</div>

									<div class="travel-content"></div>
								</Card>

								<Card v-if="currentStep === 4" class="hotels">
									<div class="hotels-header">
										<h4>Save on hotels in London</h4>
										<p>Find your flight through us and get a reduced room rate too.</p>
									</div>

									<div class="hotels-content"></div>
								</Card>

								<Card v-if="currentStep === 5" class="details-tickets">
									<form @submit.prevent="handleSubmit">
										<Input v-model="formData.firstName" label="First name" type="text" placeholder="First name" />
										<Input v-model="formData.lastName" label="Last Name" type="text" placeholder="Last name" />
										<Input v-model="formData.email" label="Email" type="text" placeholder="Enter your email" />
										<Input v-model="formData.phoneNumber" label="Phone Number" type="text" />
										<!-- <Input v-model="formData.password" label="Password" type="password" placeholder="Enter your password" /> -->
										<!-- @validation="isPasswordValid = $event" -->
									</form>
								</Card>

								<div :class="['call-to-actions', ctaClass]">
									<Button label="Back" variant="outline" @click="handleBack" v-if="currentStep > 2" />
									<Button label="Next" @click="handleNext" v-if="currentStep < steps.length" />
									<Button label="Confirm" v-if="currentStep === steps.length" />
								</div>
							</div>
						</Transition>
					</div>

					<Card class="card-third">
						<div class="header">
							<h4>Ticket summary</h4>
						</div>

						<div class="cards">
							<AirlineCard />
							<AirlineCard />
						</div>

						<div class="summary-cta">
							<Button label="Show details" variant="outline" @click="showModal = true" />
						</div>
					</Card>

					<Modal v-model="showModal">
						<div class="modal-wrapper">
							<div class="modal-header">
								<h4>Flight details</h4>

								<div class="close-icon" @click="showModal = false">
									<Icon name="icons:close-2" size="10" mode="svg" />
								</div>
							</div>

							<div class="details"></div>
						</div>
					</Modal>
				</div>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import AirlineCard from '~/components/airlineCard.vue';
import Button from '~/components/button.vue';
import Card from '~/components/card.vue';
import Input from '~/components/input.vue';
import SelectSeat from '~/components/selectSeat.vue';
import Stepper from '~/components/stepper.vue';

definePageMeta({
	layout: 'search',
});

const showModal = ref(false);

const route = useRoute();

const steps = ref([
	{ label: 'Flight', icon: 'plane-5' },
	{ label: 'Seats', icon: 'seats' },
	{ label: 'Bags', icon: 'bags' },
	{ label: 'Extras', icon: 'extras' },
	{ label: 'Check & Pay', icon: 'payment' },
]);

// Track the current step
const currentStep = ref(2);

// Handle step navigation
const handleNext = () => {
	if (currentStep.value < steps.value.length) {
		currentStep.value++;
	}
};

const handleBack = () => {
	if (currentStep.value > 1) {
		currentStep.value--;
	}
};

const ctaClass = computed(() => {
	if (currentStep.value === 1) return 'margin-left';
	if (currentStep.value === 2) return 'margin-left';
});

// Define the form data type
interface FormData {
	firstName: string;
	lastName: string;
	email: string;
	password: string;
	phoneNumber: string;
}

// Initialize form data with types
const formData = ref<FormData>({
	firstName: '',
	lastName: '',
	email: '',
	password: '',
	phoneNumber: '',
});

// const isPasswordValid = ref(false);

const handleSubmit = () => {
	// if (isPasswordValid.value) {
	console.log('Form submitted:', formData.value);
	// }
};

onMounted(() => {
	// Skip Flight selection step
	currentStep.value = 2;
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
	padding: 0 24px;
}

.flight-detail {
	max-width: 1200px;
	margin: 0 auto;
	padding-top: 40px;
	height: 100%;
	width: 100%;
	flex: 1;

	.progress {
		display: flex;
		align-items: center;
		justify-content: center;
		margin-bottom: 40px;
	}
}

.flight-detail-content {
	display: flex;
	flex-direction: column;
	gap: 32px;
	padding-bottom: 40px;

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
		gap: 20px;

		.info-wrapper {
			flex: 1;
			height: max-content;
			display: flex;
			flex-direction: column;
			gap: 12px;
			min-width: 700px;

			.info-content {
				display: flex;
				flex-direction: column;
				gap: 12px;
			}

			.details-tickets {
				gap: 16px;
				padding: 24px;
				background: var(--base-white);

				form {
					width: 100%;

					display: flex;
					flex-direction: column;
					gap: 16px;
				}
			}

			.details-baggages {
				/* height: 400px; */

				header {
					height: 88px;
					border-bottom: 1px solid var(--neutral-200);
					display: flex;
					flex-direction: column;
					justify-content: center;
					gap: 4px;
					padding-left: 24px;

					h3 {
						font-weight: 600;
						font-size: 18px;
						line-height: 22px;
						color: var(--neutral-900);
					}

					p {
						font-weight: 300;
						font-size: 14px;
						color: var(--neutral-600);
					}
				}

				.baggages-content {
					padding: 24px;
					display: flex;
					flex-direction: column;
					gap: 24px;

					.user {
						display: flex;
						align-items: center;
						gap: 8px;

						h4 {
							font-weight: 600;
							font-size: 16px;
							color: var(--neutral-900);
						}

						p {
							font-weight: 300;
							font-size: 14px;
							color: var(--neutral-600);
						}
					}

					.departure-arrival {
						display: flex;
						flex-direction: column;
						gap: 24px;

						&-content {
							display: flex;
							align-items: center;
							justify-content: space-between;

							.left {
								display: flex;
								align-items: center;
								gap: 12px;

								.content {
									.headline {
										font-weight: 400;
										font-size: 12px;
										color: var(--neutral-600);
									}

									.inner-content {
										display: flex;
										align-items: center;
										gap: 10px;
									}
								}
							}

							.right {
								display: flex;
								align-items: center;
								gap: 8px;

								.baggage-amount {
									display: flex;
									align-items: center;
									gap: 8px;
								}

								.ctas {
									display: flex;
									align-items: center;
									gap: 8px;

									& > button {
										margin: 0;
									}
								}
							}
						}

						.arrival {
						}
					}
				}
			}

			.seats {
				display: flex;
				flex-direction: column;
				/* gap: 24px; */

				& > div:last-child {
					border-bottom: 0 !important;
				}
			}

			.extras,
			.travel,
			.hotels {
				/* height: 200px; */

				&-header {
					padding: 24px;
					display: flex;
					flex-direction: column;
					gap: 8px;

					h4 {
						font-weight: 600;
						font-size: 18px;
						line-height: 22px;
						color: var(--neutral-900);
					}

					p {
						font-size: 14px;
						color: var(--neutral-600);
					}
				}

				.extras-content {
					padding: 24px;
					display: flex;
					gap: 32px;

					.right {
						display: flex;
						flex-direction: column;
						gap: 24px;
						flex: 1;

						h5 {
							font-size: 16px;
							font-weight: 500;
							color: var(--neutral-900);
						}

						.options {
							display: flex;
							flex-direction: column;
							gap: 6px;

							.option {
								display: flex;
								align-items: center;
								gap: 6px;

								p {
									font-weight: 400;
									font-size: 14px;
									color: var(--neutral-700);
								}
							}
						}
					}

					.flights {
						display: flex;
						flex-direction: column;
						gap: 12px;

						& > * {
							background: #ffffff;
							border: 1px solid var(--neutral-300);
							box-shadow: 0px 0.643663px 2px rgba(0, 0, 0, 0.05);
							border-radius: 12px;
							padding: 16px;
							padding-right: 12px;
							height: 48px;
							padding-right: 8px;

							display: flex;
							align-items: center;
							justify-content: space-between;

							.left-content {
								display: flex;
								align-items: center;
								gap: 8px;

								p {
									font-size: 14px;
									color: var(--neutral-900);
								}
							}

							.status {
								font-size: 12px;
								color: var(--neutral-600);
								background-color: var(--neutral-200);
								padding: 4px 10px;
								border-radius: 6px;
								border: 1px solid var(--neutral-300);
							}
						}
					}
				}
			}

			.empty {
				height: 400px;
			}

			.call-to-actions {
				margin-top: 16px;
				display: flex;
				align-items: center;
				justify-content: space-between;
				gap: 8px;

				&.margin-left {
					margin-left: auto;
				}
			}
		}
	}
}

.card-third {
	padding: 0;
	height: 100%;
	flex: 1;
	min-width: 400px;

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

	.cards {
	}

	.summary-cta {
		/* margin: 24px; */
		width: 100%;
		padding: 24px;
		/* border: 1px solid red; */

		& > * {
			width: 100%;
		}
	}
}

.modal-wrapper {
	max-width: 1200px;
	max-height: 900px;

	min-height: 400px;
	min-width: 1200px;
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

.fade-enter-active,
.fade-leave-active {
	transition: all 0.6s;
}
.fade-enter-from,
.fade-leave-to {
	opacity: 0;
	filter: blur(10px);
	/* backdrop-filter: blur(18px); */
}
</style>
