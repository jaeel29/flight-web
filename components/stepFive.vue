<template>
	<Card class="details-tickets">
		<form @submit.prevent="handleSubmit">
			<Input v-model="formData.firstName" label="First name" type="text" placeholder="First name" />
			<Input v-model="formData.lastName" label="Last Name" type="text" placeholder="Last name" />
			<Input v-model="formData.email" label="Email" type="text" placeholder="Enter your email" />
			<Input v-model="formData.phoneNumber" label="Phone Number" type="text" />
			<!-- <Input v-model="formData.password" label="Password" type="password" placeholder="Enter your password" /> -->
			<!-- @validation="isPasswordValid = $event" -->
		</form>
	</Card>
</template>

<script lang="ts" setup>
import { ref } from 'vue';

interface FormData {
	firstName: string;
	lastName: string;
	email: string;
	password: string;
	phoneNumber: string;
}

const formData = ref<FormData>({
	firstName: '',
	lastName: '',
	email: '',
	password: '',
	phoneNumber: '',
});

const handleSubmit = () => {
	// if (isPasswordValid.value) {
	console.log('Form submitted:', formData.value);
	// }
};
</script>

<style lang="scss" scoped></style>
