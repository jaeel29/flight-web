<template>
	<div class="login-wrapper">
		<div class="login">
			<h1>Login page</h1>
		</div>
	</div>
</template>

<script lang="ts" setup>
definePageMeta({});
</script>

<style scoped>
.login-wrapper {
	flex: 1;
	background-color: red;
	display: flex;
	flex-direction: column;
}

.login {
	max-width: 1200px;
	width: 100%;
	margin: 0 auto;
	padding: 24px;
	background-color: yellow;
	flex: 1;

	display: flex;
	align-items: center;
	justify-content: center;
}
</style>
