<template>
	<div class="date-picker">
		<VueDatePicker v-model="date" range multi-calendars />
	</div>
</template>

<script lang="ts" setup>
import { ref } from 'vue';
import VueDatePicker from '@vuepic/vue-datepicker';
import '@vuepic/vue-datepicker/dist/main.css';

const date = ref();

onMounted(() => {
	const startDate = new Date();
	const endDate = new Date(new Date().setDate(startDate.getDate() + 7));
	date.value = [startDate, endDate];
});

definePageMeta({
	layout: 'search',
});
</script>

<style lang="scss" scoped>
.date-picker {
	max-width: 1200px;
	margin: 0 auto;
	width: 500px;
	height: 200px;
}
</style>
