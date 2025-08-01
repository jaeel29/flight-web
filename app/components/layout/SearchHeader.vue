<template>
	<header class="search-header" :class="{ 'expanded': isExpanded }">
		<!-- Header Top Bar with Logo and Menu -->
		<div class="header-top-bar">
			<!-- Logo -->
			<NuxtLink to="/" class="logo-link">
				<Icon name="main:logo" size="36" mode="svg" />
			</NuxtLink>

			<!-- Burger Menu Button -->
			<div class="burger-menu-container">
				<button @click="toggleMobileMenu" class="burger-menu-button" :class="{ 'menu-open': mobileMenuOpen }">
					<Icon v-if="!mobileMenuOpen" name="lucide:menu" size="20" mode="svg" />
					<Icon v-else name="lucide:x" size="20" mode="svg" />
				</button>
				
				<!-- Mobile Menu -->
				<div v-if="mobileMenuOpen" class="mobile-menu" @click.stop>
					<!-- Theme Toggle -->
					<div class="dropdown-item" @click="toggleTheme">
						<Icon v-if="theme === 'dark'" name="lucide:sun" size="20" mode="svg" />
						<Icon v-else name="lucide:moon" size="20" mode="svg" />
						<span>{{ theme === 'dark' ? 'Light Mode' : 'Dark Mode' }}</span>
					</div>

					<!-- User Section -->
					<template v-if="user">
						<div class="dropdown-divider"></div>
						
						<NuxtLink to="/me/profile" class="dropdown-item" @click="closeMobileMenu">
							<Icon name="lucide:user-round" size="20" mode="svg" />
							<span>Profile</span>
						</NuxtLink>
						
						<NuxtLink to="/me/bookings" class="dropdown-item" @click="closeMobileMenu">
							<Icon name="lucide:calendar-check-2" size="20" mode="svg" />
							<span>My Bookings</span>
						</NuxtLink>
						
						<NuxtLink to="/me/wishlist" class="dropdown-item" @click="closeMobileMenu">
							<Icon name="lucide:file-heart" size="20" mode="svg" />
							<span>Wishlist</span>
						</NuxtLink>
						
						<div class="dropdown-divider"></div>
						
						<button class="dropdown-item logout-item" @click="handleSignOut">
							<Icon name="lucide:log-out" size="18" mode="svg" />
							<span>Sign Out</span>
						</button>
					</template>

					<template v-else>
						<div class="dropdown-divider"></div>
						
						<div class="dropdown-item" @click="navigateTo('/login')">
							<Icon name="lucide:user" size="20" mode="svg" />
							<span>Sign In</span>
						</div>
					</template>
				</div>
			</div>
		</div>

		<!-- Search Container - Single transforming container -->
		<div class="search-container" :class="{ 'expanded': isExpanded }">
			<div class="empty-bg" />
			<div class="search-bar" :class="{ 'expanded': isExpanded }" @click="!isExpanded && expandSearch()">
				<!-- Compact content - hidden when expanded -->
				<div class="compact-content" :class="{ 'hidden': isExpanded }">
					
				</div>

				<!-- Expanded content - hidden when compact -->
				<div class="expanded-content" :class="{ 'hidden': !isExpanded }">
					
				</div>
			</div>
		</div>

		<!-- Backdrop -->
		<div v-show="isExpanded" class="search-backdrop" @click="collapseSearch"></div>
	</header>
</template>

<script setup lang="ts">
import { useTheme } from '~/composables/useTheme';
import { navigateTo } from 'nuxt/app';

const { theme, toggleTheme } = useTheme();
const { signOut } = useAuth();
const user = useSupabaseUser();

const mobileMenuOpen = ref(false);
const isExpanded = ref(false);

// Mobile menu functions
const toggleMobileMenu = () => {
	mobileMenuOpen.value = !mobileMenuOpen.value;
};

const closeMobileMenu = () => {
	mobileMenuOpen.value = false;
};

// Handle sign out
const handleSignOut = async () => {
	await signOut();
	closeMobileMenu();
};

// Search bar expand/collapse functions
const expandSearch = () => {
	isExpanded.value = true;
};

const collapseSearch = () => {
	isExpanded.value = false;
};
</script>

<style scoped lang="scss">
.search-header {
	position: sticky;
	top: 0;
	z-index: 1000;
	background: var(--white);
	border-bottom: 1px solid var(--neutral-200);
	transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
	
	// Default height
	height: 80px;
	
	// Expanded height - extends down
	&.expanded {
		// height: 160px;
		border-bottom: none;
	}
}

