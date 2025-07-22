<template>
	<div class="footer-wrapper">
		<div class="footer">
			<p>Footer</p>
		</div>
	</div>
</template>

<script lang="ts" setup></script>

<style lang="scss" scoped>
.footer-wrapper {
	height: 400px;
	padding-bottom: 40px;

	.footer {
		max-width: 1200px;
		margin: 0 auto;
		display: flex;
		align-items: center;
		justify-content: center;
		height: 100%;
		background-color: rgba(255, 255, 255, 0.7);
		border-radius: 24px;
	}
}
</style>
