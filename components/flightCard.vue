<template>
	<div class="flight-card-wrapper">
		<div class="flight-header">
			<button class="btn-recommended">Recommended</button>
			<button class="btn-seats">30 seats left</button>
		</div>

		<div class="flight-content"></div>

		<div class="flight-footer">
			<div class="divider"></div>

			<div class="amenities">
				<div class="amenity">
					<Icon name="icons:wifi" size="16" mode="svg" />
					<p>Wifi</p>
				</div>

				<div class="amenity">
					<Icon name="icons:socket" size="16" mode="svg" />
					<p>Socket</p>
				</div>

				<div class="amenity">
					<Icon name="icons:baggage" size="16" mode="svg" />
					<p>baggage</p>
				</div>
			</div>

			<div class="price">USD 300$</div>
		</div>
	</div>
</template>

<script lang="ts" setup></script>

<style scoped>
.flight-card-wrapper {
	width: 100%;
	background-color: var(--base-white);
	border: 1px solid var(--neutral-300);
	border-radius: 16px;
}

.flight-header {
	width: 100%;
	padding: 24px;
	display: flex;
	align-items: center;
	gap: 6px;
	border-bottom: 1.5px solid var(--neutral-200);
}

.btn-recommended,
.btn-seats {
	height: 32px;
	padding: 10px;
	display: flex;
	justify-content: center;
	align-items: center;
	gap: 8px;
	background-color: #2f92ff;
	border: 1px solid rgba(0, 0, 0, 0.1);
	border-radius: 8px;
	cursor: pointer;

	color: var(--base-white);
	font-weight: 400;
	font-size: 14px;
}

.btn-seats {
	background-color: #f3f3f3;
	color: var(--neutral-900);
}

.btn-recommended:hover {
	background-color: #137ae8;
}

.btn-seats:hover {
	background-color: #e2e2e2;
}

.reset {
	font-weight: 500;
	font-size: 14px;
	color: #3279e5;
	cursor: pointer;
	transition: all 0.5s ease-out;
}

.reset:hover {
	text-decoration: underline;
}

.flight-content {
	height: 200px;
}

.flight-footer {
	position: relative;
	padding: 24px;
	padding-top: 48px;
	display: flex;
	align-items: center;
	justify-content: space-between;

	border-top: 1.5px solid var(--neutral-200);
}

.divider {
	position: absolute;
	left: 0;
	top: 24px;
	width: 100%;

	border: 1px dashed #ff0000;
}

.amenities {
	display: flex;
	align-items: center;
	gap: 6px;
}

.amenity {
	display: flex;
	align-items: center;
	padding: 8px;
	gap: 4px;
	height: 32px;

	/* display: inline-block; */

	background: var(--base-white);
	border: 1px solid #e9e9e9;
	border-radius: 8px;
}

.price {
	font-weight: 500;
	font-size: 28px;
	line-height: 34px;

	color: #fa473f;
}
</style>
