    <template>
	<div class="profile-page">
		<div class="container">
			<!-- Header -->
			<div class="page-header">
				<h1>Profile</h1>
			</div>

			<!-- Profile Content -->
			<div class="profile-content">
				<!-- Profile Card -->
				<div class="profile-card">
					<div class="profile-header">
						<div class="profile-avatar">
							<Icon name="lucide:user" size="32" mode="svg" />
						</div>
						<div class="profile-info">
							<h2>{{ user?.user_metadata?.firstName || 'User' }} {{ user?.user_metadata?.lastName || '' }}</h2>
							<p>{{ user?.email }}</p>
						</div>
					</div>

					<!-- Profile Form -->
					<form @submit.prevent="updateProfile" class="profile-form">
						<div class="form-section">
							<h3>Personal Information</h3>
							
							<div class="form-row">
								<div class="form-group">
									<label for="firstName">First Name</label>
									<input
										id="firstName"
										v-model="profileData.firstName"
										type="text"
										placeholder="Enter your first name"
										required
									/>
								</div>
								
								<div class="form-group">
									<label for="lastName">Last Name</label>
									<input
										id="lastName"
										v-model="profileData.lastName"
										type="text"
										placeholder="Enter your last name"
									/>
								</div>
							</div>

							<div class="form-group">
								<label for="email">Email</label>
								<input
									id="email"
									v-model="profileData.email"
									type="email"
									placeholder="Enter your email"
									disabled
								/>
								<small>Email cannot be changed</small>
							</div>

							<div class="form-group">
								<label for="phone">Phone Number</label>
								<input
									id="phone"
									v-model="profileData.phone"
									type="tel"
									placeholder="Enter your phone number"
								/>
							</div>
						</div>

						<div class="form-section">
							<h3>Preferences</h3>
							
							<div class="form-group">
								<label for="language">Language</label>
								<select id="language" v-model="profileData.language">
									<option value="en">English</option>
									<option value="es">Spanish</option>
									<option value="fr">French</option>
									<option value="de">German</option>
								</select>
							</div>

							<div class="form-group">
								<label for="currency">Currency</label>
								<select id="currency" v-model="profileData.currency">
									<option value="USD">USD ($)</option>
									<option value="EUR">EUR (€)</option>
									<option value="GBP">GBP (£)</option>
									<option value="JPY">JPY (¥)</option>
								</select>
							</div>
						</div>

						<div class="form-actions">
							<button type="submit" class="save-button" :disabled="isLoading">
								<Icon v-if="isLoading" name="lucide:loader-circle" size="18" mode="svg" />
								<span>{{ isLoading ? 'Saving...' : 'Save Changes' }}</span>
							</button>
						</div>
					</form>
				</div>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { ref, reactive, onMounted } from 'vue';
import { useHead } from 'nuxt/app';

// SEO
useHead({
	title: 'Profile - My Account',
	meta: [{ name: 'description', content: 'Manage your profile and preferences.' }],
});

definePageMeta({
	layout: 'header-layout',
});

// Composables
const { user } = useAuth();

// Reactive state
const isLoading = ref(false);
const profileData = reactive({
	firstName: '',
	lastName: '',
	email: '',
	phone: '',
	language: 'en',
	currency: 'USD',
});

// Load user data
const loadUserData = () => {
	if (user.value) {
		profileData.firstName = user.value.user_metadata?.firstName || '';
		profileData.lastName = user.value.user_metadata?.lastName || '';
		profileData.email = user.value.email || '';
		profileData.phone = user.value.user_metadata?.phone || '';
		profileData.language = user.value.user_metadata?.language || 'en';
		profileData.currency = user.value.user_metadata?.currency || 'USD';
	}
};

// Update profile
const updateProfile = async () => {
	isLoading.value = true;
	
	try {
		// Here you would typically call your API to update the user profile
		// For now, we'll just simulate the update
		await new Promise(resolve => setTimeout(resolve, 1000));
		
		// In a real app, you would call your API to update the user profile
		// The user_metadata is read-only, so we can't modify it directly
		console.log('Profile updated successfully:', profileData);
		
		// Show success message (you could use a toast notification here)
		console.log('Profile updated successfully');
	} catch (error) {
		console.error('Failed to update profile:', error);
	} finally {
		isLoading.value = false;
	}
};

