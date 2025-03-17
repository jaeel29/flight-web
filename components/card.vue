<template>
	<div class="card-wrapper">
		<slot />
	</div>
</template>

<style lang="scss" scoped>
.card-wrapper {
	background-color: var(--base-white);
	border: 1px solid #ebebeb;
	box-shadow: 0px 0.643663px 1.28733px rgba(0, 0, 0, 0.05);
	border-radius: 16px;
	/* width: 100%; */
	overflow: hidden;
}
</style>
