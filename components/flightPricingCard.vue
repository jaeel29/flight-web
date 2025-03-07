<template>
	<div class="pricing-wrapper">
		<div class="icon">
			<Icon name="icons:ticket-flight" size="20" mode="svg" />
		</div>

		<div class="content">
			<div class="price">
				<p class="main-price">$204</p>
				<p>€201 return for 1 traveller</p>
			</div>

			<div class="discount">
				<p class="title">Discount</p>
				<p>Cabin: Economy</p>
			</div>

			<div class="seat">
				<p class="title">Seat</p>

				<div>
					<Icon name="icons:money" size="24" mode="svg" />
					<p>Seat choice for a fee</p>
				</div>
			</div>

			<div class="bags">
				<p class="title">Bags</p>

				<div>
					<Icon name="icons:check" size="24" mode="svg" />
					<p>Personal items included</p>
				</div>
				<div>
					<Icon name="icons:check" size="24" mode="svg" />
					<p>Hand baggage included (10kg)</p>
				</div>
				<div>
					<Icon name="icons:money" size="24" mode="svg" />
					<p>1st checked bag <span>$60</span></p>
				</div>
			</div>

			<div class="flexibility">
				<p class="title">Flexibility</p>

				<div>
					<Icon name="icons:stop" size="24" mode="svg" />
					<p>Non-refundable</p>
				</div>
				<div>
					<Icon name="icons:money" size="24" mode="svg" />
					<p>Change fee: <span>$100</span></p>
				</div>
			</div>

			<button class="cta">Select</button>
		</div>
	</div>
</template>

<script lang="ts" setup></script>

<style lang="scss" scoped>
.pricing-wrapper {
	padding: 20px;
	border-radius: 16px;
	border: 1px solid var(--neutral-200);
	min-width: 300px;
	height: 600px;

	.icon {
		width: 36px;
		height: 36px;
		background: linear-gradient(180deg, #28292e 0%, #0c0d0f 100%), #2f92ff;
		border: 1px solid rgba(0, 0, 0, 0.11);
		border-radius: 4px;
		display: flex;
		align-items: center;
		justify-content: center;
		margin-bottom: 32px;
	}

	.content {
		display: flex;
		flex-direction: column;
		gap: 20px;

		.price {
			font-weight: 400;
			font-size: 12px;
			line-height: 18px;
			color: var(--neutral-700);

			.main-price {
				font-weight: 600;
				font-size: 24px;
				line-height: 29px;
				color: var(--neutral-900);
			}
		}

		.discount {
			font-weight: 400;
			font-size: 14px;
			color: var(--neutral-700);

			display: flex;
			flex-direction: column;
			gap: 2px;

			.title {
				font-weight: 500;
				font-size: 14px;
				color: var(--neutral-900);
			}
		}

		.seat,
		.bags,
		.flexibility {
			display: flex;
			flex-direction: column;
			gap: 8px;

			div {
				font-weight: 400;
				font-size: 14px;
				color: var(--neutral-700);

				display: flex;
				align-items: center;
				gap: 8px;

				p {
					span {
						font-weight: 600;
						font-size: 14px;
						color: var(--neutral-900);
					}
				}
			}

			.title {
				font-weight: 500;
				font-size: 14px;
				color: var(--neutral-900);
			}
		}

		.cta {
			display: flex;
			justify-content: center;
			align-items: center;
			padding: 12px;
			border-radius: 10px;
			width: 100%;
			height: 40px;

			background: linear-gradient(180deg, #28292e 0%, #0c0d0f 100%), #ffffff;
			box-shadow:
				0px 32px 32px rgba(17, 24, 39, 0.04),
				0px 4px 4px -2px rgba(17, 24, 39, 0.04),
				0px 2px 2px -1px rgba(17, 24, 39, 0.04);

			font-size: 14px;
			color: var(--base-white);
			cursor: pointer;

			&:hover {
				background: var(--neutral-800);
			}
		}
	}
}
</style>