// Load data on mount
onMounted(() => {
	loadUserData();
});
</script>

<style scoped lang="scss">
.profile-page {
	min-height: 100vh;
	background: var(--bg-surface);
	padding: 24px 0;

	.container {
		max-width: 800px;
		margin: 0 auto;
		padding: 0 24px;
	}
}

.page-header {
	display: flex;
	align-items: center;
	gap: 24px;
	margin-bottom: 32px;

	.back-button {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 8px 16px;
		border-radius: 8px;
		text-decoration: none;
		color: var(--neutral-600);
		font-size: 14px;
		font-weight: 500;
		transition: all 0.2s ease;

		&:hover {
			background: var(--neutral-100);
			color: var(--neutral-900);
		}
	}

	h1 {
		font-size: 32px;
		font-weight: 600;
		color: var(--headline-color);
		margin: 0;
	}
}

.profile-content {
	.profile-card {
		background: var(--white);
		border-radius: 16px;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
		overflow: hidden;
	}
}

.profile-header {
	display: flex;
	align-items: center;
	gap: 20px;
	padding: 32px;
	border-bottom: 1px solid var(--neutral-100);
	background: var(--neutral-50);

	.profile-avatar {
		width: 80px;
		height: 80px;
		border-radius: 50%;
		background: var(--primary-100);
		display: flex;
		align-items: center;
		justify-content: center;
		color: var(--primary-600);
	}

	.profile-info {
		h2 {
			font-size: 24px;
			font-weight: 600;
			color: var(--headline-color);
			margin: 0 0 4px 0;
		}

		p {
			font-size: 16px;
			color: var(--neutral-600);
			margin: 0;
		}
	}
}

.profile-form {
	padding: 32px;

	.form-section {
		margin-bottom: 32px;

		h3 {
			font-size: 18px;
			font-weight: 600;
			color: var(--headline-color);
			margin: 0 0 20px 0;
		}
	}

	.form-row {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 20px;

		@media (max-width: $br-tablet-sm) {
			grid-template-columns: 1fr;
			gap: 16px;
		}
	}

	.form-group {
		margin-bottom: 20px;

		label {
			display: block;
			font-size: 14px;
			font-weight: 500;
			color: var(--neutral-700);
			margin-bottom: 8px;
		}

		input,
		select {
			width: 100%;
			padding: 12px 16px;
			border: 1px solid var(--neutral-300);
			border-radius: 8px;
			font-size: 14px;
			background: var(--white);
			transition: all 0.2s ease;

			&:focus {
				outline: none;
				border-color: var(--primary-500);
				box-shadow: 0 0 0 3px rgba(22, 146, 204, 0.1);
			}

			&:disabled {
				background: var(--neutral-100);
				color: var(--neutral-500);
				cursor: not-allowed;
			}
		}

		small {
			display: block;
			font-size: 12px;
			color: var(--neutral-500);
			margin-top: 4px;
		}
	}

	.form-actions {
		padding-top: 24px;
		border-top: 1px solid var(--neutral-100);
	}

	.save-button {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 12px 24px;
		background: var(--primary-500);
		color: var(--white);
		border: none;
		border-radius: 8px;
		font-size: 14px;
		font-weight: 500;
		cursor: pointer;
		transition: all 0.2s ease;

		&:hover:not(:disabled) {
			background: var(--primary-600);
		}

		&:disabled {
			opacity: 0.6;
			cursor: not-allowed;
		}
	}
}

/* Mobile responsive */
@media (max-width: $br-tablet) {
	.profile-page {
		padding: 16px 0;

		.container {
			padding: 0 16px;
		}
	}

	.page-header {
		flex-direction: column;
		align-items: flex-start;
		gap: 16px;
		margin-bottom: 24px;

		h1 {
			font-size: 28px;
		}
	}

	.profile-header {
		padding: 24px;
		flex-direction: column;
		text-align: center;
		gap: 16px;
	}

	.profile-form {
		padding: 24px;
	}
}
</style> 