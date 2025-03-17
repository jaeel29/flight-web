<template>
	<div class="select-seat-wrapper">
		<div class="select-seat">
			<div class="left">
				<div class="details">
					<p>Casablanca</p>
					<Icon name="icons:arrow-right" size="20" mode="svg" />
					<p>Berlin Hbf</p>
				</div>

				<div class="airline">
					<Icon name="airline:ram" size="26" mode="svg" />
					<p>
						<span>RAM</span>
						<span>•</span>
						<span>Business Class</span>
						<span>•</span>
						<span>2h 15m</span>
					</p>
				</div>

				<p class="no-seat">No seat selected</p>
			</div>

			<div class="right">
				<Button label="Select seat" size="small" @click="togglePlane" />
			</div>
		</div>

		<Transition name="plane-slide">
			<div v-if="showPlane" class="plane"></div>
		</Transition>
	</div>
</template>

<script lang="ts" setup>
import { ref } from 'vue';
import Button from './button.vue';

const showPlane = ref(false);

const togglePlane = () => {
	showPlane.value = !showPlane.value;
};
</script>

<style lang="scss" scoped>
.select-seat-wrapper {
	padding: 24px;
	border-bottom: 1px solid var(--neutral-200);
	display: flex;
	flex-direction: column;
	gap: 24px;

	.select-seat {
		display: flex;
		align-items: center;
		justify-content: space-between;

		.left {
			display: flex;
			flex-direction: column;
			gap: 16px;

			.details {
				display: flex;
				align-items: center;
				gap: 8px;
			}

			.airline {
				display: flex;
				align-items: center;
				gap: 12px;

				p {
					font-weight: 400;
					font-size: 14px;
					color: var(--neutral-700);

					display: flex;
					align-items: center;
					gap: 6px;
				}
			}

			.no-seat {
				font-weight: 400;
				font-size: 14px;
				color: var(--neutral-700);
			}
		}

		.right {
		}
	}

	.plane {
		background-color: var(--neutral-100);
		height: 400px;
		border-radius: 16px;
	}

	.plane-slide-enter-active,
	.plane-slide-leave-active {
		transition: all 0.5s ease-out;
		overflow: hidden;
	}

	.plane-slide-leave-to,
	.plane-slide-enter-from {
		height: 0;
	}
}
</style>
