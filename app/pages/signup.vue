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

					<form class="form" @submit.prevent="handleSignup">
						<div v-if="error" class="error-message">
							{{ error }}
						</div>

						<div v-if="success" class="success-message">
							{{ success }}
						</div>

						<div class="name-fields">
							<div class="first-name">
								<label for="firstName">First name</label>
								<input
									type="text"
									placeholder="Enter your first name..."
									v-model="firstName"
									:disabled="loading"
									required
								/>
							</div>
							<div class="last-name">
								<label for="lastName">Last name</label>
								<input
									type="text"
									placeholder="Enter your last name..."
									v-model="lastName"
									:disabled="loading"
									required
								/>
							</div>
						</div>

						<div class="email">
							<label for="email">Email address</label>
							<input
								type="email"
								placeholder="Enter your email..."
								v-model="email"
								:disabled="loading"
								required
							/>
						</div>

						<div class="password">
							<label for="password">Password</label>

							<input
								:type="showPassword ? 'text' : 'password'"
								placeholder="•••••••••••••"
								v-model="password"
								:disabled="loading"
								required
								minlength="6"
							/>

							<Icon v-if="!showPassword" name="icons:eye-close" size="20" mode="svg" class="eye-icon" @click="togglePassword" />
							<Icon v-else name="icons:eye-open" size="20" mode="svg" class="eye-icon" @click="togglePassword" />
						</div>

						<div class="password">
							<label for="confirmPassword">Confirm password</label>

							<input
								:type="showConfirmPassword ? 'text' : 'password'"
								placeholder="•••••••••••••"
								v-model="confirmPassword"
								:disabled="loading"
								required
								minlength="6"
							/>

							<Icon v-if="!showConfirmPassword" name="icons:eye-close" size="20" mode="svg" class="eye-icon" @click="toggleConfirmPassword" />
							<Icon v-else name="icons:eye-open" size="20" mode="svg" class="eye-icon" @click="toggleConfirmPassword" />
						</div>

						<div class="cta">
							<button type="submit" class="primary" :disabled="loading">
								<span v-if="loading">Creating account...</span>
								<span v-else>Create account</span>
							</button>

							<div class="terms-of-use">
								By signing up you accept our
								<nuxt-link to="/terms" class="btn">terms of use</nuxt-link>
								and
								<nuxt-link to="/privacy" class="btn">privacy policy</nuxt-link>
							</div>

							<div class="login-cta">
								Already have an account?
								<nuxt-link to="/login" class="btn">Login</nuxt-link>
							</div>
						</div>
					</form>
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

const { signUp } = useAuth()

const firstName = ref('')
const lastName = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const loading = ref(false)
const error = ref('')
const success = ref('')

const showPassword = ref(false);
const showConfirmPassword = ref(false);

const togglePassword = () => {
	showPassword.value = !showPassword.value;
};

const toggleConfirmPassword = () => {
	showConfirmPassword.value = !showConfirmPassword.value;
};

const handleSignup = async () => {
	if (!firstName.value || !lastName.value || !email.value || !password.value || !confirmPassword.value) {
		error.value = 'Please fill in all fields'
		return
	}

	if (password.value !== confirmPassword.value) {
		error.value = 'Passwords do not match'
		return
	}

	if (password.value.length < 6) {
		error.value = 'Password must be at least 6 characters long'
		return
	}

	loading.value = true
	error.value = ''
	success.value = ''

	const { data, error: authError } = await signUp(email.value, password.value, {
		firstName: firstName.value,
		lastName: lastName.value
	})

	if (authError) {
		error.value = authError
		loading.value = false
	} else {
		success.value = 'Account created successfully! Please check your email to verify your account.'
		loading.value = false
		// Clear form
		firstName.value = ''
		lastName.value = ''
		email.value = ''
		password.value = ''
		confirmPassword.value = ''
	}
}

// Get user reference for future use
const user = useSupabaseUser()
</script>

<style scoped lang="scss">
.login-wrapper {
	flex: 1;
	/* background-color: red; */
	display: flex;
	flex-direction: column;

	@media (max-width: $br-mobile) {
		min-height: 100vh;
		height: 100vh;
	}
}

