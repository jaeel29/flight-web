<template>
	<div class="location-wrapper">
		<LocationSearchItem title="Casablanca" @updateValue="handleSelected" />
		<LocationSearchItem :innerLength="3" title="London (LHR - Heathrow)" @updateValue="handleSelected" />
		<LocationSearchItem :innerLength="2" title="Bayern Munich" @updateValue="handleSelected" />
	</div>
</template>

<script lang="ts" setup>
const emit = defineEmits(['updateValue']);

// ✅ Clear error when selecting from dropdown
const handleSelected = (newMessage: string) => {
	emit('updateValue', newMessage); // Update selected value

	console.log(newMessage);
};
</script>

<style lang="scss" scoped>
.location-wrapper {
	padding: 12px;
	min-width: 440px;
}
</style>
