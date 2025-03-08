<template>
	<div class="location-search" @click="handleClick(data)" :class="{ 'selected-item': isSelected }">
		<div class="location-search-icon">
			<Icon name="icons:plane-2" size="16" mode="svg" />
		</div>

		<!-- ✅ Highlight Name While Typing -->
		<p class="location-search-title">
			<span v-html="highlightedName"></span>
			<span>({{ data.code }})</span>
		</p>
	</div>

	<div v-if="data.branches?.length">
		<div
			v-for="(item, index) in data.branches"
			:key="index"
			class="location-search-inner"
			@click="handleClick(item)"
			:class="{ 'selected-item': isSelectedBranch(item) }"
		>
			<div class="location-search-icon">
				<Icon name="icons:plane-2" size="16" mode="svg" />
			</div>
			<!-- ✅ Highlight Branch Name -->
			<p class="location-search-title">
				<span v-html="highlightedBranchName(item)"></span>
				<span>({{ item.code }})</span>
			</p>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
import type { AirportBranch, AirportsSearch } from '~/types/search';

const emit = defineEmits(['updateValue']);

const props = defineProps<{
	data: AirportsSearch;
	searchTerm: string;
	modelValue: AirportsSearch | AirportBranch | null;
}>();

const handleClick = (airport: AirportsSearch | AirportBranch = props.data) => {
	emit('updateValue', airport);
};

// ✅ Escape regex special characters to avoid errors
const escapeRegExp = (string: string) => {
	return string.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
};

// ✅ Function to highlight matching letters safely
const getHighlightedText = (text: string) => {
	if (!props.searchTerm || typeof props.searchTerm !== 'string') return text; // ✅ Ensure valid string

	const safeSearchTerm = escapeRegExp(props.searchTerm);
	const regex = new RegExp(`(${safeSearchTerm})`, 'gi');

	// ✅ Wrap matched letters in a highlight span
	return text.replace(regex, `<span class="highlight">$1</span>`);
};

// ✅ Compute Highlighted Name
const highlightedName = computed(() => (props.data ? getHighlightedText(props.data.name) : ''));

// ✅ Compute Highlighted Branch Name
const highlightedBranchName = (branch: AirportBranch) => (branch ? getHighlightedText(branch.name) : '');

// ✅ Check if this item is selected
const isSelected = computed(() => {
	if (!props.modelValue || !props.modelValue.name) return false;
	return props.modelValue.name.toLowerCase() === props.data.name.toLowerCase();
});

// ✅ Check if branch is selected
const isSelectedBranch = (branch: AirportBranch) => {
	if (!props.modelValue || !props.modelValue.name) return false;
	return props.modelValue.name.toLowerCase() === branch.name.toLowerCase();
};
</script>

<style lang="scss" scoped>
.location-search,
.location-search-inner {
	background-color: rgba(255, 255, 255, 0.37);
	border-radius: 8px;
	height: 48px;
	padding: 8px;
	color: var(--neutral-900);
	cursor: pointer;

	display: flex;
	align-items: center;
	gap: 6px;

	&:hover {
		background-color: rgba(7, 12, 17, 0.05);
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
	margin-left: 20px;
	background-color: rgba(255, 255, 255, 0.26);

	&:hover {
		background-color: rgba(7, 12, 17, 0.05);
	}
}

.location-search-icon {
	background-color: rgba(0, 0, 0, 0.05);

	&:deep(svg path) {
		/* border: 1px solid red; */
		stroke: var(--neutral-900);
	}
}

/* ✅ Style the Highlighted Text */
:deep(.highlight) {
	background-color: yellow;
	color: black;
	font-weight: 500;
}
</style>
