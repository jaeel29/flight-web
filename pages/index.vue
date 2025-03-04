<template>
	<div class="wrapper">
		<div class="search-wrapper">
			<div class="search">
				<div class="search-content">
					<h1>Book Your Flight with Ease</h1>
					<p>Exclusive deals on top airlines.</p>
				</div>

				<div class="search-form">
					<form class="search-form-content" @submit.prevent="handleSubmit">
						<div class="from-to">
							<InputSearch label="From" v-model="formData.depart" icon="location" placeholder="Leaving from" />

							<div class="from-to-icon">
								<Icon name="icons:from-to" size="30" mode="svg" />
							</div>

							<InputSearch label="To" v-model="formData.arrival" icon="location" placeholder="Leaving to" />
						</div>

						<InputSearch label="Dates" icon="calendar-2" v-model="formData.dates" type="datePicker" />

						<InputSearch label="Passengers" icon="location" />

						<button class="search-cta">
							<Icon name="icons:search" size="22" mode="svg" />
						</button>
					</form>
				</div>
			</div>
		</div>

		<div class="image-wrapper">
			<NuxtImg src="/images/hero-image.png" alt="Hero image" class="image" />
		</div>
	</div>
</template>

<script lang="ts" setup>
import { onClickOutside } from '@vueuse/core';
import { useState } from 'nuxt/app';
import { onMounted, ref, useTemplateRef, watch } from 'vue';
import { useRouter } from 'vue-router';
import InputSearch from '~/components/inputSearch.vue';

const route = useRouter();

const toTarget = useTemplateRef<HTMLElement>('toTarget');
const fromSearchState = ref(false);

const formData = useState('flightSearch', () => ({
	depart: '',
	arrival: '',
	dates: '',
	passengers: {
		adults: 1,
		infantsOnLap: 0,
		students: 0,
		children: [{ age: 0 }],
	},
}));

// ✅ Load from localStorage when component mounts
onMounted(() => {
	const savedData = localStorage.getItem('flightSearch');
	if (savedData) {
		const parsedData = JSON.parse(savedData);
		formData.value = parsedData; // Restore state
	}
});

// ✅ Watch for changes and update localStorage
watch(
	formData,
	(newData) => {
		localStorage.setItem('flightSearch', JSON.stringify(newData));
	},
	{ deep: true }
);

// const toggleFromSearch = () => {
// 	fromSearchState.value = !fromSearchState.value;
// };

onClickOutside(toTarget, (event) => {
	fromSearchState.value = false;
});

const handleSubmit = () => {
	const { depart, arrival, dates, passengers } = formData.value;

	// Extract travel dates
	const [departureDate, returnDate] = dates.split(' → ');

	// Format passenger details
	const passengersQuery = {
		adults: passengers.adults,
		students: passengers.students,
		children: passengers.children.length > 0 ? passengers.children.map((child) => child.age).join('-') : undefined,
	};

	// Generate query parameters
	const queryParams = {
		from: depart,
		to: arrival,
		departure: departureDate,
		return: returnDate,
		...passengersQuery,
		ucs: '1gs63jp',
		sort: 'bestflight_a',
	};

	console.log('Redirecting with query:', queryParams);

	// Navigate to `/flights` with query parameters
	route.push({ path: '/flights', query: queryParams });
};
</script>

<style scoped lang="scss">
.wrapper {
	height: 100%;
	/* background-color: red; */
	padding: 24px;
	transition: all 0.3s ease-out;

	@media (max-width: 600px) {
	}
}

.search-wrapper {
	display: flex;
	align-items: center;
	justify-content: center;
	padding-top: 180px;
	position: relative;
	z-index: 10;

	@media (max-width: 600px) {
		padding-top: 28px;
	}
}

.search {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 40px;
	/* width: 100%; */

	&-content {
		display: flex;
		flex-direction: column;
		gap: 12px;

		h1 {
			color: var(--headline-color);
			font-family: var(--font-libre);
			font-size: 38px;
			font-style: italic;
			line-height: normal;
			text-align: center;
		}

		p {
			color: var(--body-color);
			text-align: center;
			font-size: 20px;
			line-height: normal;
		}
	}

	&-form {
		width: 100%;
		padding: 24px;
		border-radius: 16px;
		border: 1px solid #f0f0f0;
		background-color: var(--base-white);
		box-shadow: 0px 1px 2px rgba(0, 0, 0, 0.05);

		&-content {
			display: flex;
			align-items: flex-end;
			gap: 12px;
			flex-wrap: wrap;

			.from-to,
			.passengers-seats {
				display: flex;
				align-items: flex-end;
				gap: 8px;
			}

			.passengers-seats {
				gap: 12px;
			}

			.search-cta {
				width: 48px;
				height: 48px;
				border-radius: 10px;
				background-color: var(--neutral-900);
				display: flex;
				align-items: center;
				justify-content: center;
				cursor: pointer;
				transition: all 0.4s ease-out;
				border: 0;

				:deep(svg) {
					transition: all 0.4s ease-out;
				}

				&:hover {
					background-color: var(--neutral-800);

					:deep(svg) {
						transform: scale(1.12);
					}
				}
			}
		}
	}

	@media (max-width: 600px) {
		/* border: 1px solid red; */
		gap: 40px;
		width: 100%;

		&-content {
			h1 {
				font-size: 28px;
			}

			p {
				font-size: 16px;
			}
		}

		&-form {
			/* background-color: lightcyan; */

			&-content {
				/* border: 2px solid orange; */
				flex-direction: column;
				align-items: stretch;

				.from-to {
					flex-direction: column;
					align-items: stretch;
				}

				.passengers-seats {
					align-items: stretch;
				}

				.search-cta {
					width: 100%;
					margin-top: 12px;
				}

				.from-to-icon {
					display: none;
				}
			}
		}
	}
}

.image-wrapper {
	width: 100%;
	margin: 0 auto;
	overflow: hidden;
	position: absolute;
	bottom: 0;
	left: 50%;
	transform: translateX(-50%);

	.image {
		width: 100%;
	}
}
</style>
