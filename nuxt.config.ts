// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
	compatibilityDate: '2024-11-01',
	future: {
		compatibilityVersion: 4,
	},
	srcDir: 'app/',
	devtools: { enabled: false },
	modules: ['@nuxt/icon', '@vueuse/nuxt', '@nuxt/image', '@pinia/nuxt', '@vueuse/motion/nuxt', 'nuxt-mapbox'],

	// Mapbox configuration
	mapbox: {
		accessToken: process.env.MAPBOX_ACCESS_TOKEN || 'MAPBOX_TOKEN_REMOVED'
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
		}
	},

	app: {
		layoutTransition: { name: 'fade', mode: 'out-in' },
		pageTransition: { name: 'fade', mode: 'out-in' },
		// pageTransition: { name: 'fade', mode: 'out-in' },

		head: {
			link: [
				{ rel: 'preconnect', href: 'https://fonts.googleapis.com' },
				{ rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: 'anonymous' },
				{
					rel: 'stylesheet',
					href: 'https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&display=swap',
				},
			],
		},
	},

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
				additionalData: '@use "~/assets/css/breakpoints.scss" as *;'

			}
		  }
		}
	  },

	  ssr: true,

	  experimental: {
		payloadExtraction: false // Can help with hydration issues
	  },

	  router: {
		options: {
		  scrollBehaviorType: 'smooth'
		}
	  }



});

