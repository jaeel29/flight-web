import Stripe from 'stripe'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const stripe = new Stripe(config.stripeSecretKey, {
    apiVersion: '2025-06-30.basil'
  })

  try {
    const body = await readBody(event)
    const { amount, currency = 'usd', metadata = {} } = body

    console.log('💰 Creating payment intent:', { amount, currency, metadata })

    if (!amount || amount < 50) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Invalid amount. Minimum is $0.50'
      })
    }

    // Create payment intent with multiple fallback strategies
    let paymentIntent
    
    // First, try with explicit payment method types that are commonly available
    const commonPaymentMethods = ['card']
    
    // Add additional methods based on currency
    if (currency === 'usd') {
      commonPaymentMethods.push('link')  // Stripe Link works well with USD
    }
    
    try {
      console.log('🔄 Trying with payment methods:', commonPaymentMethods)
      
      paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency,
        metadata,
        payment_method_types: commonPaymentMethods,
      })
      
      console.log('✅ Payment intent created successfully with methods:', commonPaymentMethods)
      
    } catch (specificMethodsError: any) {
      console.warn('Specific payment methods failed, falling back to card-only:', specificMethodsError.message)
      
      // Final fallback to just cards
      paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency,
        metadata,
        payment_method_types: ['card'],
      })
      
      console.log('✅ Payment intent created with card-only fallback')
    }

    return {
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id
    }
  } catch (error: any) {
    console.error('Stripe Payment Intent creation failed:', error)
    throw createError({
      statusCode: 500,
      statusMessage: error.message || 'Failed to create payment intent'
    })
  }
})