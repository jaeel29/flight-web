<template>
	<div class="location-search" @click="handleCLick">
		<div class="location-search-icon">
			<Icon name="icons:plane-2" size="16" mode="svg" />
		</div>
		<p class="location-search-title">{{ title }}</p>
	</div>

	<div v-show="innerLength" v-for="(item, index) in props.innerLength" :key="index" class="location-search-inner" @click="handleCLick">
		<div class="location-search-icon">
			<Icon name="icons:plane-2" size="16" mode="svg" />
		</div>
		<p class="location-search-title">{{ title }}</p>
	</div>
</template>

<script lang="ts" setup>
// const props = withDefaults(
// 	defineProps<{
// 		title?: string;
// 		innerLength: number;
// 	}>(),
// 	// {
// 	// 	innerLength: 5, // Default value for innerLength
// 	// }
// );

const emit = defineEmits(['updateValue']);

const props = defineProps<{
	title?: string;
	innerLength?: number;
}>();

const handleCLick = () => {
	emit('updateValue', props.title);
};
</script>

<style lang="scss" scoped>
.location-search,
.location-search-inner {
	background-color: rgba(7, 12, 17, 0.37);
	border-radius: 8px;
	height: 48px;
	padding: 8px;
	color: var(--base-white);
	cursor: pointer;

	display: flex;
	align-items: center;
	gap: 6px;

	&:hover {
		background-color: rgba(7, 12, 17, 0.6);
	}

	&-icon {
		width: 32px;
		height: 32px;
		border-radius: 50%;
		background-color: rgba(255, 255, 255, 0.04);

		display: flex;
		align-items: center;
		justify-content: center;
	}

	&-title {
		font-size: 14px;
	}
}

.location-search-inner {
	margin-left: 32px;
	background-color: rgba(7, 12, 17, 0.26);

	&:hover {
		background-color: rgba(7, 12, 17, 0.5);
	}
}
</style>
