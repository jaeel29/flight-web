<script lang="ts" setup></script>

<template>
	<Card class="details-baggages">
		<header>
			<h3>Add extra check-in bags</h3>
			<p>2 bags included for each passenger</p>
		</header>

		<div class="baggages-content">
			<div class="user">
				<h4>Passenger 1</h4>
				<p>Adult</p>
			</div>

			<div v-for="(item, index) in 2" :key="index" class="departure-arrival">
				<div class="departure-arrival-content">
					<div class="left">
						<Icon name="airline:ram" size="38" mode="svg" />

						<div class="content">
							<p class="headline">Departure</p>

							<div class="inner-content">
								<p>Casablanca</p>
								<Icon name="icons:arrow-right" size="20" mode="svg" />
								<p>Berlin Hbf</p>
							</div>
						</div>
					</div>

					<div class="right">
						<div class="baggage-amount">
							<p>
								<span>&#215;</span>
								<span>2</span>
							</p>

							<Icon name="icons:baggage" size="24" mode="svg" />
						</div>

						<div class="ctas">
							<Button label="Included" variant="success" size="small" />
							<Button label="Add baggage" size="small" />
						</div>
					</div>
				</div>
			</div>
		</div>
	</Card>
</template>

<style lang="scss" scoped>
.details-baggages {
	/* height: 400px; */

	header {
		height: 88px;
		border-bottom: 1px solid var(--neutral-200);
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: 4px;
		padding-left: 24px;

		h3 {
			font-weight: 600;
			font-size: 18px;
			line-height: 22px;
			color: var(--neutral-900);
		}

		p {
			font-weight: 300;
			font-size: 14px;
			color: var(--neutral-600);
		}
	}

	.baggages-content {
		padding: 24px;
		display: flex;
		flex-direction: column;
		gap: 24px;

		.user {
			display: flex;
			align-items: center;
			gap: 8px;

			h4 {
				font-weight: 600;
				font-size: 16px;
				color: var(--neutral-900);
			}

			p {
				font-weight: 300;
				font-size: 14px;
				color: var(--neutral-600);
			}
		}

		.departure-arrival {
			display: flex;
			flex-direction: column;
			gap: 24px;

			&-content {
				display: flex;
				align-items: center;
				justify-content: space-between;

				.left {
					display: flex;
					align-items: center;
					gap: 12px;

					.content {
						.headline {
							font-weight: 400;
							font-size: 12px;
							color: var(--neutral-600);
						}

						.inner-content {
							display: flex;
							align-items: center;
							gap: 10px;
						}
					}
				}

				.right {
					display: flex;
					align-items: center;
					gap: 8px;

					.baggage-amount {
						display: flex;
						align-items: center;
						gap: 8px;
					}

					.ctas {
						display: flex;
						align-items: center;
						gap: 8px;

						& > button {
							margin: 0;
						}
					}
				}
			}

			.arrival {
			}
		}
	}
}
</style>
