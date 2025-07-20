<template>
	<header class="header">
		<div class="header-content">
			<nav>
				<NuxtLink to="/">
					<Icon name="main:logo" size="36" mode="svg" />
				</NuxtLink>

				<!-- Desktop Tabs Section -->
				<!-- <div class="tabs desktop-tabs" ref="tabsContainer">
					<div class="tab-background" :style="backgroundStyle"></div>

					<NuxtLink to="/" :class="['tab', { active: isStaysActive }]" @click="updateBackground">
						<Icon name="icons:location" size="20" mode="svg" />
						Stays
					</NuxtLink>
					<NuxtLink to="/flights" :class="['tab', { active: isFlightsActive }]" @click="updateBackground">
						<Icon name="icons:plane" size="20" mode="svg" />
						Flights
					</NuxtLink>
					<NuxtLink to="/cars" :class="['tab', { active: isCarsActive }]" @click="updateBackground">
						<Icon name="icons:plane-2" size="20" mode="svg" />
						Cars
					</NuxtLink>
					<NuxtLink to="/experiences" :class="['tab', { active: isExperiencesActive }]" @click="updateBackground">
						<Icon name="icons:extras" size="20" mode="svg" />
						Experiences
					</NuxtLink>
				</div> -->

				<div class="ctas">
					<!-- Burger Menu Button (Mobile/Tablet) -->
					<!-- <div>
						<button
							v-if="!isMobileMenuOpen"
							class="burger-menu-btn"
							@click="toggleMobileMenu"
							:class="{ active: isMobileMenuOpen }"
						>
							<Icon name="lucide:menu" size="20" mode="svg" />
						</button>
						<button v-else class="burger-menu-btn" @click="toggleMobileMenu" :class="{ active: isMobileMenuOpen }">
							<Icon name="lucide:x" size="20" mode="svg" />
						</button>
					</div> -->

					<div :class="['theme', { 'theme-dark': theme === 'dark' }]" @click="toggleTheme">
						<Icon v-if="theme === 'dark'" name="icons:light-mode" size="20" mode="svg" />
						<Icon v-else name="icons:dark-mode" size="20" mode="svg" />
					</div>
				</div>
			</nav>

			<!-- Mobile Menu -->
			<!-- <div class="mobile-menu" :class="{ active: isMobileMenuOpen }">
				<div class="mobile-menu-content">
					<NuxtLink to="/" :class="['mobile-tab', { active: isStaysActive }]" @click="closeMobileMenu">
						<Icon name="icons:location" size="20" mode="svg" />
						Stays
					</NuxtLink>
					<NuxtLink to="/flights" :class="['mobile-tab', { active: isFlightsActive }]" @click="closeMobileMenu">
						<Icon name="icons:plane" size="20" mode="svg" />
						Flights
					</NuxtLink>
					<NuxtLink to="/cars" :class="['mobile-tab', { active: isCarsActive }]" @click="closeMobileMenu">
						<Icon name="icons:plane-2" size="20" mode="svg" />
						Cars
					</NuxtLink>
					<NuxtLink to="/experiences" :class="['mobile-tab', { active: isExperiencesActive }]" @click="closeMobileMenu">
						<Icon name="icons:extras" size="20" mode="svg" />
						Experiences
					</NuxtLink>
				</div>
			</div> -->
		</div>
	</header>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, nextTick, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useTheme } from '~/composables/useTheme';

const { theme, toggleTheme } = useTheme();
const route = useRoute();

// Template refs
const tabsContainer = ref<HTMLElement>();

// Mobile menu state
const isMobileMenuOpen = ref(false);

// Background styling
const backgroundStyle = ref({
	transform: 'translateX(0px)',
	width: '0px',
	opacity: '0',
});

// Check if flights tab should be active (for /flights routes only)
const isFlightsActive = computed(() => {
	return route.path === '/flights' || route.path.startsWith('/flights/');
});

// Check if stays tab should be active (for home page and stays-related routes)
const isStaysActive = computed(() => {
	return route.path === '/' || route.path.startsWith('/stays/') || route.path.startsWith('/hotel/');
});

