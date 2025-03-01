<template>
	<div ref="toTarget" :class="['input-search', dropdownVisible && 'input-search-active']">
		<label class="label">{{ label }}</label>
		<div class="content" @click="openDropdown">
			<Icon v-show="props.icon" :name="`icons:${props.icon}`" size="20" mode="svg" class="icon" />
			<input :class="['input', { 'icon-novisible': !props.icon }]" type="text" v-model="localValue" :placeholder="props.placeholder" />

			<Icon v-show="closeIcon" name="icons:close" size="20" mode="svg" class="icon-close" @click="clearValue" />
		</div>
		<!-- <div v-show="dropdownVisible" class="from-search"></div> -->
		<Dropdown :isVisible="dropdownVisible">
			<LocationSearchItem title="Casablanca" @updateValue="handleSelected" />
			<LocationSearchItem :innerLength="3" title="London (LHR - Heathrow)" @updateValue="handleSelected" />
			<LocationSearchItem :innerLength="2" title="Bayern Munich" @updateValue="handleSelected" />
		</Dropdown>
	</div>
</template>

<script lang="ts" setup>
import { onClickOutside } from '@vueuse/core';
import { ref, useTemplateRef, watch, watchEffect } from 'vue';
import LocationSearchItem from './locationSearchItem.vue';

const props = defineProps<{
	label?: string;
	value?: string;
	icon?: string;
	placeholder?: string;
}>();

const toTarget = useTemplateRef<HTMLElement>('toTarget');
const dropdownVisible = ref(false);

const localValue = ref(props.value || '');
const closeIcon = ref(false);

watch(
	() => props.value,
	(newValue) => {
		localValue.value = newValue as string;
	}
);

watch(localValue, (newValue) => {
	if (newValue && newValue.length > 0) {
		closeIcon.value = true;
	} else {
		closeIcon.value = false;
	}
});

watchEffect(() => {
	if (!dropdownVisible.value) {
		closeIcon.value = false;

		console.log(closeIcon.value, '😍');
	}
});

// const fromValue = ref('London');

const openDropdown = () => {
	dropdownVisible.value = true;

	if (localValue && localValue.value.length > 0) {
		closeIcon.value = true;
	} else {
		closeIcon.value = false;
	}
};

const closeDropdown = () => {
	dropdownVisible.value = false;
	closeIcon.value = false;
};

const toggleFromSearch = () => {
	dropdownVisible.value = !dropdownVisible.value;
};

onClickOutside(toTarget, (event) => {
	closeDropdown();
});

const clearValue = () => {
	localValue.value = '';
};

const handleSelected = (newMessage: any) => {
	localValue.value = newMessage; // Update the parent's state
	dropdownVisible.value = false;

	console.log(closeIcon.value, '😍');
};
</script>

<style scoped lang="scss">
.input-search {
	/* width: 100%; */
	position: relative;
	display: flex;
	flex-direction: column;
	gap: 8px;

	@media (max-width: 600) {
		flex: 1;
	}

	.label {
		font-size: 14px;
		line-height: 18px;
		letter-spacing: -0.02em;
		color: var(--neutral-600);
	}

	.content {
		position: relative;
		/* border: 2px solid blue; */

		.input {
			width: 100%;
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

			padding-right: 40px;
		}

		.input.icon-novisible {
			/* background-color: red; */
			padding: 12px;
		}

		.input-from {
			display: flex;

			align-items: center;
			height: 36px;
			gap: 6px;
		}

		.input:hover {
			background-color: var(--neutral-100);
			border: 1px solid var(--neutral-400);
		}

		.input:focus {
			background-color: var(--neutral-100);
			border: 1px solid transparent;
		}

		.icon,
		.icon-close {
			position: absolute;
			top: 50%;
			transform: translateY(-50%);
			left: 12px;
			z-index: 11;
		}

		.icon-close {
			left: calc(100% - 30px);
			cursor: pointer;
		}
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
