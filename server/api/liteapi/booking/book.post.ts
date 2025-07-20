export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const config = useRuntimeConfig()

  try {
    // Validate required fields
    if (!body.prebookId) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Missing required field: prebookId'
      })
    }

    // Validate payment info (basic validation)
    if (!body.paymentInfo || !body.paymentInfo.amount) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Missing payment information'
      })
    }

    // Validate transaction ID if using TRANSACTION payment method
    if (body.paymentInfo.paymentMethod === 'TRANSACTION' && !body.paymentInfo.transactionId) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Missing transaction ID for TRANSACTION payment method'
      })
    }

    // Prepare request body for LiteAPI
    const requestBody: any = {
      prebookId: body.prebookId
    }

    // Add payment method if provided
    if (body.paymentInfo.paymentMethod) {
      requestBody.paymentMethod = body.paymentInfo.paymentMethod
    }

    // Add transaction ID if using TRANSACTION payment method
    if (body.paymentInfo.paymentMethod === 'TRANSACTION' && body.paymentInfo.transactionId) {
      requestBody.transactionId = body.paymentInfo.transactionId
    }

    console.log('🔄 Confirming booking with LiteAPI:', {
      prebookId: body.prebookId,
      amount: body.paymentInfo.amount,
      paymentMethod: body.paymentInfo.paymentMethod,
      transactionId: body.paymentInfo.transactionId
    })

    // Make request to LiteAPI book endpoint
    const response: any = await $fetch('https://api.liteapi.travel/v3.0/rates/book', {
      method: 'POST',
      headers: {
        'X-API-Key': config.liteApiKey,
        'Content-Type': 'application/json'
      },
      body: requestBody
    })

    console.log('✅ Booking confirmed successfully:', {
      bookingId: response.data?.bookingId,
      status: response.data?.status
    })

    // Generate a confirmation number (usually this would come from the API)
    const confirmationNumber = response.data?.confirmationNumber || 
                               `CONF-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`

    return {
      success: true,
      data: {
        bookingId: response.data.bookingId,
        confirmationNumber: confirmationNumber,
        status: response.data.status,
        bookingDetails: response.data.bookingDetails,
        cancellationPolicy: response.data.cancellationPolicy,
        contact: response.data.contact,
        checkIn: response.data.checkIn,
        checkOut: response.data.checkOut,
        guests: response.data.guests,
        totalAmount: response.data.totalAmount
      }
    }

  } catch (error: any) {
    console.error('❌ Booking confirmation failed:', error)

    // Handle different types of errors
    if (error.data) {
      // LiteAPI error
      const apiError = error.data
      
      // Handle specific booking errors
      if (apiError.code === 'PREBOOK_EXPIRED') {
        throw createError({
          statusCode: 400,
          statusMessage: 'Your booking session has expired. Please start over.'
        })
      } else if (apiError.code === 'INSUFFICIENT_AVAILABILITY') {
        throw createError({
          statusCode: 409,
          statusMessage: 'This room is no longer available. Please select a different room.'
        })
      } else if (apiError.code === 'PAYMENT_FAILED') {
        throw createError({
          statusCode: 402,
          statusMessage: 'Payment processing failed. Please check your payment details.'
        })
      } else {
        throw createError({
          statusCode: error.status || 500,
          statusMessage: apiError.message || 'Failed to confirm booking'
        })
      }
    } else if (error.statusCode) {
      // Re-throw validation errors
      throw error
    } else {
      // Generic error
      throw createError({
        statusCode: 500,
        statusMessage: 'Internal server error during booking confirmation'
      })
    }
  }
})