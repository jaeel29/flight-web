export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const config = useRuntimeConfig()

  try {
    console.log('🔄 Book API started with body:', JSON.stringify(body, null, 2))

    // Validate API key configuration
    if (!config.liteApiKey) {
      throw createError({
        statusCode: 500,
        statusMessage: 'LiteAPI key not configured'
      })
    }

    // Validate required fields according to liteAPI book endpoint
    if (!body.prebookId) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Missing required field: prebookId'
      })
    }

    if (!body.holder || !body.holder.firstName || !body.holder.lastName || !body.holder.email) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Missing required holder information (firstName, lastName, email required)'
      })
    }

    if (!body.guests || !Array.isArray(body.guests) || body.guests.length === 0) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Missing required guests information (at least one guest required)'
      })
    }

    // Validate each guest has required information
    for (const guest of body.guests) {
      if (!guest.firstName || !guest.lastName) {
        throw createError({
          statusCode: 400,
          statusMessage: 'Each guest must have firstName and lastName'
        })
      }
    }

    // Validate payment information if provided
    if (body.paymentMethod === 'TRANSACTION' && !body.transactionId) {
      throw createError({
        statusCode: 400,
        statusMessage: 'transactionId is required when paymentMethod is TRANSACTION'
      })
    }

    // Prepare request body for LiteAPI according to documentation
    const requestBody: any = {
      prebookId: body.prebookId,
      holder: {
        firstName: body.holder.firstName,
        lastName: body.holder.lastName,
        email: body.holder.email,
        phone: body.holder.phone || ''
      },
      guests: body.guests.map((guest: any) => ({
        firstName: guest.firstName,
        lastName: guest.lastName,
        email: guest.email || body.holder.email, // Use holder email as fallback
        phone: guest.phone || body.holder.phone || '',
        occupancyNumber: guest.occupancyNumber || 1,
        remarks: guest.remarks || ''
      }))
    }

    // Add payment method if provided
    if (body.paymentMethod) {
      requestBody.paymentMethod = body.paymentMethod
    }

    // Add transaction ID if using TRANSACTION payment method
    if (body.paymentMethod === 'TRANSACTION' && body.transactionId) {
      requestBody.transactionId = body.transactionId
    }

    // Add any additional optional fields
    if (body.clientReference) {
      requestBody.clientReference = body.clientReference
    }

    if (body.remarks) {
      requestBody.remarks = body.remarks
    }

    console.log('🔄 Confirming booking with LiteAPI:', {
      prebookId: body.prebookId,
      holder: `${body.holder.firstName} ${body.holder.lastName}`,
      guestsCount: body.guests.length,
      paymentMethod: body.paymentMethod,
      hasTransactionId: !!body.transactionId
    })

    // Make request to LiteAPI book endpoint
    const response: any = await $fetch('https://book.liteapi.travel/v3.0/rates/book', {
      method: 'POST',
      headers: {
        'X-API-Key': config.liteApiKey,
        'Content-Type': 'application/json'
      },
      body: requestBody
    })

    console.log('✅ Booking confirmed successfully:', {
      bookingId: response.data?.bookingId,
      status: response.data?.status,
      hotelConfirmationCode: response.data?.hotelConfirmationCode,
      supplierBookingId: response.data?.supplierBookingId
    })

    // Generate a confirmation number if not provided by API
    const confirmationNumber = response.data?.hotelConfirmationCode ||
                               response.data?.clientReference ||
                               `CONF-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`

    // Return in the official LiteAPI BookResponse format
    return {
      data: {
        bookingId: response.data.bookingId,
        clientReference: response.data.clientReference || `BOOKING-${Date.now()}`,
        supplierBookingId: response.data.supplierBookingId,
        supplierBookingName: response.data.supplierBookingName,
        supplier: response.data.supplier || '',
        supplierId: response.data.supplierId || 0,
        status: response.data.status,
        hotelConfirmationCode: response.data.hotelConfirmationCode,

        // Booking dates and hotel
        checkin: response.data.checkin,
        checkout: response.data.checkout,
        hotel: response.data.hotel,

        // Room and guest information
        bookedRooms: response.data.bookedRooms,
        holder: response.data.holder,

        // Pricing information
        price: response.data.price,
        commission: response.data.commission,
        currency: response.data.currency,
        sellingPrice: response.data.sellingPrice,
        exchangeRate: response.data.exchangeRate || 1,
        exchangeRateUsd: response.data.exchangeRateUsd || 1,

        // Policies and cancellation
        cancellationPolicies: response.data.cancellationPolicies,
        tag: response.data.tag || '',
        lastFreeCancellationDate: response.data.lastFreeCancellationDate,

        // Add-ons and extras
        addonsTotalAmount: response.data.addonsTotalAmount || 0,
        addons: response.data.addons || [],

        // Tracking and references
        guestId: response.data.guestId || 0,
        trackingId: response.data.trackingId,
        prebookId: response.data.prebookId,
        apiCommission: response.data.apiCommission || 0,
        userId: response.data.userId || 0,

        // Additional details
        nationality: response.data.nationality || '',
        loyaltyGuestId: response.data.loyaltyGuestId || 0,
        remarks: response.data.remarks || '',

        // Status tracking
        createdAt: response.data.createdAt,
        updatedAt: response.data.updatedAt,
        cancelledAt: response.data.cancelledAt || null,
        refundedAt: response.data.refundedAt || null,
        cancelledBy: response.data.cancelledBy || null
      },
      guestLevel: response.guestLevel || 0,
      sandbox: response.sandbox || false
    }

  } catch (error: any) {
    console.error('❌ Booking confirmation failed:', error)

    // Handle different types of errors
    if (error.data) {
      // LiteAPI error
      const apiError = error.data

      // Handle specific booking errors according to liteAPI documentation
      if (apiError.code === 'PREBOOK_EXPIRED' || apiError.message?.includes('expired')) {
        throw createError({
          statusCode: 400,
          statusMessage: 'Your booking session has expired. Please start over.'
        })
      } else if (apiError.code === 'INSUFFICIENT_AVAILABILITY' || apiError.message?.includes('availability')) {
        throw createError({
          statusCode: 409,
          statusMessage: 'This room is no longer available. Please select a different room.'
        })
      } else if (apiError.code === 'PAYMENT_FAILED' || apiError.message?.includes('payment')) {
        throw createError({
          statusCode: 402,
          statusMessage: 'Payment processing failed. Please check your payment details.'
        })
      } else if (apiError.code === 'INVALID_PREBOOK_ID') {
        throw createError({
          statusCode: 400,
          statusMessage: 'Invalid prebook ID. Please try booking again.'
        })
      } else if (apiError.code === 'INVALID_GUEST_INFO') {
        throw createError({
          statusCode: 400,
          statusMessage: 'Invalid guest information provided. Please check all required fields.'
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