// Check if cars tab should be active
const isCarsActive = computed(() => {
	return route.path.startsWith('/cars');
});

// Check if experiences tab should be active
const isExperiencesActive = computed(() => {
	return route.path.startsWith('/experiences');
});

// Mobile menu functions
const toggleMobileMenu = () => {
	isMobileMenuOpen.value = !isMobileMenuOpen.value;
};

const closeMobileMenu = () => {
	isMobileMenuOpen.value = false;
};

// Get active tab index
const getActiveTabIndex = () => {
	if (isStaysActive.value) return 0;
	if (isFlightsActive.value) return 1;
	if (isCarsActive.value) return 2;
	if (isExperiencesActive.value) return 3;
	return 0;
};

// Update background position
const updateBackground = () => {
	nextTick(() => {
		const container = tabsContainer.value;
		if (!container) return;

		const tabs = container.querySelectorAll('.tab');
		const activeIndex = getActiveTabIndex();
		const activeTab = tabs[activeIndex] as HTMLElement;

		if (!activeTab) return;

		const containerRect = container.getBoundingClientRect();
		const tabRect = activeTab.getBoundingClientRect();

		const translateX = tabRect.left - containerRect.left;
		const width = tabRect.width;

		backgroundStyle.value = {
			transform: `translateX(${translateX}px)`,
			width: `${width}px`,
			opacity: '1',
		};
	});
};

// Watch for route changes
watch(route, () => {
	updateBackground();
	closeMobileMenu(); // Close mobile menu on route change
});

// Initialize on mount
onMounted(() => {
	// Wait for DOM to be ready
	setTimeout(() => {
		updateBackground();
	}, 100);

	// Update on window resize
	window.addEventListener('resize', updateBackground);

	// Close mobile menu on resize to desktop
	window.addEventListener('resize', () => {
		if (window.innerWidth >= 768) {
			closeMobileMenu();
		}
	});
});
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

.desktop-tabs {
	display: flex;
	align-items: center;
	gap: 6px;
	position: relative;
}

/* Hide desktop tabs on tablet and mobile */
@media (max-width: 768px) {
	.desktop-tabs {
		display: none;
	}
}

.tab-background {
	position: absolute;
	top: 0;
	left: 0;
	height: 100%;
	background-color: var(--bg-surface);
	border-radius: 36px;
	box-shadow:
		0 4px 8px rgba(0, 0, 0, 0.06),
		0 2px 4px rgba(0, 0, 0, 0.04),
		0 1px 2px rgba(0, 0, 0, 0.04),
		0 0 0 1px var(--neutral-300),
		inset 0 -0.5px 0.5px rgba(0, 0, 0, 0.08);
	transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
	z-index: 1;
	pointer-events: none;
}

.tab {
	display: flex;
	align-items: center;
	gap: 8px;
	padding: 8px 12px;
	border-radius: 36px;
	border: none;
	background: transparent;
	cursor: pointer;
	font-size: 14px;
	font-weight: 500;
	letter-spacing: -0.14px;
	color: var(--body-color);
	transition: all 0.2s ease;
	white-space: nowrap;
	text-decoration: none;
	position: relative;
	z-index: 2;
	color: var(--black);
}

.tab:hover {
	background-color: var(--neutral-200);
}

.tab :deep(svg path) {
	stroke: var(--neutral-600);
	fill: transparent;
	transition: all 0.2s ease;
}

.tab.active {
	background-color: transparent;
	color: var(--primary-500);
}

.tab.active:hover {
	background-color: transparent;
}

.tab.active :deep(svg path),
.tab.active :deep(svg rect),
.tab.active :deep(svg circle) {
	stroke: var(--primary-500);
}

/* Dark theme overrides */
.theme-dark ~ .tabs,
:global(.dark) .tabs {
	background-color: var(--neutral-900);
	border-color: rgba(255, 255, 255, 0.1);
}

:global(.dark) .tab-background {
	background-color: var(--neutral-700);
}

.ctas {
	display: flex;
	align-items: center;
	gap: 6px;
}

