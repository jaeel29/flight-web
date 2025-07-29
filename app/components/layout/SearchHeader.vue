<template>
	<header class="search-header">
		<div class="search-header-content">
			<nav class="search-nav">
				<!-- Logo -->
				<NuxtLink to="/" class="logo-link">
					<Icon name="main:logo" size="36" mode="svg" />
				</NuxtLink>

				<!-- Search Bar Container (takes remaining width) -->
				<div class="search-bar-container">
					<!-- Compact/Expanded Search Bar -->
					<div :class="['search-bar', { expanded: isExpanded }]" @click="expandSearch">
						<!-- Compact View -->
						<div v-if="!isExpanded" class="compact-search">
							<div class="compact-content">
								<span class="compact-text">{{ compactSearchText }}</span>
							</div>
							<button class="search-button-compact">
								<Icon name="lucide:search" size="16" />
							</button>
						</div>

						<!-- Expanded View -->
						<div v-else class="expanded-search" @click.stop>
							<div class="search-section destination-section">
								<label class="search-label">Where</label>
								<div class="search-value">{{ destination || 'Search destinations' }}</div>
							</div>
							
							<div class="search-divider"></div>
							
							<div class="search-section checkin-section">
								<label class="search-label">Check in</label>
								<div class="search-value">{{ formatDate(checkin) || 'Add dates' }}</div>
							</div>
							
							<div class="search-divider"></div>
							
							<div class="search-section checkout-section">
								<label class="search-label">Check out</label>
								<div class="search-value">{{ formatDate(checkout) || 'Add dates' }}</div>
							</div>
							
							<div class="search-divider"></div>
							
							<div class="search-section guests-section">
								<label class="search-label">Who</label>
								<div class="search-value">{{ guestsText || 'Add guests' }}</div>
								<button class="search-button expanded-button">
									<Icon name="lucide:search" size="16" />
									<span>Search</span>
								</button>
							</div>
						</div>
					</div>
				</div>

				<!-- Burger Menu Button -->
				<div class="burger-menu-container">
					<button @click="toggleMobileMenu" class="burger-menu-button" :class="{ 'menu-open': mobileMenuOpen }">
						<Icon v-if="!mobileMenuOpen" name="lucide:menu" size="20" />
						<Icon v-else name="lucide:x" size="20" />
					</button>
					
					<!-- Mobile Menu -->
					<div v-if="mobileMenuOpen" class="mobile-menu" @click.stop>
						<!-- Theme Toggle -->
						<div class="dropdown-item" @click="toggleTheme">
							<Icon v-if="theme === 'dark'" name="lucide:sun" size="20" />
							<Icon v-else name="lucide:moon" size="20" />
							<span>{{ theme === 'dark' ? 'Light Mode' : 'Dark Mode' }}</span>
						</div>

						<!-- User Section -->
						<template v-if="user">
							<div class="dropdown-divider"></div>
							
							<NuxtLink to="/me/profile" class="dropdown-item" @click="closeMobileMenu">
								<Icon name="lucide:user-round" size="20" />
								<span>Profile</span>
							</NuxtLink>
							
							<NuxtLink to="/me/bookings" class="dropdown-item" @click="closeMobileMenu">
								<Icon name="lucide:calendar-check-2" size="20" />
								<span>My Bookings</span>
							</NuxtLink>
							
							<NuxtLink to="/me/wishlist" class="dropdown-item" @click="closeMobileMenu">
								<Icon name="lucide:file-heart" size="20" />
								<span>Wishlist</span>
							</NuxtLink>
							
							<div class="dropdown-divider"></div>
							
							<button class="dropdown-item logout-item" @click="handleSignOut">
								<Icon name="lucide:log-out" size="18" />
								<span>Sign Out</span>
							</button>
						</template>

						<template v-else>
							<div class="dropdown-divider"></div>
							
							<div class="dropdown-item" @click="navigateTo('/login')">
								<Icon name="lucide:user" size="20" />
								<span>Sign In</span>
							</div>
						</template>
					</div>
				</div>
			</nav>
		</div>


		<!-- Backdrop for expanded state -->
		<div v-if="isExpanded" class="search-backdrop" @click="collapseSearch"></div>
	</header>
</template>

<script setup lang="ts">
import { useTheme } from '~/composables/useTheme';
import { navigateTo } from 'nuxt/app';

const { theme, toggleTheme } = useTheme();
const { signOut } = useAuth();
const user = useSupabaseUser();
const route = useRoute();

