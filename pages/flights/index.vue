<template>
	<div class="flights-wrapper">
		<div class="flights-header">
			<div class="search-form">
				<form :class="['search-form-content', { 'has-error': errors.depart || errors.arrival }]" @submit.prevent="handleSubmit">
					<InputSearch
						label="From"
						v-model="formData.depart"
						icon="location"
						placeholder="Leaving from"
						type="airport"
						:error="errors.depart"
						@update:error="errors.depart = $event"
					/>

					<!-- <div class="from-to-icon">
							<Icon name="icons:from-to" size="30" mode="svg" />
						</div> -->

					<InputSearch
						label="To"
						v-model="formData.arrival"
						icon="location"
						placeholder="Leaving to"
						type="airport"
						:error="errors.arrival"
						@update:error="errors.arrival = $event"
					/>

					<InputSearch label="Dates" icon="calendar-2" v-model="formData.dates" type="datePicker" class="dates" />

					<InputSearch label="Passengers" v-model="formData.passengers" icon="users" type="passengers" />

					<button :class="['search-cta', { 'has-error ': errors.depart || errors.arrival }]">
						<Icon name="icons:search" size="22" mode="svg" />
						<span>Search</span>
					</button>
				</form>
			</div>
		</div>

		<div class="flights-content">
			<div class="header">
				<p class="header__search-number">618 of 1895 flights</p>
				<div class="header__right-actions">
					<div class="sort">
						<Icon name="icons:sort" size="18" mode="svg" />
						<p>Sort by</p>
					</div>

					<Icon name="icons:down-arrow" size="18" mode="svg" />
				</div>
			</div>

			<div class="list-wrapper">
				<Filter />

				<div class="list-flights">
					<template v-for="(flight, index) in roundtripFlights" :key="index">
						<FlightCard :flight="flight" />
					</template>
				</div>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { useState } from 'nuxt/app';
import { ref } from 'vue';
import Filter from '~/components/filter.vue';
import FlightCard from '~/components/flightCard.vue';
import { roundtripFlights } from '~/data/flights';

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

const errors = ref({
	depart: '',
	arrival: '',
});

definePageMeta({
	layout: 'search',
});
</script>

<style scoped lang="scss">
.flights-wrapper {
	width: 100%;
	flex: 1;
	padding: 24px;
	padding-top: 32px;
}

.flights-header {
	max-width: 1200px;
	margin: 0 auto;

	.search-form {
		width: 100%;
		padding: 16px;
		border-radius: 16px;
		border: 1px solid #f0f0f0;
		background-color: var(--base-white);
		box-shadow: 0px 1px 2px rgba(0, 0, 0, 0.05);
		margin-bottom: 24px;

		.search-form-content {
			display: flex;
			align-items: flex-end;
			gap: 16px;
			flex-wrap: wrap;

			& > * {
				flex: 1;

				:deep(.content) {
					width: 100%;
				}
			}

			&.has-error {
				align-items: flex-start;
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

				display: flex;
				align-items: center;
				gap: 6px;

				color: var(--base-white);
				font-size: 16px;
				font-weight: 400;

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
}

.flights-content {
	max-width: 1200px;
	margin: 0 auto;
}

.header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 16px;
}

.list-wrapper {
	display: flex;
	gap: 16px;
	height: 100%;
	padding-bottom: 20px;

	/* border: 1px solid red; */
}

.filter-header {
	width: 100%;
	padding: 24px;
	display: flex;
	align-items: center;
	justify-content: space-between;
	border-bottom: 1.5px solid var(--neutral-200);
}

.title {
	font-weight: 600;
	font-size: 18px;
	line-height: 22px;
	color: var(--neutral-900);
}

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

.filter-content {
	padding: 24px;
}

.list-flights {
	display: flex;
	flex-direction: column;
	gap: 12px;
	/* padding: 24px; */
	flex: 1;
	/* height: 3000px; */
}

.header__search-number {
	font-weight: 400;
	font-size: 14px;
	line-height: 18px;

	color: var(--neutral-600);
}

.header__right-actions {
	display: flex;
	align-items: center;
	gap: 12px;
	padding: 6px 10px;
	border-radius: 8px;
	cursor: pointer;
}

.header__right-actions:hover {
	background-color: var(--neutral-200);
}

.sort {
	display: flex;
	align-items: center;
	gap: 6px;
}

.sort p {
	font-weight: 500;
	font-size: 14px;
	color: var(--neutral-900);
}

.test {
	height: 1500px;
	background-color: yellow;
	width: 100%;
}
</style>
