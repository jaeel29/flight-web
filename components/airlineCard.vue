<template>
	<div class="content">
		<div class="depart">
			<div class="depart-header">
				<Icon name="airline:ram" size="36" mode="svg" />
				<div class="inner-content">
					<p class="title">Outband flight</p>
					<p class="airline-details">
						<span>Airline</span>
						<span>•</span>
						<span>Business Class</span>
					</p>
				</div>
			</div>

			<div class="depart-timeline">
				<p>12:30</p>

				<div class="stops">
					<Icon name="icons:plane-stops" size="18" mode="svg" />
					<span>2 stops</span>
				</div>

				<p>14:45</p>
			</div>

			<div class="depart-content">
				<div class="from-to">
					<div class="from">
						<p>CMN</p>
						<span>Casablanca</span>
					</div>

					<div class="to">
						<p>BER</p>
						<span>Berlin Hbf</span>
					</div>
				</div>

				<div class="date-time">
					<div class="date">
						<Icon name="icons:calendar-3" size="20" mode="svg" />
						<p>Feb 14, 2025</p>
					</div>

					<div class="time">
						<Icon name="icons:clock" size="20" mode="svg" />
						<p>2h 15m</p>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup></script>

<style scoped lang="scss">
.content {
	padding: 24px;
	border-bottom: 1px solid var(--neutral-200);

	.depart {
		display: flex;
		flex-direction: column;
		gap: 24px;

		.depart-header {
			display: flex;
			align-items: center;
			gap: 12px;

			.inner-content {
				display: flex;
				flex-direction: column;
				gap: 2px;

				.title {
					font-weight: 600;
					font-size: 14px;
					color: var(--neutral-900);
				}

				.airline-details {
					font-weight: 400;
					font-size: 14px;
					line-height: 17px;
					color: var(--neutral-700);
					display: flex;
					align-items: center;
					gap: 6px;
				}
			}
		}

		.depart-timeline {
			display: flex;
			align-items: center;
			justify-content: space-between;

			p {
				font-weight: 600;
				font-size: 22px;
				color: var(--neutral-900);
			}

			.stops {
				display: flex;
				flex-direction: row;
				align-items: center;
				padding: 6px;
				gap: 4px;

				background: var(--base-white);
				border: 1px solid var(--neutral-200);
				box-shadow: 0px 0.643663px 1.28733px rgba(0, 0, 0, 0.05);
				border-radius: 8px;

				font-weight: 500;
				font-size: 12px;
			}
		}

		.depart-content {
			/* border: 1px solid lime; */
			display: flex;
			flex-direction: column;
			gap: 20px;

			.from-to {
				display: flex;
				align-items: center;
				justify-content: space-between;

				.from,
				.to {
					font-weight: 400;
					font-size: 14px;
					color: var(--neutral-600);

					p {
						font-weight: 600;
						font-size: 16px;
						color: var(--neutral-900);
					}
				}

				.to {
					text-align: end;
				}
			}

			.date-time {
				display: flex;
				align-items: center;
				justify-content: space-between;

				.date,
				.time {
					display: flex;
					align-items: center;
					gap: 6px;

					font-weight: 400;
					font-size: 14px;
					color: var(--neutral-700);
				}
			}
		}
	}
}
</style>