const mobileMenuOpen = ref(false);
const isExpanded = ref(false);

// Mock data for now - will be replaced with actual search params
const destination = ref('');
const checkin = ref('');
const checkout = ref('');
const adults = ref(2);
const children = ref(0);

// Extract search params from route query for display
const initializeFromRoute = () => {
	const query = route.query;
	destination.value = (query.destination || query.city || '') as string;
	checkin.value = query.checkin as string || '';
	checkout.value = query.checkout as string || '';
	adults.value = parseInt(query.adults as string) || 2;
	children.value = parseInt(query.children as string) || 0;
};

// Format date for display
const formatDate = (dateString: string) => {
	if (!dateString) return '';
	const date = new Date(dateString);
	return date.toLocaleDateString('en-US', { 
		month: 'short', 
		day: 'numeric' 
	});
};

// Generate guests text
const guestsText = computed(() => {
	if (!adults.value && !children.value) return '';
	
	let text = '';
	if (adults.value) {
		text += `${adults.value} adult${adults.value > 1 ? 's' : ''}`;
	}
	if (children.value) {
		if (text) text += ', ';
		text += `${children.value} child${children.value > 1 ? 'ren' : ''}`;
	}
	return text || 'Add guests';
});

// Generate compact search text
const compactSearchText = computed(() => {
	const parts = [];
	
	if (destination.value) {
		parts.push(destination.value);
	}
	
	if (checkin.value && checkout.value) {
		const checkinDate = formatDate(checkin.value);
		const checkoutDate = formatDate(checkout.value);
		if (checkinDate && checkoutDate) {
			parts.push(`${checkinDate} - ${checkoutDate}`);
		}
	}
	
	if (adults.value || children.value) {
		let guestCount = adults.value;
		if (children.value) guestCount += children.value;
		parts.push(`${guestCount} guest${guestCount > 1 ? 's' : ''}`);
	}
	
	return parts.length > 0 ? parts.join(' • ') : 'Start your search';
});

// Mobile menu functions
const toggleMobileMenu = () => {
	mobileMenuOpen.value = !mobileMenuOpen.value;
	console.log('Toggle mobile menu:', mobileMenuOpen.value);
};