// Header top bar containing logo and menu
.header-top-bar {
	position: absolute;
	top: 0;
	left: 0;
	right: 0;
	height: 80px;
	padding: 0 24px;
	display: flex;
	align-items: center;
	justify-content: space-between;
	max-width: 1200px;
	margin: 0 auto;
	z-index: 20;
	pointer-events: none; // Allow clicks to pass through to search container
	
	@media (max-width: $br-tablet) {
		padding: 0 20px;
	}
	
	@media (max-width: $br-mobile) {
		padding: 0 16px;
	}
}

// Logo link - restore pointer events
.logo-link {
	pointer-events: auto;
	display: flex;
	align-items: center;
	justify-content: center;
	
	

}

// Search container
.search-container {
	position: absolute;
	height: 80px;
	width: 100%;
	left: 50%;
	top: 50%;
	transform: translate(-50%, -50%);
	width: 100%;
	padding: 0 24px;
	z-index: 10;
	// transition: all 1s cubic-bezier(0.25, 0.46, 0.45, 0.94);

	.empty-bg {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		z-index: 0;
		background: var(--white);
		transition: height 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
	}

	// When expanded, move down
	&.expanded {
		// top: 40px;
		background: red;

		.empty-bg {
			height: 200px;
			// background: blue;
		}

		.search-bar {
			&.expanded {
				// margin-top: 80px;
				top: 120px;
			}
		}
	}
	
	@media (max-width: $br-tablet) {
		padding: 0 20px;
	}
	
	@media (max-width: $br-mobile) {
		padding: 0 16px;
	}
}

// Single transforming search bar
.search-bar {
	background: var(--white);
	border: 1px solid var(--neutral-300);
	border-radius: 40px;
	box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
	transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
	cursor: pointer;
	position: relative;
	overflow: hidden;
	position: absolute;
	top: 50%;
	left: 50%;
	transform: translate(-50%, -50%);
	
	// Compact state
	width: 400px;
	height: 48px;
	margin: 0 auto;
	padding: 8px 8px 8px 24px;
	
	// Expanded state
	&.expanded {
		width: 100%;
		width: 850px;
		height: 64px;
		padding: 8px;
		// box-shadow: 0 16px 40px rgba(0, 0, 0, 0.15);
		cursor: default;
		transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
	}
	
	&:not(.expanded):hover {
		box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
		border-color: var(--neutral-400);
	}
	
	@media (max-width: $br-tablet) {
		width: 350px;
		height: 44px;
		
		&.expanded {
			max-width: 700px;
			height: 60px;
		}
	}
	
	@media (max-width: $br-mobile) {
		width: 280px;
		height: 40px;
		padding: 6px 6px 6px 16px;
		
		&.expanded {
			max-width: 600px;
			height: 56px;
		}
	}
}

// Content visibility classes
.hidden {
	opacity: 0;
	pointer-events: none;
	transform: translateY(4px);
}

// Compact content
.compact-content {
	display: flex;
	align-items: center;
	height: 100%;
	transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
	
	.compact-text {
		flex: 1;
		font-size: 14px;
		color: var(--neutral-600);
		font-weight: 500;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
}

.search-button-compact {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 32px;
	height: 32px;
	border-radius: 50%;
	background: var(--primary-500);
	border: none;
	cursor: pointer;
	transition: background-color 0.2s ease;
	flex-shrink: 0;
	margin-left: 12px;
	
	&:hover {
		background: var(--primary-600);
	}
	
	:deep(svg) {
		color: var(--white);
	}
	
	@media (max-width: $br-tablet) {
		width: 28px;
		height: 28px;
	}
	
	@media (max-width: $br-mobile) {
		width: 24px;
		height: 24px;
	}
}

// Expanded content
.expanded-content {
	height: 100%;
	transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94) 0.15s; // Slight delay for smoother appearance
	
	.search-sections {
		display: flex;
		align-items: center;
		height: 100%;
		
		@media (max-width: $br-mobile) {
			flex-wrap: wrap;
		}
	}
}

.search-section {
	display: flex;
	flex-direction: column;
	justify-content: center;
	padding: 8px 16px;
	cursor: pointer;
	border-radius: 32px;
	transition: background-color 0.2s ease;
	min-width: 0;
	flex: 1;
	position: relative;
	height: 100%;
	
	&:hover {
		background-color: var(--neutral-100);
	}
	
	&:first-child {
		flex: 1.2;
	}
	
	&.guests-section {
		padding-right: 120px;
		
		@media (max-width: $br-tablet) {
			padding-right: 100px;
		}
		
		@media (max-width: $br-mobile) {
			padding-right: 80px;
		}
	}
	
	@media (max-width: $br-tablet) {
		padding: 6px 12px;
		border-radius: 24px;
	}
	
	@media (max-width: $br-mobile) {
		padding: 4px 8px;
		border-radius: 20px;
	}
}

