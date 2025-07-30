# 🌍 Travel Booking Platform

A modern **Nuxt 4** travel booking platform with hotel search and booking capabilities. Integrates with **LiteAPI** for hotel data, **Supabase** for authentication, and **Stripe** for payments.

## ⭐ Project Rating: 8.2/10

This project demonstrates **senior-level architecture** with excellent code organization and modern technology integration.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- Yarn package manager
- API keys for LiteAPI, Supabase, Stripe, and Mapbox

### Installation

```bash
# Install dependencies
yarn install

# Set up environment variables (see docs/LITEAPI_INTEGRATION.md & docs/STRIPE_SETUP.md)
cp .env.example .env
# Fill in your API keys

# Start development server
yarn dev
```

### Development Server

Start the development server on `http://localhost:3000` (may auto-increment to 3001):

```bash
yarn dev
```

## 🏗️ Architecture

- **Framework**: Nuxt 4 with Vue 3 + TypeScript
- **State Management**: Pinia with persistence
- **Styling**: SCSS with custom breakpoints
- **Testing**: Playwright E2E testing
- **API Integration**: Feature-organized composables

## 🔧 Key Features

- ✅ **Hotel Search & Booking** - Worldwide hotel discovery
- ✅ **Payment Processing** - Secure Stripe integration  
- ✅ **User Authentication** - Supabase auth & database
- ✅ **Responsive Design** - Mobile-first approach
- ✅ **E2E Testing** - Comprehensive Playwright coverage
- ✅ **Performance Optimized** - Smart caching & lazy loading

## 📚 Documentation

**Comprehensive documentation available in [`/docs`](./docs/):**

- 📊 **[Project Rating](./docs/PROJECT_RATING.md)** - Architecture analysis & recommendations
- 🏗️ **[LiteAPI Integration](./docs/LITEAPI_INTEGRATION.md)** - Complete hotel booking API setup & integration
- 💳 **[Stripe Setup](./docs/STRIPE_SETUP.md)** - Payment processing setup
- 📈 **[Data Flow Analysis](./docs/DATA_FETCHING_FLOW.md)** - Performance monitoring & optimization
- 🧪 **[Testing Guide](./playwright/PLAYWRIGHT_TESTING.md)** - E2E testing documentation

## 🛠️ Scripts

```bash
# Development
yarn dev          # Start dev server
yarn build        # Build for production  
yarn preview      # Preview production build

# Testing (via Playwright)
# See playwright/ directory for E2E tests
```

## 🌟 Technology Stack

### **Core**
- **Nuxt 4** - Vue.js framework with SSR/SSG
- **Vue 3** - Composition API + TypeScript
- **Pinia** - State management

### **Integrations**
- **LiteAPI** - Hotel booking & search
- **Supabase** - Authentication & database
- **Stripe** - Payment processing
- **Mapbox** - Maps & location services

### **Development**
- **TypeScript** - Type safety
- **Playwright** - E2E testing
- **SCSS** - Advanced styling
- **ESLint/Prettier** - Code quality

## 📁 Project Structure

```
app/                        # Nuxt 4 source directory
├── composables/liteapi/    # Feature-organized API logic
├── components/             # Reusable Vue components
├── pages/                  # File-based routing
├── types/liteAPI/          # Comprehensive type definitions
└── stores/                 # Pinia state management

docs/                       # Documentation
playwright/                 # E2E tests & screenshots
server/api/liteapi/         # API routes organized by feature
```

## 🎯 Getting Started Guide

1. **Setup Environment**: Follow setup guides in `/docs`
2. **Understand Architecture**: Read the project rating analysis
3. **Run Development**: `yarn dev` to start coding
4. **Test Changes**: Use Playwright for E2E validation

## 🔗 External Resources

- **[Nuxt 4 Docs](https://nuxt.com)** - Framework documentation
- **[LiteAPI Docs](https://docs.liteapi.travel)** - Hotel booking API
- **[Stripe Docs](https://stripe.com/docs)** - Payment processing
- **[Supabase Docs](https://supabase.com/docs)** - Auth & database

---

**For detailed setup instructions and architectural insights, see the [`/docs`](./docs/) directory.**