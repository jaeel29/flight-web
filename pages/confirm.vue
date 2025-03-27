<template>
	<div class="confirm-wrapper">
		<div class="confirm">
			<div class="confirmation-voucher">
				<p>Confirmation page</p>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup></script>

<style lang="scss" scoped>
.confirm-wrapper {
	.confirm {
		max-width: 1200px;
		margin: 0 auto;
		padding-top: 40px;
		display: flex;
		align-items: center;
		justify-content: center;

		.confirmation-voucher {
			width: 500px;
			height: 700px;
			background-color: var(--base-white);
			border-radius: 20px;
			padding: 20px;
			box-shadow:
				0px 65px 45px 0px rgba(0, 0, 0, 0.02),
				0px 27.155px 18.8px 0px rgba(0, 0, 0, 0.02),
				0px 14.519px 10.051px 0px rgba(0, 0, 0, 0.03),
				0px 8.139px 5.635px 0px rgba(0, 0, 0, 0.04),
				0px 4.323px 2.993px 0px rgba(0, 0, 0, 0.04),
				0px 1.799px 1.245px 0px rgba(0, 0, 0, 0.06);
		}
	}
}
</style>
