<template>
	<header class="header">
		<div class="header-content">
			<nav>
				<NuxtLink to="/" >
					<Icon name="main:logo" size="36" mode="svg" />
				</NuxtLink>

				<div class="ctas">
					<div :class="['theme', { 'theme-dark': theme === 'dark' }]" @click="toggleTheme">
						<Icon v-if="theme === 'dark'" name="icons:light-mode" size="20" mode="svg" />
						<Icon v-else name="icons:dark-mode" size="20" mode="svg" />
					</div>

					<!-- User is logged in -->
					<div v-if="user" class="user-menu">
						<button @click="toggleUserDropdown" class="user-button">
							<Icon name="lucide:user" size="16" />
							<span>{{ userDisplayName }}</span>
							<Icon name="lucide:chevron-down" size="16" />
						</button>
						<UserDropdown 
							:is-open="userDropdownOpen" 
							@close="closeUserDropdown" 
						/>
					</div>

					<!-- User is not logged in -->
					<div v-else class="auth-buttons">
						<Button variant="outline" @click="navigateTo('/login')">
							<Icon name="lucide:user" size="16" />
							Sign in
						</Button>
					</div>
				</div>
			</nav>
		</div>
	</header>
</template>

<script setup lang="ts">
import { useTheme } from '~/composables/useTheme';
import { navigateTo } from 'nuxt/app';
import Button from '~/components/ui/button.vue';
import UserDropdown from '~/components/shared/UserDropdown.vue';

const { theme, toggleTheme } = useTheme();
const { signOut } = useAuth();
const user = useSupabaseUser();

const signingOut = ref(false);
const userDropdownOpen = ref(false);

const userDisplayName = computed(() => {
	if (!user.value) return '';
	
	const metadata = user.value.user_metadata || {};
	const firstName = metadata.firstName || '';
	const lastName = metadata.lastName || '';
	
	if (firstName && lastName) {
		return `${firstName} ${lastName}`;
	} else if (firstName) {
		return firstName;
	} else {
		return user.value.email || 'User';
	}
});

const handleSignOut = async () => {
	signingOut.value = true;
	await signOut();
	signingOut.value = false;
};

// User dropdown functions
const toggleUserDropdown = () => {
	userDropdownOpen.value = !userDropdownOpen.value;
};

const closeUserDropdown = () => {
	userDropdownOpen.value = false;
};
</script>

<style scoped>
.header {
	position: sticky;
	top: 0;
	z-index: 100;
	padding: 0 24px;
	color: var(--body-color);
	height: 80px;
	display: flex;
	align-items: center;
	justify-content: center;
	background: var(--bg-surface);
	backdrop-filter: blur(8px);
	border-bottom: 1px solid var(--neutral-100);
}

@media (max-width: 768px) {
	.header {
		padding: 0 16px;
		height: 70px;
	}
}

.header-content {
	max-width: 1200px;
	width: 100%;
	margin: 0 auto;
	position: relative;
}

nav {
	display: flex;
	justify-content: space-between;
	align-items: center;
	width: 100%;
}

.ctas {
	display: flex;
	align-items: center;
	gap: 12px;
}

.user-menu {
	display: flex;
	align-items: center;
	/* gap: 12px; */
	position: relative;
}

.user-button {
	display: flex;
	align-items: center;
	gap: 8px;
	padding: 8px 12px;
	background-color: var(--neutral-50);
	border-radius: 8px;
	border: 1px solid var(--neutral-200);
	cursor: pointer;
	transition: all 0.2s ease;
	border: none;
	background: var(--neutral-50);
	border: 1px solid var(--neutral-200);

	&:hover {
		background-color: var(--neutral-100);
		border-color: var(--neutral-300);
	}

	span {
		font-size: 14px;
		font-weight: 500;
		color: var(--neutral-700);
	}

	:deep(svg) {
		color: var(--neutral-600);
		transition: transform 0.2s ease;
	}
}

.auth-buttons {
	display: flex;
	align-items: center;
	gap: 8px;
}

.theme {
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 8px;
	border-radius: 40px;
	border: 1px solid var(--neutral-300);
	background-color: var(--neutral-100);
	cursor: pointer;
	transition: all 0.2s ease;
	width: 40px;
	height: 40px;
}

.theme:hover {
	background-color: var(--neutral-200);
}

.theme-dark {
	background-color: var(--neutral-900);
	border-color: var(--neutral-700);
}

.theme-dark:hover {
	background-color: var(--neutral-800);
}

@media (max-width: 480px) {
	.header {
		padding: 0 12px;
	}

	.ctas {
		gap: 8px;
	}
}
</style>
