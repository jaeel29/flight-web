<template>
	<div class="login-wrapper">
		<div class="login">
			<div class="content">
				<div class="header">
					<NuxtLink to="/">
						<Icon name="main:logo" size="60" mode="svg" />
					</NuxtLink>

					<div>
						<h1>Welcome back</h1>
						<p>Please enter your details to sign in.</p>
					</div>
				</div>
			</div>

			<div class="image-wrapper">
				<NuxtImg src="/images/login-image.png" alt="Hero image" class="image" />
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
definePageMeta({
	layout: 'login',
});
</script>

<style scoped lang="scss">
.login-wrapper {
	flex: 1;
	/* background-color: red; */
	display: flex;
	flex-direction: column;
}

.login {
	max-width: 1200px;
	width: 100%;
	margin: 0 auto;
	padding: 24px;
	/* background-color: yellow; */
	flex: 1;

	display: flex;
	align-items: center;
	justify-content: center;

	.content {
		position: relative;
		z-index: 10;
		background-color: var(--base-white);
		min-width: 440px;
		min-height: 620px;
		border-radius: 24px;
		border: 1px solid var(--neutral-100);
		box-shadow: 0px 1px 27px 0px rgba(16, 24, 40, 0.23);
		padding: 40px;

		display: flex;
		justify-content: center;

		.header {
			display: flex;
			flex-direction: column;
			align-items: center;
			gap: 24px;

			h1 {
				font-family: var(--font-libre);
				color: var(--neutral-900);
				text-align: center;
				font-size: 30px;
				font-style: italic;
				font-weight: 400;
			}

			p {
				color: var(--neutral-600);
				font-size: 16px;
				font-weight: 400;
			}
		}
	}
}

.image-wrapper {
	/* width: 100%; */
	/* height: 100%; */
	margin: 0 auto;
	overflow: hidden;
	position: absolute;
	top: 50%;
	left: 49%;
	transform: translate(-50%, -50%);
	z-index: 0;

	.image {
		/* width: 100%; */
	}
}
</style>
