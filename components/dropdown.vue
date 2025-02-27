<template>
	<div v-show="isVisible" class="dropdown">
		<slot />
	</div>
</template>

<script lang="ts" setup>
const props = defineProps<{ isVisible: boolean; content?: string }>();

// console.log(props.isVisible, '😍');
</script>

<style scoped>
.dropdown {
	position: absolute;
	width: 600px;
	height: 380px;
	top: 80px;
	left: -6px;
	z-index: 100;
	padding: 8px;

	background: rgba(7, 12, 17, 0.7);
	backdrop-filter: blur(18px);
	border-radius: 0px 16px 16px 16px;
}
</style>