const closeMobileMenu = () => {
	console.log('Closing mobile menu');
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

// Initialize on mount
onMounted(() => {
	initializeFromRoute();
});

// Watch for route changes
watch(() => route.query, () => {
	initializeFromRoute();
}, { deep: true });
</script>

<style scoped lang="scss">
.search-header {
	position: sticky;
	top: 0;
	z-index: 1001;
	background: var(--white);
	border-bottom: 1px solid var(--neutral-200);
	padding: 16px 24px;
	
	@media (max-width: $br-tablet) {
		padding: 12px 20px;
	}
	
	@media (max-width: $br-mobile) {
		padding: 12px 16px;
	}
}

.search-header-content {
	max-width: 1200px;
	margin: 0 auto;
	width: 100%;
}

.search-nav {
	display: flex;
	align-items: center;
	gap: 24px;
	
	@media (max-width: $br-tablet) {
		gap: 16px;
	}
}

.logo-link {
	flex-shrink: 0;
}

// Search bar container - takes remaining width
.search-bar-container {
	flex: 1;
	display: flex;
	justify-content: center;
	position: relative;
}

.search-bar {
	width: 100%;
	max-width: 600px;
	transition: all 0.3s ease;
	
	// Compact state (default)
	&:not(.expanded) {
		width: 100%;
		max-width: 600px;
		
		@media (max-width: $br-desktop) {
			max-width: 500px;
		}
		
		@media (max-width: $br-tablet) {
			max-width: 400px;
		}
		
		@media (max-width: $br-mobile) {
			max-width: 300px;
		}
	}
	
	// Expanded state
	&.expanded {
		width: 800px;
		z-index: 1002;
		position: absolute;
		top: calc(50% + 24px);
		left: 50%;
		transform: translateX(-50%);
		
		@media (max-width: $br-desktop) {
			width: 680px;
		}
		
		@media (max-width: $br-tablet) {
			width: 90vw;
			max-width: 680px;
			left: 0;
			transform: none;
			top: calc(50% + 6px);
		}
		
		@media (max-width: $br-mobile) {
			width: 95vw;
			max-width: 520px;
			top: calc(50% + 4px);
		}
	}
}

// Compact Search Styles
.compact-search {
	display: flex;
	align-items: center;
	background: var(--white);
	border: 1px solid var(--neutral-300);
	border-radius: 40px;
	padding: 8px 8px 8px 16px;
	box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
	transition: all 0.2s ease;
	cursor: pointer;
	
	&:hover {
		box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
		border-color: var(--neutral-400);
	}
	
	.compact-content {
		flex: 1;
		min-width: 0; /* Allow flex item to shrink below content size */
		
		.compact-text {
			font-size: 14px;
			color: var(--neutral-700);
			font-weight: 500;
			white-space: nowrap;
			overflow: hidden;
			text-overflow: ellipsis;
			width: 100%;
			display: block;
			
			@media (max-width: $br-tablet) {
				font-size: 13px;
			}
			
			@media (max-width: $br-mobile) {
				font-size: 12px;
			}
		}
	}
	
	@media (max-width: $br-tablet) {
		padding: 10px 14px;
		border-radius: 32px;
	}
	
	@media (max-width: $br-mobile) {
		padding: 8px 12px;
		border-radius: 28px;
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
		color: white;
	}
	
	@media (max-width: $br-tablet) {
		width: 28px;
		height: 28px;
		margin-left: 10px;
	}
	
	@media (max-width: $br-mobile) {
		width: 24px;
		height: 24px;
		margin-left: 8px;
	}
}

// Expanded Search Styles
.expanded-search {
	display: flex;
	align-items: center;
	background: var(--white);
	border: 1px solid var(--neutral-300);
	border-radius: 40px;
	padding: 8px;
	box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
	
	@media (max-width: $br-tablet) {
		border-radius: 32px;
		padding: 6px;
	}
	
	@media (max-width: $br-mobile) {
		border-radius: 28px;
		padding: 4px;
	}
}

// Burger Menu Container
.burger-menu-container {
	position: relative;
	z-index: 1003;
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
	padding: 8px;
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
	padding: 12px 16px;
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
	margin: 8px 0;
}

// Search backdrop for expanded state
.search-backdrop {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background: rgba(0, 0, 0, 0.3);
	z-index: 1001;
	backdrop-filter: blur(4px);
}

.search-section {
	display: flex;
	flex-direction: column;
	padding: 12px 16px;
	cursor: pointer;
	border-radius: 32px;
	transition: background-color 0.2s ease;
	min-width: 0;
	flex: 1;
	
	&:hover {
		background-color: var(--neutral-100);
	}
	
	@media (max-width: $br-tablet) {
		padding: 10px 12px;
		border-radius: 24px;
	}
	
	@media (max-width: $br-mobile) {
		padding: 8px 10px;
		border-radius: 20px;
	}
}

.destination-section {
	flex: 1.2;
}

.checkin-section,
.checkout-section {
	flex: 1;
}

.guests-section {
	flex: 1;
	position: relative;
	display: flex;
	flex-direction: column;
	padding-right: 140px;
	
	@media (max-width: $br-tablet) {
		padding-right: 120px;
	}
	
	@media (max-width: $br-mobile) {
		padding-right: 100px;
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
	color: var(--neutral-600);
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

.search-button {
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
	
	// Default compact button (circular)
	width: 32px;
	height: 32px;
	border-radius: 50%;
	background: var(--primary-500);
	
	// Expanded button (pill-shaped with text)
	&.expanded-button {
		width: auto;
		min-width: 100px;
		height: 48px;
		border-radius: 24px;
		padding: 0 20px;
		gap: 8px;
		background: var(--primary-500);
		
		span {
			color: white;
			font-weight: 600;
			font-size: 15px;
		}
		
		@media (max-width: $br-tablet) {
			min-width: 90px;
			height: 44px;
			border-radius: 22px;
			padding: 0 18px;
			
			span {
				font-size: 14px;
			}
		}
		
		@media (max-width: $br-mobile) {
			min-width: 80px;
			height: 40px;
			border-radius: 20px;
			padding: 0 16px;
			
			span {
				font-size: 13px;
			}
		}
	}
	
	&:hover {
		background: var(--primary-600);
	}
	
	:deep(svg) {
		color: white;
		flex-shrink: 0;
	}
	
	@media (max-width: $br-tablet) {
		width: 28px;
		height: 28px;
		right: 6px;
	}
	
	@media (max-width: $br-mobile) {
		width: 24px;
		height: 24px;
		right: 4px;
	}
}

// Mobile responsive adjustments
@media (max-width: $br-mobile) {
	.search-section {
		min-width: 60px; // Ensure minimum width on mobile
	}
	
	.search-value {
		// Truncate text more aggressively on mobile
		max-width: 80px;
	}
}
</style>