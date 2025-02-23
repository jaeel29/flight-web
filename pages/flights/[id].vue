<template>
	<div class="flight-detail-wrapper">
		<div class="flight-detail">
			<h1>Flight detail {{ flightId }}</h1>

			<div class="test">
				<!-- <h1>test</h1> -->
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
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

<style scoped>
.flight-detail-wrapper {
	flex: 1;
	width: 100%;
	background-color: var(--neutral-100);
}

.flight-detail {
	max-width: 1200px;
	margin: 0 auto;
	padding-top: 32px;
	background-color: var(--base-white);
}

.test {
	/* background-color: yellow; */
	background-color: var(--neutral-200);
	height: 2000px;
}
</style>
