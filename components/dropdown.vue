<template>
	<div v-show="isVisible" class="dropdown">
		<div class="dropdown-content">
			<slot />
		</div>
	</div>
</template>

<script lang="ts" setup>
const props = defineProps<{ isVisible: boolean; content?: string }>();

// console.log(props.isVisible, '😍');
</script>

<style scoped lang="scss">
.dropdown {
	position: absolute;
	width: 520px;
	height: 460px;
	overflow: hidden;
	top: 80px;
	left: -6px;
	z-index: 100;
	padding: 12px;
	padding-right: 10px;

	background: rgba(7, 12, 17, 0.7);
	backdrop-filter: blur(18px);
	border-radius: 0px 16px 16px 16px;

	&-content {
		height: 100%;
		overflow-y: scroll;
		display: flex;
		flex-direction: column;
		gap: 4px;

		padding-right: 8px;
		/* padding-bottom: 16px; */
		/* box-sizing: content-box; */

		/* Internet Explorer 10+ */
		/* -ms-overflow-style: none; */

		/* Firefox */
		/* scrollbar-width: none; */

		scrollbar-color: rgba(255, 255, 255, 0.4) transparent;
		scrollbar-width: thin;

		&::-webkit-scrollbar {
			/* Safari and Chrome */
			/* display: none; */
		}
	}
}
</style>
