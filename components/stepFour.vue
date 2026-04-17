<script lang="ts" setup></script>

<template>
	<Card class="extras">
		<div class="extras-header">
			<h4>Security Fast Track</h4>
			<p>Access an exclusive Fast Track lane with short queues and breeze through security.</p>
		</div>

		<div class="extras-content">
			<div class="left">
				<Icon name="illus:fast-track" size="270" mode="svg" />
			</div>

			<div class="right">
				<h5>Why choose Security Fast Track?</h5>

				<div class="options">
					<div class="option">
						<Icon name="icons:check" size="22" mode="svg" />
						<p>Price match</p>
					</div>
					<div class="option">
						<Icon name="icons:check" size="22" mode="svg" />
						<p>Crowd free</p>
					</div>
					<div class="option">
						<Icon name="icons:check" size="22" mode="svg" />
						<p>Dedicated Fast Track Lane</p>
					</div>
					<div class="option">
						<Icon name="icons:check" size="22" mode="svg" />
						<p>Save Time</p>
					</div>
				</div>

				<div class="flights">
					<div class="departure">
						<div class="left-content">
							<!-- <Icon name="icons:plane-5" size="24" mode="svg" /> -->
							<p>Casablanca</p>
						</div>

						<div class="status">
							<Icon name="" mode="" size="16" />

							<p>Not available</p>
						</div>
					</div>

					<div class="departure">
						<div class="left-content">
							<!-- <Icon name="icons:plane-5" size="24" mode="svg" /> -->
							<p>Casablanca</p>
						</div>

						<div class="status">
							<Icon name="" mode="" size="16" />

							<p>Not available</p>
						</div>
					</div>
				</div>
			</div>
		</div>
	</Card>

	<Card class="travel">
		<div class="travel-header">
			<h4>Travel insurance</h4>
			<p>You can't put a price on peace of mind</p>
		</div>

		<div class="travel-content"></div>
	</Card>

	<Card class="hotels">
		<div class="hotels-header">
			<h4>Save on hotels in London</h4>
			<p>Find your flight through us and get a reduced room rate too.</p>
		</div>

		<div class="hotels-content"></div>
	</Card>
</template>

<style lang="scss" scoped>
.extras,
.travel,
.hotels {
	/* height: 200px; */

	&-header {
		padding: 24px;
		display: flex;
		flex-direction: column;
		gap: 8px;

		h4 {
			font-weight: 600;
			font-size: 18px;
			line-height: 22px;
			color: var(--neutral-900);
		}

		p {
			font-size: 14px;
			color: var(--neutral-600);
		}
	}

	.extras-content {
		padding: 24px;
		display: flex;
		gap: 32px;

		.right {
			display: flex;
			flex-direction: column;
			gap: 24px;
			flex: 1;

			h5 {
				font-size: 16px;
				font-weight: 500;
				color: var(--neutral-900);
			}

			.options {
				display: flex;
				flex-direction: column;
				gap: 6px;

				.option {
					display: flex;
					align-items: center;
					gap: 6px;

					p {
						font-weight: 400;
						font-size: 14px;
						color: var(--neutral-700);
					}
				}
			}
		}

		.flights {
			display: flex;
			flex-direction: column;
			gap: 12px;

			& > * {
				background: #ffffff;
				border: 1px solid var(--neutral-300);
				box-shadow: 0px 0.643663px 2px rgba(0, 0, 0, 0.05);
				border-radius: 12px;
				padding: 16px;
				padding-right: 12px;
				height: 48px;
				padding-right: 8px;

				display: flex;
				align-items: center;
				justify-content: space-between;

				.left-content {
					display: flex;
					align-items: center;
					gap: 8px;

					p {
						font-size: 14px;
						color: var(--neutral-900);
					}
				}

				.status {
					font-size: 12px;
					color: var(--neutral-600);
					background-color: var(--neutral-200);
					padding: 4px 10px;
					border-radius: 6px;
					border: 1px solid var(--neutral-300);
				}
			}
		}
	}
}
</style>
