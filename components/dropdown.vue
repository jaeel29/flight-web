<template>
	<transition name="fade">
		<div v-show="props.isVisible" :class="['dropdown', positionClass]">
			<div class="dropdown-content">
				<slot />
			</div>
		</div>
	</transition>
</template>

<script lang="ts" setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watchEffect } from 'vue';

const props = defineProps<{ isVisible: boolean; position?: 'left' | 'center' }>();

// ✅ Compute the class based on position
const positionClass = computed(() => {
	return props.position === 'center' ? 'dropdown-centered' : '';
});
</script>

<style scoped lang="scss">
.fade-enter-active,
.fade-leave-active {
	transition: all 0.4s;
}
.fade-enter-from,
.fade-leave-to {
	opacity: 0;
	filter: blur(1rem);
}

.dropdown {
	display: flex;
	flex-direction: column;
	gap: 12px;

	position: absolute;
	overflow: hidden;
	top: 80px;
	left: -6px;
	z-index: 100;

	background: rgba(255, 255, 255, 1);
	border: 1px solid var(--neutral-200);
	backdrop-filter: blur(18px);
	border-radius: 0px 16px 16px 16px;

	box-shadow:
		0px 65px 45px 0px rgba(0, 0, 0, 0.02),
		0px 27.155px 18.8px 0px rgba(0, 0, 0, 0.02),
		0px 14.519px 10.051px 0px rgba(0, 0, 0, 0.03),
		0px 8.139px 5.635px 0px rgba(0, 0, 0, 0.04),
		0px 4.323px 2.993px 0px rgba(0, 0, 0, 0.04),
		0px 1.799px 1.245px 0px rgba(0, 0, 0, 0.06);

	transition:
		left 0.3s ease-out,
		transform 0.3s ease-out; /* ✅ Smooth animation */

	&-content {
		height: 100%;
		/* overflow-y: scroll; */
		display: flex;
		flex-direction: column;
		gap: 4px;
		padding: 0 !important;

		/* padding-right: 8px; */
		/* padding-bottom: 16px; */
		/* box-sizing: content-box; */

		/* Internet Explorer 10+ */
		/* -ms-overflow-style: none; */

		/* Firefox */
		/* scrollbar-width: none; */

		/* scrollbar-color: rgba(255, 255, 255, 0.4) transparent;
		scrollbar-width: thin; */

		&::-webkit-scrollbar {
			/* Safari and Chrome */
			/* display: none; */
		}
	}
}

.dropdown-centered {
	border-radius: 16px;
	left: 50% !important;
	transform: translateX(-50%) !important;
}
</style>
