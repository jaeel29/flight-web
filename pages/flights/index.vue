<template>
	<div class="wrapper">
		<div class="home-content">
			<div class="search-wrapper">
				<div class="search">
					<div class="search-content">
						<h1>Book Your Flight with Ease</h1>
						<p>Exclusive deals on top airlines.</p>
					</div>

					<div class="search-form">
						<form :class="['search-form-content', { 'has-error': errors.depart || errors.arrival }]" @submit.prevent="handleSubmit">
							<div class="from-to">
								<InputSearch
									label="From"
									v-model="formData.depart"
									icon="location"
									placeholder="Leaving from"
									type="airport"
									:error="errors.depart"
									@update:error="errors.depart = $event"
								/>

								<div class="from-to-icon">
									<Icon name="icons:from-to" size="30" mode="svg" />
								</div>

								<InputSearch
									label="To"
									v-model="formData.arrival"
									icon="location"
									placeholder="Leaving to"
									type="airport"
									:error="errors.arrival"
									@update:error="errors.arrival = $event"
								/>
							</div>

							<InputSearch label="Dates" icon="calendar-2" v-model="formData.dates" type="datePicker" />

							<InputSearch label="Passengers" v-model="formData.passengers" icon="users" type="passengers" />

							<button :class="['search-cta', { 'has-error ': errors.depart || errors.arrival }]">
								<Icon name="icons:search" size="22" mode="svg" />
							</button>
						</form>
					</div>
				</div>
			</div>

			<!-- <div class="image-wrapper">
			<NuxtImg src="/images/hero-image.png" alt="Hero image" class="image" />
		</div> -->

			<div class="hotels-banner" :class="{ 'image-loaded': imageLoaded }">
				<div class="hotels-content">
					<h3>The Annual Vacation Sale: Save 25%+</h3>
					<p>
						Members save 25% or more on select hotels until Mar 31. And now more choices to get there with Southwest Airlines on Expedia.
					</p>

					<Button label="Unlock deals" variant="primary" />
				</div>
			</div>

			<div class="hotels-wrapper">
				<div class="hotels-header">
					<h5>Recommended hotels</h5>

					<div class="arrows">
						<Icon name="icons:arrow-left" size="32" mode="svg" @click="scrollPrev" />
						<Icon name="icons:arrow-right" size="32" mode="svg" @click="scrollNext" />
					</div>
				</div>

				<div class="slider-container">
					<div ref="sliderRef" class="slider-track">
						<HotelCardTwo v-for="(hotel, index) in hotels" :key="index" :hotel="hotel" />
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { onClickOutside } from '@vueuse/core';
import { computed, onMounted, ref, useTemplateRef, watch } from 'vue';
import { useRouter } from 'vue-router';
import Button from '~/components/button.vue';
import HotelCardTwo from '~/components/hotelCardTwo.vue';
import InputSearch from '~/components/inputSearch.vue';
import { hotels } from '~/data/hotelsData';

const route = useRouter();

const sliderRef = ref<HTMLDivElement | null>(null);
const imageLoaded = ref(false);

const scrollByCard = (direction: 'next' | 'prev') => {
	const container = sliderRef.value;
	if (!container) return;

	const card = container.querySelector('.hotel-card-wrapper') as HTMLElement;
	if (!card) return;

	const cardWidth = card.offsetWidth;
	const style = getComputedStyle(container);
	const gap = parseInt(style.columnGap || style.gap || '16', 10);
	const fullWidth = cardWidth + gap;

	const currentScroll = container.scrollLeft;
	const index = Math.round(currentScroll / fullWidth);
	const newIndex = direction === 'next' ? index + 1 : index - 1;

	container.scrollTo({
		left: newIndex * fullWidth,
		behavior: 'smooth',
	});
};

const scrollNext = () => scrollByCard('next');
const scrollPrev = () => scrollByCard('prev');

const toTarget = useTemplateRef<HTMLElement>('toTarget');
const fromSearchState = ref(false);

// const formData = useState('flightSearch', () => ({
// 	depart: '',
// 	arrival: '',
// 	dates: '',
// 	passengers: {
// 		adults: 1,
// 		infantsOnLap: 0,
// 		students: 0,
// 		children: [{ age: 0 }],
// 	},
// }));

const formData = ref({
	depart: '',
	arrival: '',
	dates: '',
	passengers: {
		adults: 1,
		infantsOnLap: 0,
		students: 0,
		children: [{ age: 0 }],
	},
});

const adults = computed(() => formData.value.passengers.adults);
const infantsOnLap = computed(() => formData.value.passengers.infantsOnLap);
const students = computed(() => formData.value.passengers.students);

const passengersCount = computed(() => (adults.value || 0) + (infantsOnLap.value || 0) + (students.value || 0));

const passenger = computed({
	get: () => `${passengersCount.value} travelers`,
	set: (value) => {
		if (typeof value === 'object') {
			formData.value.passengers = value;
		}
	},
});

const errors = ref({
	depart: '',
	arrival: '',
});