.login {
	max-width: 1200px;
	width: 100%;
	margin: 0 auto;
	padding: 24px;
	flex: 1;
	min-height: 100vh;

	display: flex;
	align-items: center;
	justify-content: center;

	@media (max-width: $br-tablet-sm) {
		padding: 16px;
		min-height: auto;
		align-items: flex-start;
		padding-top: 40px;
	}

	@media (max-width: $br-mobile) {
		padding: 0;
		margin: 0;
		max-width: none;
		min-height: 100vh;
		align-items: stretch;
		justify-content: stretch;
	}

	.content {
		position: relative;
		z-index: 10;
		background-color: var(--white);
		width: 100%;
		max-width: 440px;
		min-height: 620px;
		border-radius: 24px;
		border: 1px solid var(--neutral-100);
		box-shadow: 0px 1px 27px 0px rgba(16, 24, 40, 0.23);
		padding: 32px;

		display: flex;
		flex-direction: column;
		gap: 32px;

		@media (max-width: $br-tablet-sm) {
			max-width: 100%;
			margin: 0 16px;
			padding: 24px;
			border-radius: 16px;
			gap: 24px;
			min-height: auto;
		}

		@media (max-width: $br-mobile) {
			max-width: 100%;
			width: 100%;
			height: 100vh;
			margin: 0;
			padding: 20px;
			border-radius: 0;
			min-height: 100vh;
			border: none;
			box-shadow: none;
			flex: 1;
			justify-content: center;
		}

		.header {
			display: flex;
			flex-direction: column;
			align-items: center;
			gap: 24px;

			@media (max-width: $br-tablet-sm) {
				gap: 16px;
			}

			h1 {
				font-family: var(--font-libre);
				color: var(--neutral-900);
				text-align: center;
				font-size: 30px;
				font-style: italic;
				font-weight: 400;

				@media (max-width: $br-tablet-sm) {
					font-size: 24px;
				}

				@media (max-width: $br-mobile) {
					font-size: 22px;
				}
			}

			p {
				color: var(--neutral-600);
				font-size: 16px;
				font-weight: 400;
				max-width: 32ch;
				text-align: center;

				@media (max-width: $br-tablet-sm) {
					font-size: 14px;
				}
			}
		}

		.inner-content {
			.socials {
				display: flex;
				gap: 12px;
				margin-bottom: 32px;

				@media (max-width: $br-mobile) {
					justify-content: center;
				}

				button {
					display: flex;
					justify-content: center;
					align-items: center;
					padding: 12px;
					height: 42px;
					gap: 8px;
					flex: 1;

					background: var(--white);
					border: 1px solid var(--neutral-200);
					box-shadow: 0px 1px 2px rgba(16, 24, 40, 0.05);
					border-radius: 8px;
					cursor: pointer;
					transition: all 0.3s ease-out;

					&:hover {
						background-color: var(--neutral-100);
						border: 1px solid var(--neutral-300);
					}

					&.apple {
						@media (max-width: $br-mobile) {
							display: none;
						}
					}
				}
			}

			.form {
				display: flex;
				flex-direction: column;
				gap: 16px;

				.error-message {
					background-color: #fef2f2;
					border: 1px solid #fecaca;
					color: #dc2626;
					padding: 12px;
					border-radius: 8px;
					font-size: 14px;
					text-align: center;
				}

				.success-message {
					background-color: #f0f9ff;
					border: 1px solid #bae6fd;
					color: #0369a1;
					padding: 12px;
					border-radius: 8px;
					font-size: 14px;
					text-align: center;
				}

				.name-fields {
					display: flex;
					gap: 12px;

					@media (max-width: $br-mobile) {
						flex-direction: column;
						gap: 16px;
					}

					.first-name,
					.last-name {
						flex: 1;
						display: flex;
						flex-direction: column;
						gap: 6px;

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

							&:disabled {
								opacity: 0.6;
								cursor: not-allowed;
							}
						}
					}
				}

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

						&:disabled {
							opacity: 0.6;
							cursor: not-allowed;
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
					color: var(--white);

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
	margin: 0 auto;
	overflow: hidden;
	position: absolute;
	top: 50%;
	left: 49%;
	transform: translate(-50%, -50%);
	z-index: 0;

	@media (max-width: $br-tablet-sm) {
		display: none;
	}
}
</style>
