// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
	compatibilityDate: '2024-11-01',
	future: {
		compatibilityVersion: 4,
	},
	srcDir: 'app/',
	devtools: { enabled: false },
	modules: [
		'@nuxt/icon',
		'@vueuse/nuxt',
		'@nuxt/image',
		'@pinia/nuxt',
		'@vueuse/motion/nuxt',
		'nuxt-mapbox',
		'@nuxtjs/supabase',
	],

	supabase: {
		// Disable automatic redirects for now
		redirectOptions: {
			login: '/login',
			callback: '/dashboard',
			exclude: ['/', '/login', '/signup', '/forgot-password', '/reset-password', '/stays', '/stays/**', '/flights', '/cars', '/experiences', '/hotel/**', '/checkout', '/confirmation', '/confirmation/**', '/confirming', '/date', '/logo-demo', '/[...slug]'],
		},
	},
	// Mapbox configuration
	mapbox: {
		accessToken:
			process.env.MAPBOX_ACCESS_TOKEN ||
			'MAPBOX_TOKEN_REMOVED',
	},

	// Runtime configuration for API keys and environment variables
	runtimeConfig: {
		// Private keys (only available on server-side)
		liteApiKey: process.env.LITEAPI_API_KEY,
		liteApiBaseUrl: process.env.LITEAPI_BASE_URL || 'https://api.liteapi.travel/v3.0',
		stripeSecretKey: process.env.STRIPE_SECRET_KEY,

		// Public keys (exposed to client-side)
		public: {
			stripePublishableKey: process.env.NUXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
			supabaseUrl: process.env.SUPABASE_URL,
			supabaseKey: process.env.SUPABASE_KEY,
		},
	},

	app: {
		pageTransition: {
			name: 'page',
			mode: 'out-in',
		},
		layoutTransition: {
			name: 'layout',
			mode: 'out-in',
		},

		head: {
			link: [{ rel: 'icon', type: 'image/png', href: '/favicon-3.png' }],
		},
	},

	// Component auto-import configuration
	components: [
		{
			path: '~/components',
			pathPrefix: false,
		},
	],

	pinia: {
		storesDirs: ['./stores/**'],
	},
	css: [
		'~/assets/css/reset.css',
		'~/assets/css/colors.css',
		// '~/assets/css/breakpoints.scss',
		'~/assets/css/main.css',
		'~/assets/css/typography.css',
		'~/assets/css/layout.css',
		'~/assets/css/input.css',
		'~/assets/css/transition.css',
	],
	icon: {
		customCollections: [
			{
				prefix: 'illus',
				dir: './app/assets/illustrations',
			},
			{
				prefix: 'icons',
				dir: './app/assets/icons',
			},
			{
				prefix: 'main',
				dir: './app/assets/icons/main',
			},
			{
				prefix: 'airline',
				dir: './app/assets/icons/airlines',
			},
			{
				prefix: 'logo',
				dir: './app/assets/icons/logo',
			},
		],
	},

	vite: {
		css: {
			preprocessorOptions: {
				scss: {
					additionalData: '@use "~/assets/css/breakpoints.scss" as *;',
				},
			},
		},
	},

	ssr: true,

	experimental: {
		payloadExtraction: false, // Can help with hydration issues
		viewTransition: true,
	},

	router: {
		options: {
			scrollBehaviorType: 'smooth',
		},
	},
});
