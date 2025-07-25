<template>
	<div class="popular-destination-card" @click="handleClick">
		<!-- Background Photos sticking out of envelope -->
		<div class="envelope-photos">
			<div
				class="photo"
				v-for="(image, index) in backgroundImages.slice(0, 3)"
				:key="index"
				:class="`photo-${index + 1}`"
			>
				<img :src="image" :alt="`${country} destination ${index + 1}`" />
			</div>
		</div>

		<!-- Envelope Body -->
		<div class="envelope-body">
			<!-- Flag Sticker -->
			<div class="flag-sticker">
				<img :src="flagUrl" :alt="`${country} flag`" class="flag-image" />
			</div>
		</div>

		<!-- Text Content - Independent -->
		<div class="text-content">
			<h3 class="country-name">{{ country }}</h3>
			<p class="description">{{ description }}</p>
		</div>
	</div>
</template>

<script lang="ts" setup>
interface Props {
	country: string;
	description: string;
	flagUrl: string;
	backgroundImages: string[];
	destinationId?: string;
}

const props = withDefaults(defineProps<Props>(), {
	destinationId: '',
});

const emit = defineEmits<{
	click: [destination: { country: string; id: string }];
}>();

const handleClick = () => {
	emit('click', {
		country: props.country,
		id: props.destinationId,
	});
};
</script>

<style scoped lang="scss">
.popular-destination-card {
	position: relative;
	height: auto;
	cursor: pointer;
	transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);

	&:hover {
		transform: translateY(-4px);

		.envelope-photos .photo img {
			transform: translateY(-2px);
		}
	}
}

.envelope-photos {
	position: relative;
	height: 120px;
	margin-bottom: -100px;
	z-index: 1;

	@media (max-width: $br-mobile) {
		height: 100px;
	}

	.photo {
		position: absolute;
		width: 76px;
		height: 76px;
		border-radius: 8px;
		overflow: hidden;
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
		transition: all 0.3s ease;

		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		padding: 4px;

		background: var(--white);
		border: 0.5px solid var(--neutral-200);
		box-shadow: 0px 0.5px 1.08564px rgba(0, 0, 0, 0.05);
		border-radius: 14px;

		@media (max-width: $br-mobile) {
			width: 60px;
			height: 80px;
		}

		img {
			width: 100%;
			height: 100%;
			object-fit: cover;
			transition: transform 0.3s ease;
			border-radius: 10px;
		}

		&.photo-1 {
			/* top: 0; */
			left: 12%;
			transform: rotate(-16deg);
			z-index: 3;
		}

		&.photo-2 {
			/* top: 10px; */
			left: 50%;
			transform: translateX(-50%) translateY(-20%) rotate(8deg);
			z-index: 2;
		}

		&.photo-3 {
			/* top: 5px; */
			right: 12%;
			transform: rotate(-12deg);
			z-index: 3;
		}
	}
}

.envelope-body {
	position: relative;
	height: 140px;
	background: rgba(239, 239, 239, 0.6);
	backdrop-filter: blur(10px);
	display: flex;
	align-items: center;
	justify-content: center;
	z-index: 1;

	/* Use SVG mask for exact envelope shape */
	mask: url("data:image/svg+xml,%3Csvg width='155' height='117' viewBox='0 0 155 117' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M7.33863 105.555L1.09802 12.8945C0.64764 6.20728 5.95061 0.535156 12.653 0.535156H57.3131C61.2803 0.535156 65.0511 2.26117 67.6439 5.26379L78.3071 17.6127L142.485 16.8338C149.311 16.751 154.728 22.5611 154.167 29.3652L147.875 105.727C147.38 111.734 142.36 116.358 136.333 116.358H18.8936C12.7996 116.358 7.74814 111.635 7.33863 105.555Z' fill='white' stroke='%23E0E1E3' stroke-width='0.57927'/%3E%3C/svg%3E") no-repeat center;
	mask-size: contain;
	-webkit-mask: url("data:image/svg+xml,%3Csvg width='155' height='117' viewBox='0 0 155 117' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M7.33863 105.555L1.09802 12.8945C0.64764 6.20728 5.95061 0.535156 12.653 0.535156H57.3131C61.2803 0.535156 65.0511 2.26117 67.6439 5.26379L78.3071 17.6127L142.485 16.8338C149.311 16.751 154.728 22.5611 154.167 29.3652L147.875 105.727C147.38 111.734 142.36 116.358 136.333 116.358H18.8936C12.7996 116.358 7.74814 111.635 7.33863 105.555Z' fill='white' stroke='%23E0E1E3' stroke-width='0.57927'/%3E%3C/svg%3E") no-repeat center;
	-webkit-mask-size: contain;

	/* Add subtle border effect */
	box-shadow: 0 0 0 1px #E0E1E3, 0 8px 32px rgba(0, 0, 0, 0.6);




	@media (max-width: $br-tablet-sm) {
		height: 160px;
		padding: 25px 20px;
	}

	@media (max-width: $br-mobile) {
		height: 140px;
		padding: 20px 16px;
	}
}

.flag-sticker {
	.flag-image {
		width: 56px;
		height: 44px;
		object-fit: cover;
		border-radius: 8px;
		box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
		border: 3px solid var(--white);

		@media (max-width: $br-tablet-sm) {
			width: 56px;
			height: 36px;
		}

		@media (max-width: $br-mobile) {
			width: 48px;
			height: 32px;
			border-radius: 6px;
		}
	}
}

.text-content {
	text-align: center;
	margin-top: 24px;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;

	@media (max-width: $br-tablet-sm) {
		margin-top: 20px;
	}

	@media (max-width: $br-mobile) {
		margin-top: 16px;
	}

	.country-name {
		font-size: 18px;
		font-weight: 500;
		color: var(--headline-color);
		margin: 0 0 8px 0;
		font-family: 'Onest';

		@media (max-width: $br-tablet) {
			font-size: 28px;
		}

		@media (max-width: $br-tablet-sm) {
			font-size: 24px;
		}

		@media (max-width: $br-mobile) {
			font-size: 20px;
		}
	}

	.description {
		font-size: 14px;
		color: var(--body-color);
		margin: 0;
		line-height: 1.4;
		width: 80%;

		@media (max-width: $br-tablet) {
			font-size: 15px;
		}

		@media (max-width: $br-tablet-sm) {
			font-size: 14px;
		}

		@media (max-width: $br-mobile) {
			font-size: 13px;
		}
	}
}
</style>