// ✅ Load from localStorage when component mounts
onMounted(() => {
	const savedData = localStorage.getItem('flightSearch');
	if (savedData) {
		const parsedData = JSON.parse(savedData);
		formData.value = parsedData; // Restore state
	}

	// Preload the hotels banner image
	const img = new Image();
	img.onload = () => {
		imageLoaded.value = true;
	};
	img.onerror = () => {
		// If image fails to load, still show the placeholder
		imageLoaded.value = false;
	};
	img.src = '/images/hotels.png';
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
	errors.value.depart = formData.value.depart.trim() ? '' : 'Departure location is required';
	errors.value.arrival = formData.value.arrival.trim() ? '' : 'Arrival location is required';

	// Prevent form submission if errors exist
	if (errors.value.depart || errors.value.arrival) {
		return;
	}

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

const studentss = { name: 'Jaber', age: 26, job: 'Designer' };

const keys = Object.keys(studentss);
console.log(keys); // ['name', 'age', 'job']

for (const key of Object.keys(studentss)) {
	console.log(key, '||', studentss[key as keyof typeof studentss]);
}
</script>

<style scoped lang="scss">
.wrapper {
	height: 100%;
	padding: 24px;
	transition: all 0.3s ease-out;
	min-height: 100vh;
	transition: all 0.6s ease-out;
	padding-bottom: 40px;

	@media (max-width: 600px) {
	}
}

.home-content {
	max-width: 1200px;
	margin: 0 auto;
	display: flex;
	flex-direction: column;
	gap: 40px;
}

.search-wrapper {
	display: flex;
	align-items: center;
	justify-content: center;
	padding-top: 80px;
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
	flex: 1;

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
		background-color: var(--white);
		box-shadow: 0px 1px 2px rgba(0, 0, 0, 0.05);

		&-content {
			display: flex;
			align-items: flex-end;
			gap: 16px;
			flex-wrap: wrap;

			&.has-error {
				align-items: flex-start;
			}

			.from-to,
			.passengers-seats {
				display: flex;
				align-items: flex-end;
				gap: 6px;
			}

			.from-to-icon {
				width: 36px;
				height: 36px;
				display: flex;
				align-items: center;
				justify-content: center;
			}

			.passengers-seats {
				gap: 12px;
			}

			&.has-error .from-to {
				align-items: start;
			}

			&.has-error .from-to .from-to-icon {
				align-self: center;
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

				&.has-error {
					margin-top: 26px;
				}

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
	max-width: 1200px;
	margin: 0 auto;
	overflow: hidden;
	position: absolute;
	bottom: 0;
	left: 50%;
	transform: translateX(-50%);
	pointer-events: none;

	.image {
		width: 100%;
	}
}

.hotels-banner {
	background: var(--neutral-200);
	background-size: cover;
	border-radius: 32px;
	height: 600px;
	position: relative;
	transition: all 0.6s ease-out;
	overflow: hidden;

	&::before {
		content: '';
		position: absolute;
		top: 0;
		left: -100%;
		width: 100%;
		height: 100%;
		background: linear-gradient(
			90deg,
			transparent,
			rgba(255, 255, 255, 0.9),
			transparent
		);
		animation: shimmer 2s infinite;
		transition: opacity 0.6s ease-out;
	}

	&.image-loaded {
		background-image: url('/images/hotels.png');

		&::before {
			opacity: 0;
		}
	}

	.hotels-content {
		padding: 24px;
		max-width: 440px;
		/* background-color: var(--white); */
		background-color: #edf1e9;
		color: var(--neutral-900);
		border-radius: 16px;
		display: flex;
		flex-direction: column;
		gap: 8px;
		position: absolute;
		bottom: 20px;
		left: 20px;

		h3 {
			font-family: var(--font-libre);
			font-size: 20px;
			font-weight: 500;
		}

		p {
			font-size: 14px;
			font-weight: 400;
			color: var(--neutral-700);
			width: 94%;
		}

		button {
			align-self: flex-start;
			margin-top: 20px;
		}
	}
}

.hotels-wrapper {
	display: flex;
	flex-direction: column;
	gap: 16px;

	.hotels-header {
		display: flex;
		align-items: center;
		justify-content: space-between;

		h5 {
			font-size: 24px;
			font-weight: 500;
		}

		.arrows {
			display: flex;
			align-items: center;
			gap: 8px;

			& > * {
				cursor: pointer;
				transition: all 0.3s ease-out;

				&:hover {
					transform: scale(1.1);
				}
			}
		}
	}

	/* .hotels {
		display: flex;
		gap: 12px;
		overflow-x: auto;
		border-radius: 24px;
	} */

	.slider-container {
		position: relative;
		overflow: hidden;
	}

	.slider-track {
		display: flex;
		overflow-x: auto;
		scroll-behavior: smooth;
		gap: 16px;
		border-radius: 16px;
		/* border: 1px solid red; */
	}

	/* Optional: Hide scrollbars */
	.slider-track::-webkit-scrollbar {
		display: none;
	}
	.slider-track {
		-ms-overflow-style: none;
		scrollbar-width: none;
	}
}

@keyframes shimmer {
	0% {
		left: -100%;
	}
	100% {
		left: 100%;
	}
}
</style>
