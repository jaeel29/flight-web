<template>
	<div class="location-wrapper">
		<div class="location">
			<LocationSearchItem
				v-for="airport in data"
				:key="airport.code"
				:data="airport"
				@updateValue="handleSelected"
				:searchTerm="searchTerm"
				:modelValue="modelValue"
			/>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { computed, watchEffect } from 'vue';
import type { AirportBranch, AirportsSearch, PassengersType } from '~/types/search';

const props = defineProps<{
	data: AirportsSearch[];
	modelValue: string;
	// searchTerm: string;
	// modelValue?: string | AirportsSearch | AirportBranch | PassengersType | null;
}>();

const emit = defineEmits(['updateValue']);

// ✅ Clear error when selecting from dropdown
const handleSelected = (selectedAirport: AirportsSearch | AirportBranch) => {
	emit('updateValue', selectedAirport); // Update selected value
};

// ✅ Local `searchTerm` based on `modelValue`
const searchTerm = computed(() => props.modelValue?.toLowerCase() || '');
</script>

<style lang="scss" scoped>
.location-wrapper {
	min-width: 440px;
	max-height: 440px;
	overflow: hidden;
	display: flex;
	flex-direction: column;
	padding: 12px;

	.location {
		height: 100%;
		flex: 1;
		overflow-y: auto;
		scrollbar-color: lightgray transparent;
		scrollbar-width: thin;

		display: flex;
		flex-direction: column;
		gap: 4px;
	}
}
</style>
