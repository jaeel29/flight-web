<template>
	<div class="login-wrapper">
		<div class="login">
			<div class="content">
				<div class="header">
					<NuxtLink to="/">
						<Icon name="main:logo" size="56" mode="svg" />
					</NuxtLink>

					<div>
						<h1>Get the full experience</h1>
						<p>Track prices, organise travel plans and enjoy faster booking.</p>
					</div>
				</div>

				<div class="inner-content">
					<div class="socials">
						<button class="apple">
							<Icon name="icons:apple" size="22" mode="svg" />
						</button>
						<button class="google">
							<Icon name="icons:google" size="22" mode="svg" />
						</button>
					</div>

					<form class="form">
						<div class="email">
							<label for="email">Email address</label>
							<input type="text" placeholder="Enter your email..." />
						</div>

						<div class="password">
							<label for="password">Password</label>

							<input :id="'password'" :type="showPassword ? 'text' : 'password'" placeholder="•••••••••••••" />

							<Icon v-if="!showPassword" name="icons:eye-close" size="20" mode="svg" class="eye-icon" @click="togglePassword" />
							<Icon v-else name="icons:eye-open" size="20" mode="svg" class="eye-icon" @click="togglePassword" />
						</div>

						<div class="password">
							<label for="password">Confirm password</label>

							<input :id="'password'" :type="showPassword ? 'text' : 'password'" placeholder="•••••••••••••" />

							<Icon v-if="!showPassword" name="icons:eye-close" size="20" mode="svg" class="eye-icon" @click="togglePassword" />
							<Icon v-else name="icons:eye-open" size="20" mode="svg" class="eye-icon" @click="togglePassword" />
						</div>
					</form>

					<div class="cta">
						<button class="primary">Create account</button>

						<div class="terms-of-use">
							By signing up you accept our
							<nuxt-link to="/signup" class="btn">terms of use</nuxt-link>
							and
							<nuxt-link to="/signup" class="btn">privacy policy</nuxt-link>
						</div>

						<div class="login-cta">
							Don’t have an account yet?
							<nuxt-link to="/login" class="btn">Login</nuxt-link>
						</div>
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
import { ref } from 'vue';

definePageMeta({
	layout: 'login',
});

const showPassword = ref(false);

const togglePassword = () => {
	showPassword.value = !showPassword.value;
};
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
		padding: 32px;

		display: flex;
		flex-direction: column;
		gap: 32px;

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
				max-width: 32ch;
				text-align: center;
			}
		}

		.inner-content {
			.socials {
				display: flex;
				gap: 12px;
				margin-bottom: 32px;

				button {
					display: flex;
					justify-content: center;
					align-items: center;
					padding: 12px;
					height: 42px;
					gap: 8px;
					flex: 1;

					background: var(--base-white);
					border: 1px solid var(--neutral-200);
					box-shadow: 0px 1px 2px rgba(16, 24, 40, 0.05);
					border-radius: 8px;
					cursor: pointer;
					transition: all 0.3s ease-out;

					&:hover {
						background-color: var(--neutral-100);
						border: 1px solid var(--neutral-300);
					}
				}
			}

			.form {
				display: flex;
				flex-direction: column;
				gap: 16px;

				.email,
				.password {
					display: flex;
					flex-direction: column;
					gap: 10px;

					label {
						font-weight: 500;
						font-size: 14px;
						line-height: 17px;
						letter-spacing: -0.02em;
						color: var(--neutral-900);
					}

					input {
						display: flex;
						flex-direction: row;
						align-items: center;
						padding: 12px 14px;
						gap: 8px;
						height: 40px;
						background: #f4f4f5;
						border: 1px solid #e4e4e7;
						border-radius: 8px;
						flex: 1;
						outline: 0;
						position: relative;

						&:focus {
							box-shadow:
								0px 0px 0px 2px #070c10,
								0px 1px 2px 0px rgba(0, 0, 0, 0.05);
						}
					}
				}

				.password {
					position: relative;

					.eye-icon {
						position: absolute;
						bottom: 12px;
						right: 12px;
						cursor: pointer;
					}
				}
			}

			.actions {
				display: flex;
				align-items: center;
				justify-content: space-between;
				margin-top: 16px;

				.remember {
					font-style: normal;
					font-weight: 400;
					font-size: 14px;
					line-height: 18px;
					letter-spacing: -0.02em;
					color: var(--neutral-900);
					cursor: pointer;
				}

				.forget-password {
					font-style: normal;
					font-weight: 400;
					font-size: 14px;
					line-height: 18px;
					letter-spacing: -0.02em;
					text-decoration: underline;
					color: var(--neutral-900);
					cursor: pointer;
				}
			}

			.cta {
				margin-top: 28px;

				button.primary {
					display: flex;
					flex-direction: row;
					justify-content: center;
					align-items: center;
					padding: 12px 32px;
					gap: 8px;
					width: 100%;
					height: 40px;
					background: linear-gradient(180deg, #28292e 0%, #0c0d0f 100%), #000000;
					border-radius: 8px;
					color: var(--base-white);

					font-weight: 500;
					font-size: 14px;
					line-height: 17px;
					letter-spacing: -0.02em;
				}

				.terms-of-use,
				.login-cta {
					font-weight: 400;
					font-size: 14px;
					line-height: 18px;
					text-align: center;
					letter-spacing: -0.02em;
					color: var(--neutral-700);
					margin-top: 14px;

					.btn {
						color: var(--primary-500);
						text-decoration: none;
						margin-left: 2px;
						transition: all 0.2s ease-out;
						text-decoration: underline;

						&:hover {
							text-decoration: none;
							color: var(--primary-600);
						}
					}
				}

				.terms-of-use {
					font-size: 12px;

					.btn {
						color: var(--neutral-700);
					}
				}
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
