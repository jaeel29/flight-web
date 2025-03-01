<template>
	<div class="flights-wrapper">
		<div class="flights">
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
				<div class="list-filter">
					<div class="filter-header">
						<p class="title">Filters</p>
						<p class="reset">Reset</p>
					</div>

					<div class="filter-content">
						<div class="airline">
							<p>Airline here</p>
						</div>
					</div>
				</div>

				<!-- <div class="test"></div> -->

				<div class="list-flights">
					<template v-for="(item, index) in 10" :key="index">
						<FlightCard />
					</template>
				</div>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
import FlightCard from '~/components/flightCard.vue';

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

.flights {
	max-width: 1200px;
	margin: 0 auto;
}

.header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 20px;
}

.list-wrapper {
	display: flex;
	gap: 16px;
	height: 100%;
	padding-bottom: 20px;

	/* border: 1px solid red; */
}

.list-filter {
	max-width: 420px;
	width: 100%;
	height: 100%;

	display: flex;
	flex-direction: column;
	/* height: 2000px; */

	border: 1px solid var(--neutral-300);
	background-color: var(--base-white);
	border-radius: 16px;

	@media (max-width: 900px) {
		display: none;
	}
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
