<template>
	<header class="header">
		<div class="header-content">
			<nav>
				<NuxtLink to="/">
					<Icon name="main:logo" size="36" mode="svg" />
				</NuxtLink>

				<!-- <div class="search-form">
					<form :class="['search-form-content', { 'has-error': errors.depart || errors.arrival }]" @submit.prevent="handleSubmit">
						<InputSearch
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
							v-model="formData.arrival"
							icon="location"
							placeholder="Leaving to"
							type="airport"
							:error="errors.arrival"
							@update:error="errors.arrival = $event"
						/>

						<InputSearch icon="calendar-2" v-model="formData.dates" type="datePicker" class="dates" />

						<InputSearch v-model="formData.passengers" icon="users" type="passengers" />

						<button :class="['search-cta', { 'has-error ': errors.depart || errors.arrival }]">
							<Icon name="icons:search" size="22" mode="svg" />
						</button>
					</form>
				</div> -->

				<div class="ctas">
					<!-- <button class="theme" @click="toggleTheme">Switch theme to {{ theme === 'dark' ? 'light' : 'dark' }}</button> -->

					<div :class="['theme', { 'theme-dark': theme === 'dark' }]" @click="toggleTheme">
						<Icon v-if="theme === 'dark'" name="icons:light-mode" size="20" mode="svg" />
						<Icon v-else name="icons:dark-mode" size="20" mode="svg" />
					</div>

					<NuxtLink to="login" class="login">
						<p>Login</p>
					</NuxtLink>
				</div>
			</nav>
		</div>
	</header>
</template>

<script setup lang="ts">
import { useTheme } from '~/composables/useTheme';

const { theme, toggleTheme } = useTheme();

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
</script>

<style scoped>
.header {
	position: sticky;
	top: 0;
	z-index: 100;
	padding: 0 24px;

	color: var(--text);
	height: 80px;
	display: flex;
	align-items: center;
	justify-content: center;

	/* border: 1px solid red; */

	background: rgba(250, 253, 254, 0.01);
	backdrop-filter: blur(8px);
	/* background-color: red; */
}

.header-content {
	max-width: 1200px;
	width: 100%;
	margin: 0 auto;
}

nav {
	/* border: 1px solid red; */
	display: flex;
	justify-content: space-between;
	align-items: center;
	gap: 16px;
	width: 100%;
}

.search-form {
	max-width: 800px;
	width: 100%;
	/* padding: 24px; */
	/* border-radius: 16px; */
	/* border: 1px solid #f0f0f0; */
	/* background-color: var(--base-white); */
	/* box-shadow: 0px 1px 2px rgba(0, 0, 0, 0.05); */
	/* margin-bottom: 24px; */

	.search-form-content {
		width: 100%;
		display: flex;
		align-items: flex-end;
		gap: 12px;
		/* overflow: hidden; */
		/* flex-wrap: wrap; */

		&:deep(.input-search .content .input) {
			min-width: auto;
		}

		& > .input-search {
			flex: 1;
		}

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

		.dates {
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

.ctas {
	display: flex;
	align-items: center;
	gap: 6px;
}

.theme {
	display: flex;
	align-items: center;
	gap: 8px;
	padding: 8px 12px;
	border-radius: 40px;
	border: 1px solid rgba(7, 12, 17, 0.1);
	background-color: var(--base-white);
	cursor: pointer;
	font-size: 14px;
	letter-spacing: -0.14px;
	background-color: var(--neutral-100);
}

.theme-dark {
	background-color: var(--neutral-900);
}

.login {
	display: flex;
	padding: 8px 16px;
	justify-content: center;
	align-items: center;
	gap: 8px;
	font-size: 14px;
	border-radius: 24px;
	letter-spacing: -0.14px;
	border: 0;
	background: #070c11;
	color: var(--base-white);
	cursor: pointer;
	text-decoration: none;
}
</style>
