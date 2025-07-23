import Stripe from 'stripe'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const stripe = new Stripe(config.stripeSecretKey, {
    apiVersion: '2025-06-30.basil'
  })

  try {
    const body = await readBody(event)
    const { paymentIntentId } = body

    if (!paymentIntentId) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Payment Intent ID is required'
      })
    }

    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId)

    return {
      status: paymentIntent.status,
      paymentIntent
    }
  } catch (error: any) {
    console.error('Stripe Payment confirmation failed:', error)
    throw createError({
      statusCode: 500,
      statusMessage: error.message || 'Failed to confirm payment'
    })
  }
})