.search-label {
	font-size: 12px;
	font-weight: 600;
	color: var(--neutral-900);
	margin-bottom: 2px;
	white-space: nowrap;
	
	@media (max-width: $br-mobile) {
		font-size: 11px;
	}
}

.search-value {
	font-size: 14px;
	color: var(--neutral-400);
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	
	@media (max-width: $br-tablet) {
		font-size: 13px;
	}
	
	@media (max-width: $br-mobile) {
		font-size: 12px;
	}
}

.search-divider {
	width: 1px;
	height: 32px;
	background-color: var(--neutral-300);
	margin: 0 4px;
	
	@media (max-width: $br-tablet) {
		height: 28px;
		margin: 0 2px;
	}
	
	@media (max-width: $br-mobile) {
		height: 24px;
		margin: 0 1px;
	}
}

.search-button-expanded {
	position: absolute;
	right: 8px;
	top: 50%;
	transform: translateY(-50%);
	border: none;
	display: flex;
	align-items: center;
	justify-content: center;
	cursor: pointer;
	transition: all 0.2s ease;
	font-weight: 600;
	gap: 8px;
	
	min-width: 100px;
	height: 48px;
	border-radius: 24px;
	padding: 0 20px;
	background: var(--primary-500);
	
	&:hover {
		background: var(--primary-600);
	}
	
	:deep(svg) {
		color: white;
		flex-shrink: 0;
	}
	
	span {
		color: white;
		font-weight: 600;
		font-size: 16px;
	}
	
	@media (max-width: $br-tablet) {
		min-width: 90px;
		height: 44px;
		padding: 0 16px;
		
		span {
			font-size: 14px;
		}
	}
	
	@media (max-width: $br-mobile) {
		min-width: 70px;
		height: 40px;
		padding: 0 12px;
		
		span {
			font-size: 12px;
		}
	}
}

// Backdrop
.search-backdrop {
	position: fixed;
	width: 100dvw;
	height: calc(100dvh - 80px);
	left: 0;
	top: 80px;
	background: rgba(0, 0, 0, 0.2);
	z-index: 0;
	// backdrop-filter: blur(2px);
	animation: backdropFadeIn 0.3s ease-out;
	cursor: pointer;

}

@keyframes backdropFadeIn {
	from {
		opacity: 0;
		backdrop-filter: blur(0px);
	}
	to {
		opacity: 1;
		backdrop-filter: blur(2px);
	}
}

// Burger Menu Container
.burger-menu-container {
	position: relative;
	z-index: 1003;
	pointer-events: auto; // Restore pointer events for burger menu
}

// Burger Menu Button
.burger-menu-button {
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
	position: relative;
	
	&:hover {
		background-color: var(--neutral-200);
	}
	
	:deep(svg) {
		color: var(--neutral-700);
		transition: all 0.2s ease;
	}
	
	@media (max-width: $br-mobile) {
		width: 36px;
		height: 36px;
		padding: 6px;
	}
}

// Mobile Menu
.mobile-menu {
	position: absolute;
	top: calc(100% + 8px);
	right: 0;
	background: var(--white);
	border-radius: 16px;
	box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
	border: 1px solid var(--neutral-200);
	min-width: 240px;
	max-height: 80vh;
	overflow: hidden;
	// padding: 8px;
	transform: translateY(-8px);
	opacity: 0;
	animation: slideIn 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
	z-index: 1002;
	
	@media (max-width: $br-mobile) {
		min-width: 200px;
		right: -8px;
	}
}

@keyframes slideIn {
	from {
		opacity: 0;
		transform: translateY(-8px);
	}
	to {
		opacity: 1;
		transform: translateY(0);
	}
}

.dropdown-item {
	display: flex;
	align-items: center;
	gap: 12px;
	padding:16px;
	border-radius: 12px;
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
		flex-shrink: 0;
	}
	
	span {
		color: inherit;
		font-weight: 500;
	}
	
	@media (max-width: $br-mobile) {
		padding: 14px 16px;
		font-size: 15px;
	}
}

.dropdown-divider {
	height: 1px;
	background: var(--neutral-200);
	// margin: 8px 0;
}
</style>