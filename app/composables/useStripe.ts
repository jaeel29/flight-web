import { loadStripe, type Stripe, type StripeElements } from '@stripe/stripe-js'

interface PaymentData {
  amount: number
  currency?: string
  metadata?: Record<string, string>
}

interface PaymentResult {
  success: boolean
  paymentIntent?: any
  error?: string
}

export const useStripe = () => {
  const config = useRuntimeConfig()
  const stripe = ref<Stripe | null>(null)
  const elements = ref<StripeElements | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  // Initialize Stripe
  const initStripe = async () => {
    if (!stripe.value) {
      try {
        console.log('🔄 Initializing Stripe with key:', config.public.stripePublishableKey?.substring(0, 12) + '...')
        stripe.value = await loadStripe(config.public.stripePublishableKey)
        if (!stripe.value) {
          throw new Error('Failed to load Stripe')
        }
        console.log('✅ Stripe initialized successfully')
      } catch (err) {
        error.value = 'Failed to initialize Stripe'
        console.error('❌ Stripe initialization failed:', err)
      }
    }
    return stripe.value
  }

  // Create payment intent
  const createPaymentIntent = async (paymentData: PaymentData) => {
    isLoading.value = true
    error.value = null

    try {
      console.log('🔄 Creating payment intent for amount:', paymentData.amount)
      const data = await $fetch('/api/stripe/create-payment-intent', {
        method: 'POST',
        body: paymentData
      })

      console.log('✅ Payment intent created:', data.paymentIntentId)
      return data
    } catch (err: any) {
      console.error('❌ Failed to create payment intent:', err)
      error.value = err.data?.message || 'Failed to create payment intent'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  // Process payment
  const processPayment = async (
    clientSecret: string,
    confirmationData: any = {}
  ): Promise<PaymentResult> => {
    if (!stripe.value) {
      await initStripe()
    }

    if (!stripe.value) {
      return { success: false, error: 'Stripe not initialized' }
    }

    isLoading.value = true
    error.value = null

    try {
      console.log('🔄 Processing payment...')
      const result = await stripe.value.confirmPayment({
        clientSecret,
        confirmParams: {
          return_url: `${window.location.origin}/payment/success`,
          ...confirmationData
        },
        redirect: 'if_required'
      })

      if (result.error) {
        console.error('❌ Payment failed:', result.error.message)
        error.value = result.error.message || 'Payment failed'
        return { success: false, error: error.value }
      }

      console.log('✅ Payment successful:', result.paymentIntent?.id)
      return { success: true, paymentIntent: result.paymentIntent }
    } catch (err: any) {
      console.error('❌ Payment processing failed:', err)
      error.value = err.message || 'Payment processing failed'
      return { success: false, error: error.value }
    } finally {
      isLoading.value = false
    }
  }

  // Create Elements instance
  const createElements = (options: any = {}) => {
    if (!stripe.value) {
      throw new Error('Stripe not initialized')
    }

    elements.value = stripe.value.elements({
      appearance: {
        theme: 'stripe',
        ...options.appearance
      },
      ...options
    })

    return elements.value
  }

  return {
    stripe: readonly(stripe),
    elements: readonly(elements),
    isLoading: readonly(isLoading),
    error: readonly(error),
    initStripe,
    createPaymentIntent,
    processPayment,
    createElements
  }
}