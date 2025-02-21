<template>
	<div class="wrapper">
		<div class="search-wrapper">
			<div class="search">
				<div class="search-content">
					<h1>Book Your Flight with Ease</h1>
					<p>Exclusive deals on top airlines.</p>
				</div>

				<div class="search-form">
					<form class="">
						<div class="from-to">
							<From />

							<div class="from-to-icon">
								<Icon name="icons:from-to" size="30" mode="svg" />
							</div>

							<From />
						</div>

						<div class="divider" />

						<From />

						<div class="divider" />

						<!-- <div class="passengers-seats"></div> -->
						<div class="passengers-seats from-group">
							<From />

							<From />
						</div>

						<NuxtLink to="flights" class="search-cta">
							<Icon name="icons:search" size="20" mode="svg" />
						</NuxtLink>
					</form>
				</div>
			</div>
		</div>

		<div class="image-wrapper">
			<NuxtImg src="/images/hero-image.png" alt="Hero image" class="image" />
		</div>
	</div>
</template>

<script lang="ts" setup>
import { onClickOutside } from '@vueuse/core';
import { ref, useTemplateRef } from 'vue';

const toTarget = useTemplateRef<HTMLElement>('toTarget');
const fromSearchState = ref(false);

const fromValue = ref('London');

const toggleFromSearch = () => {
	fromSearchState.value = !fromSearchState.value;
};

onClickOutside(toTarget, (event) => {
	fromSearchState.value = false;
});
</script>

<style scoped>
.wrapper {
	height: 100%;
	/* background-color: red; */
}

.search-wrapper {
	display: flex;
	align-items: center;
	justify-content: center;
	padding-top: 180px;
	position: relative;
	z-index: 10;
}

.search {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 40px;
}

.search-content {
	display: flex;
	flex-direction: column;
	gap: 12px;
}

.search-content h1 {
	color: var(--headline-color);
	font-family: var(--font-libre);
	font-size: 38px;
	font-style: italic;
	line-height: normal;
	text-align: center;
}

.search-content p {
	color: var(--body-color);
	text-align: center;
	font-size: 20px;
	line-height: normal;
	text-align: center;
}

.search-form {
	padding: 24px;
	border-radius: 16px;
	border: 1px solid #f0f0f0;
	background: #fff;
	box-shadow: 0px 1px 2px 0px rgba(0, 0, 0, 0.05);
}

.search-form form {
	display: flex;
	align-items: flex-end;
	gap: 20px;
}

.from-to,
.passengers-seats {
	position: relative;
	display: flex;
	align-items: flex-end;
	gap: 12px;
	z-index: 10;
}

.divider {
	width: 1px;
	background-color: var(--neutral-300);
	align-self: stretch;
}

.search-cta {
	width: 36px;
	height: 36px;
	background-color: var(--bg-surface);
	border-radius: 8px;
	display: flex;
	align-items: center;
	justify-content: center;
	cursor: pointer;
	transition: all 0.4s ease-out;
}

.search-cta :deep(svg) {
	transition: all 0.4s ease-out;
}

.search-cta:hover {
	background-color: var(--neutral-800);
}

.search-cta:hover :deep(svg) {
	transform: scale(1.12);
}

.image-wrapper {
	/* max-width: 1200px; */
	width: 100%;
	margin: 0 auto;
	overflow: hidden;
	position: absolute;
	bottom: 0;
	left: 50%;
	transform: translateX(-50%);
	/* border: 1px solid red; */
}

.image {
	width: 100%;
}
</style>

<!-- <h1>Home</h1> -->
<!-- <p>Volume is $17302.93</p> -->
<!-- <Icon name="icons:ticket" size="40" mode="svg" /> -->
