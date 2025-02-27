<template>
	<div ref="toTarget" :class="['input-search', fromSearchState && 'input-search-active']">
		<label class="label">{{ label }}</label>
		<div class="content" @click="openFromSearch">
			<input :class="['input', { 'icon-novisible': !props.icon }]" type="text" v-model="props.value" placeholder="Enter your destination" />
			<Icon v-show="props.icon" :name="`icons:${props.icon}`" size="20" mode="svg" class="icon-from" />
		</div>
		<!-- <div v-show="fromSearchState" class="from-search"></div> -->
		<Dropdown :isVisible="fromSearchState">
			<LocationSearchItem />
		</Dropdown>
	</div>
</template>

<script lang="ts" setup>
import { onClickOutside } from '@vueuse/core';
import { ref, useTemplateRef } from 'vue';
import LocationSearchItem from './locationSearchItem.vue';

// const props = withDefaults(
// 	defineProps<{
// 		label?: string;
// 	}>(),
// 	{
// 		label: 'From',
// 	}
// );

const props = defineProps<{
	label?: string;
	value?: string;
	icon?: string;
}>();

const toTarget = useTemplateRef<HTMLElement>('toTarget');
const fromSearchState = ref(false);

// const fromValue = ref('London');

const openFromSearch = () => {
	fromSearchState.value = true;
};

const closeFromSearch = () => {
	fromSearchState.value = false;
};

const toggleFromSearch = () => {
	fromSearchState.value = !fromSearchState.value;
};

onClickOutside(toTarget, (event) => {
	fromSearchState.value = false;
});
</script>

<style scoped>
.input-search {
	position: relative;
	display: flex;
	flex-direction: column;
	gap: 8px;
	/* z-index: 0; */

	.label {
		font-size: 14px;
		line-height: 18px;
		letter-spacing: -0.02em;
		color: var(--neutral-600);
	}

	.content {
		position: relative;
		/* border: 2px solid blue; */
	}

	.content .input {
		position: relative;
		height: 48px;
		font-size: 14px;
		padding: 12px 12px 12px 40px;
		background-color: var(--base-white);
		/* background-color: yellow; */
		border: 1px solid var(--neutral-300);
		box-shadow: 0px 1px 2px rgba(0, 0, 0, 0.05);
		border-radius: 10px;
		outline: 0;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		z-index: 10;
	}

	.content .input.icon-novisible {
		/* background-color: red; */
		padding: 12px;
	}

	.input-from {
		display: flex;

		align-items: center;
		height: 36px;
		gap: 6px;
	}

	.content .input:hover {
		background-color: var(--neutral-100);
		border: 1px solid var(--neutral-400);
	}

	.content .input:focus {
		background-color: var(--neutral-100);
		border: 1px solid transparent;
	}

	.content .icon-from {
		position: absolute;
		top: 50%;
		transform: translateY(-50%);
		left: 12px;
		z-index: 11;
	}
}

.input-search.input-search-active .content::before {
	content: '';
	height: 62px;
	/* padding: 8px; */

	position: absolute;
	/* top: 0; */
	/* width: 100%; */
	right: -6px;
	bottom: -8px;
	left: -6px;
	z-index: 0;

	background: rgba(7, 12, 17, 0.7);
	backdrop-filter: blur(18px);
	border-radius: 12px 12px 0px 0px;
}

/* .from-search {
	position: absolute;
	width: 527px;
	height: 379px;
	top: 70px;
	left: -6px;
	z-index: 0;

	background: rgba(7, 12, 17, 0.7);
	backdrop-filter: blur(18px);
	border-radius: 0px 16px 16px 16px;
} */
</style>
