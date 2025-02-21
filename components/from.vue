<template>
	<div ref="toTarget" :class="['from', fromSearchState && 'from-active']">
		<p class="label">From</p>
		<div class="from-content" @click="openFromSearch">
			<input class="input" type="text" v-model="fromValue" placeholder="Enter your destination" />
			<Icon name="icons:location" size="20" mode="svg" class="icon-from" />
		</div>
		<div v-show="fromSearchState" class="from-search"></div>
	</div>
</template>

<script lang="ts" setup>
import { onClickOutside } from '@vueuse/core';
import { ref, useTemplateRef } from 'vue';

const toTarget = useTemplateRef<HTMLElement>('toTarget');
const fromSearchState = ref(false);

const fromValue = ref('London');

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
.from {
	position: relative;
	display: flex;
	flex-direction: column;
	gap: 6px;
}

.from .label {
	font-size: 12px;
	line-height: 18px;
	letter-spacing: -0.02em;
	color: var(--neutral-600);
}

.from .from-content {
	position: relative;
	/* border: 2px solid blue; */
}

.from .from-content .input {
	position: relative;
	/* height: 38px; */
	font-size: 14px;
	padding: 8px 16px 8px 32px;
	background-color: var(--base-white);
	border: 1px solid var(--neutral-300);
	box-shadow: 0px 1px 2px rgba(0, 0, 0, 0.05);
	border-radius: 8px;
	outline: 0;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	z-index: 10;
}

.from .input-from {
	display: flex;

	align-items: center;
	height: 36px;
	gap: 6px;
}

.from .from-content .input:hover {
	background-color: var(--neutral-100);
	border: 1px solid var(--neutral-400);
}

.from .from-content .input:focus {
	background-color: var(--neutral-100);
	border: 1px solid transparent;
}

.from .from-content .icon-from {
	position: absolute;
	top: 50%;
	transform: translateY(-50%);
	left: 8px;
	z-index: 11;
}

.from.from-active .from-content::before {
	content: '';
	height: 52px;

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

.from-search {
	position: absolute;
	width: 527px;
	height: 379px;
	top: 70px;
	left: -6px;
	z-index: 0;

	background: rgba(7, 12, 17, 0.7);
	backdrop-filter: blur(18px);
	border-radius: 0px 16px 16px 16px;
}
</style>
