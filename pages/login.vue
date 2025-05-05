<template>
	<div class="login-wrapper">
		<!-- <div
			v-for="(sticker, index) in stickers"
			:key="index"
			ref="stickerElements"
			class="sticker"
			:style="{ backgroundImage: `url(${sticker.src})` }"
		></div> -->

		<div class="login">
			<div class="content">
				<div class="header">
					<NuxtLink to="/">
						<Icon name="main:logo" size="56" mode="svg" />
					</NuxtLink>

					<div>
						<h1>Welcome back</h1>
						<p>Please enter your details to sign in.</p>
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
							<input type="text" placeholder="Enter your email..." v-model="email" @focus="startTyping" @blur="stopTyping" />
						</div>

						<div class="password">
							<label for="password">Password</label>

							<input
								:id="'password'"
								:type="showPassword ? 'text' : 'password'"
								placeholder="•••••••••••••"
								v-model="password"
								@focus="startTyping"
								@blur="stopTyping"
							/>

							<Icon v-if="!showPassword" name="icons:eye-close" size="20" mode="svg" class="eye-icon" @click="togglePassword" />
							<Icon v-else name="icons:eye-open" size="20" mode="svg" class="eye-icon" @click="togglePassword" />
						</div>
					</form>

					<div class="actions">
						<div class="remember">
							<p>Remember me</p>
						</div>

						<p class="forget-password">Forgot password?</p>
					</div>

					<div class="cta">
						<button class="primary">Sign in</button>

						<div class="signup">
							Don’t have an account yet?
							<nuxt-link to="/signup" class="btn">Sign up</nuxt-link>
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
import { ref, watch } from 'vue';
// import gsap from 'gsap';

definePageMeta({
	layout: 'login',
});

// Stickers Data
const stickers = ref([
	{ src: '/images/sticker1.png', moveX: -30, moveY: -20 },
	{ src: '/images/sticker2.png', moveX: 40, moveY: 10 },
	{ src: '/images/sticker3.png', moveX: 20, moveY: -60 },
	{ src: '/images/sticker4.png', moveX: -20, moveY: 30 },
	{ src: '/images/sticker5.png', moveX: -10, moveY: 50 },
	{ src: '/images/sticker6.png', moveX: 25, moveY: -20 },
	{ src: '/images/sticker7.png', moveX: -20, moveY: 50 },
]);

const email = ref('');
const password = ref('');
const isTyping = ref(false);

// Store references to sticker elements
const stickerElements = ref([]);

const startTyping = () => {
	isTyping.value = true;
};

const stopTyping = () => {
	if (!email.value && !password.value) {
		isTyping.value = false;
	}
};

// Watch for isTyping changes and animate
// watch(isTyping, (newVal) => {
// 	if (newVal) {
// 		gsap.to('.sticker', {
// 			x: (index) => stickers.value[index].moveX,
// 			y: (index) => stickers.value[index].moveY,
// 			scale: 1.1,
// 			duration: 0.5,
// 			ease: 'power2.out',
// 		});
// 	} else {
// 		gsap.to('.sticker', {
// 			x: 0,
// 			y: 0,
// 			scale: 1,
// 			duration: 0.5,
// 			ease: 'power2.in',
// 		});
// 	}
// });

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

.sticker {
	position: absolute;
	top: 10%;
	left: 50%;
	/* transform: translate(-50%, -50%); */
	width: 80px;
	height: 80px;
	background-size: contain;
	background-repeat: no-repeat;
	z-index: 10;

	/* border: 1px solid red; */
	transform: scale(1.5);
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

				.signup {
					font-weight: 400;
					font-size: 14px;
					line-height: 17px;
					text-align: center;
					letter-spacing: -0.02em;
					color: var(--neutral-700);
					margin-top: 24px;

					.btn {
						font-weight: 500;
						color: var(--neutral-900);
						text-decoration: none;
						margin-left: 2px;
						transition: all 0.2s ease-out;
						text-decoration: underline;

						&:hover {
							text-decoration: none;
							color: var(--primary-500);
						}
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