.theme {
	display: flex;
	align-items: center;
	gap: 8px;
	padding: 8px 12px;
	border-radius: 40px;
	border: 1px solid var(--neutral-300);
	background-color: var(--neutral-100);
	cursor: pointer;
	font-size: 14px;
	letter-spacing: -0.14px;
}

.theme-dark {
	background-color: var(--neutral-900);
}

/* Burger Menu Button */
.burger-menu-btn {
	display: none;
	flex-direction: column;
	justify-content: center;
	align-items: center;
	gap: 3px;
	width: 40px;
	height: 40px;
	padding: 8px 12px;
	border-radius: 40px;
	border: 1px solid var(--neutral-300);
	background-color: var(--neutral-100);
	cursor: pointer;
	margin-right: 6px;
	transition: all 0.2s ease;
}

.burger-menu-btn:hover {
	background-color: var(--neutral-200);
}

@media (max-width: 768px) {
	.burger-menu-btn {
		display: flex;
	}
}

.burger-menu-btn span {
	display: block;
	width: 16px;
	height: 2px;
	background-color: var(--body-color);
	border-radius: 1px;
	transition: all 0.3s ease;
	transform-origin: center;
}

.burger-menu-btn.active span:nth-child(1) {
	transform: rotate(45deg) translate(4px, 4px);
}

.burger-menu-btn.active span:nth-child(2) {
	opacity: 0;
}

.burger-menu-btn.active span:nth-child(3) {
	transform: rotate(-45deg) translate(4px, -4px);
}

/* Mobile Menu */
.mobile-menu {
	position: absolute;
	top: calc(100% + 10px);
	left: 0;
	right: 0;
	background: var(--bg-surface);
	border-radius: 12px;
	transform: translateY(-10px);
	opacity: 0;
	visibility: hidden;
	transition: all 0.3s ease;
	z-index: 1000;

	box-shadow:
		0 4px 8px rgba(41, 41, 41, 0.06),
		0 2px 4px rgba(41, 41, 41, 0.04),
		0 1px 2px rgba(41, 41, 41, 0.04),
		0 0 0 1px rgba(41, 41, 41, 0.04),
		inset 0 -0.5px 0.5px rgba(41, 41, 41, 0.08);
}

.mobile-menu.active {
	transform: translateY(0);
	opacity: 1;
	visibility: visible;
}

.mobile-menu-content {
	padding: 12px;
}

.mobile-tab {
	display: flex;
	align-items: center;
	gap: 12px;
	padding: 12px;
	border-radius: 8px;
	text-decoration: none;
	color: var(--body-color);
	font-size: 16px;
	font-weight: 500;
	transition: all 0.2s ease;
	margin-bottom: 4px;
}

.mobile-tab:hover {
	background-color: var(--neutral-100);
}

.mobile-tab.active {
	background-color: var(--primary-50);
	color: var(--primary-500);
}

.mobile-tab.active :deep(svg path),
.mobile-tab.active :deep(svg rect),
.mobile-tab.active :deep(svg circle) {
	stroke: var(--primary-500);
}

.mobile-tab :deep(svg path) {
	stroke: var(--neutral-600);
	fill: transparent;
	transition: all 0.2s ease;
}

/* Dark theme for mobile menu */
:global(.dark) .mobile-menu {
	background: var(--neutral-800);
	border-color: var(--neutral-700);
}

:global(.dark) .mobile-tab {
	color: var(--neutral-100);
}

:global(.dark) .mobile-tab:hover {
	background-color: var(--neutral-700);
}

:global(.dark) .mobile-tab.active {
	background-color: var(--primary-900);
	color: var(--primary-400);
}

/* Dark theme for burger menu button */
.burger-menu-btn.theme-dark,
:global(.dark) .burger-menu-btn {
	background-color: var(--neutral-900);
	border-color: rgba(255, 255, 255, 0.1);
}

:global(.dark) .burger-menu-btn:hover {
	background-color: var(--neutral-800);
}

:global(.dark) .burger-menu-btn span {
	background-color: var(--neutral-100);
}

@media (max-width: 480px) {
	.header {
		padding: 0 12px;
	}

	.mobile-tab {
		font-size: 14px;
		padding: 10px;
	}
}
</style>
