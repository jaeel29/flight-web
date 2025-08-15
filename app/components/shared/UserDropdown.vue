<template>
	<div class="user-dropdown-container" v-if="isOpen" ref="dropdownRef">
		<div class="dropdown-menu" :class="{ 'dropdown-open': isOpen }">
			<div class="dropdown-header">
				<div class="user-info">
					<div class="user-avatar">
						<Icon name="lucide:user" size="20" mode="svg" />
					</div>
					<div class="user-details">
						<div class="user-name">{{ user?.user_metadata?.firstName || user?.email }}</div>
						<div class="user-email">{{ user?.email }}</div>
					</div>
				</div>
			</div>

			<div class="dropdown-items">
				<NuxtLink to="/me/profile" class="dropdown-item" @click="closeDropdown">
					<Icon name="lucide:user-round" size="20" mode="svg" />
					<span>Profile</span>
				</NuxtLink>

				<NuxtLink to="/me/bookings" class="dropdown-item" @click="closeDropdown">
					<Icon name="lucide:calendar-check-2" size="20" mode="svg" />
					<span>My Bookings</span>
				</NuxtLink>

				<NuxtLink to="/me/wishlist" class="dropdown-item" @click="closeDropdown">
					<Icon name="lucide:file-heart" size="20" mode="svg" />
					<span>Wishlist</span>
				</NuxtLink>

				<div class="dropdown-divider"></div>

				<button class="dropdown-item logout-item" @click="handleLogout">
					<Icon name="lucide:log-out" size="18" mode="svg" />
					<span>Logout</span>
				</button>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { useAuth } from '~/composables/useAuth';
import { onClickOutside } from '@vueuse/core';

interface Props {
	isOpen: boolean;
}

interface Emits {
	(e: 'close'): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const { user, signOut } = useAuth();
const dropdownRef = ref<HTMLElement>();

const closeDropdown = () => {
	emit('close');
};

const handleLogout = async () => {
	try {
		await signOut();
		closeDropdown();
	} catch (error) {
		console.error('Logout error:', error);
	}
};

// Close dropdown when clicking outside
onClickOutside(dropdownRef, (event) => {
	// Don't close if clicking on the user button
	const target = event.target as HTMLElement;
	if (target.closest('.user-button')) {
		return;
	}

	if (props.isOpen) {
		closeDropdown();
	}
});
</script>

<style scoped lang="scss">
.user-dropdown-container {
    position: absolute;
    top:calc(100% + 8px);
    right: 0;

}

.dropdown-menu {
	background: var(--white);
	border-radius: 16px;
	box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
	border: 1px solid var(--neutral-200);
	min-width: 240px;
	overflow: hidden;
	transform: translateY(-8px);
	opacity: 0;
	transition: all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94);
	z-index: 1000;

	&.dropdown-open {
		transform: translateY(0);
		opacity: 1;
	}
}

.dropdown-header {
	padding: 16px;
	border-bottom: 1px solid var(--neutral-100);
	background: var(--neutral-50);
}

.user-info {
	display: flex;
	align-items: center;
	gap: 12px;
}

.user-avatar {
	width: 40px;
	height: 40px;
	border-radius: 50%;
	background: var(--primary-100);
	display: flex;
	align-items: center;
	justify-content: center;
	color: var(--primary-600);
}

.user-details {
	flex: 1;
	min-width: 0;
}

.user-name {
	font-size: 16px;
	font-weight: 500;
	color: var(--neutral-900);
	margin-bottom: 2px;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.user-email {
	font-size: 12px;
	color: var(--neutral-600);
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.dropdown-items {
	padding: 8px;
	display: flex;
	flex-direction: column;
	gap: 4px;
}

.dropdown-item {
	display: flex;
	align-items: center;
	gap: 12px;
	padding: 8px 12px;
	border-radius: 8px;
	text-decoration: none;
	color: var(--neutral-700);
	font-size: 15px;
	transition: all 0.2s ease;
	cursor: pointer;
	border: none;
	background: none;
	width: 100%;


	&:hover {
		background: var(--neutral-100);
		color: var(--neutral-900);
	}

	&:active {
		background: var(--neutral-100);
	}

	&.logout-item {
		color: red;

		&:hover {
			background: rgba(255, 0, 0, 0.06);
		}

		&:active {
			background: var(--red-100);
		}
	}

	:deep(svg) {
		color: inherit;
	}
}

.dropdown-divider {
	height: 1px;
	background: var(--neutral-200);
	margin: 8px 0;
}

/* Mobile responsive */
@media (max-width: $br-mobile) {
	.dropdown-menu {
		min-width: 200px;
		right: -8px;
	}

	.dropdown-item {
		padding: 14px 16px;
		font-size: 15px;
	}
}
</style>