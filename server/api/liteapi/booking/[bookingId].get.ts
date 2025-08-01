import type { RetrieveBookingResponse } from "~/types/liteAPI/booking/retrieve-booking"

export default defineEventHandler(async (event) => {
  try {
    const config = useRuntimeConfig()
    
    // Extract bookingId from route parameters
    const bookingId = getRouterParam(event, 'bookingId')

    console.log('🚀 Retrieve Booking API started')
    console.log('📊 Config available:', { hasLiteApiKey: !!config.liteApiKey })
    console.log('🔍 Retrieve Booking API called with bookingId:', bookingId)

    // Validate API key configuration
    if (!config.liteApiKey) {
      console.error('❌ LiteAPI key not configured')
      throw createError({
        statusCode: 500,
        statusMessage: 'LiteAPI key not configured'
      })
    }

    // Validate required fields
    if (!bookingId) {
      console.error('❌ Missing required field: bookingId')
      throw createError({
        statusCode: 400,
        statusMessage: 'Missing required field: bookingId'
      })
    }

    console.log('🔄 Retrieving booking from LiteAPI:', {
      bookingId: bookingId
    })

    console.log('🚀 Sending request to LiteAPI retrieve booking endpoint')
    console.log('🔑 API Key (first 10 chars):', config.liteApiKey ? config.liteApiKey.substring(0, 10) : 'NOT_CONFIGURED')
    console.log('🌐 API URL:', `https://book.liteapi.travel/v3.0/bookings/${bookingId}`)

    console.log('📡 Making request to LiteAPI...')

    const response: any = await $fetch(`https://book.liteapi.travel/v3.0/bookings/${bookingId}`, {
      method: 'GET',
      headers: {
        'X-API-Key': config.liteApiKey,
        'Content-Type': 'application/json'
      }
    }).catch((fetchError) => {
      console.error('❌ $fetch error:', fetchError)
      throw fetchError
    })

    console.log('✅ Booking retrieved successfully:', {
      bookingId: response.data?.bookingId,
      status: response.data?.status,
      hotelId: response.data?.hotelId,
      price: response.data?.price,
      currency: response.data?.currency
    })

    // Return response matching RetrieveBookingResponse interface
    return {
      data: {
        // Core booking identifiers (most important)
        bookingId: response.data.bookingId,
        clientReference: response.data.clientReference,
        supplierBookingId: response.data.supplierBookingId,
        supplierBookingName: response.data.supplierBookingName,
        prebookId: response.data.prebookId,

        // Supplier and status information (high importance)
        supplier: response.data.supplier,
        supplierId: response.data.supplierId,
        status: response.data.status,
        hotelConfirmationCode: response.data.hotelConfirmationCode,

        // Booking dates (high importance)
        checkin: response.data.checkin,
        checkout: response.data.checkout,

        // Hotel and guest information (high importance)
        hotel: response.data.hotel,
        holder: response.data.holder,

        // Timestamps (medium importance)
        createdAt: response.data.createdAt,
        updatedAt: response.data.updatedAt,
        cancelledAt: response.data.cancelledAt,
        refundedAt: response.data.refundedAt,
        paymentScheduledAt: response.data.paymentScheduledAt,

        // Policies and terms (medium importance)
        cancellationPolicies: response.data.cancellationPolicies,
        specialRemarks: response.data.specialRemarks,
        optionalFees: response.data.optionalFees,
        mandatoryFees: response.data.mandatoryFees,
        knowBeforeYouGo: response.data.knowBeforeYouGo,

        // Pricing information (high importance)
        price: response.data.price,
        commission: response.data.commission,
        addonsTotalAmount: response.data.addonsTotalAmount,
        currency: response.data.currency,
        sellingPrice: response.data.sellingPrice,
        exchangeRate: response.data.exchangeRate,
        exchangeRateUsd: response.data.exchangeRateUsd,

        // Additional pricing details (medium importance)
        distributorCommission: response.data.distributorCommission,
        distributorPrice: response.data.distributorPrice,
        apiCommission: response.data.apiCommission,
        clientCommission: response.data.clientCommission,
        processingFee: response.data.processingFee,
        amountRefunded: response.data.amountRefunded,
        refundType: response.data.refundType,

        // Add-ons and vouchers (medium importance)
        voucherCode: response.data.voucherCode,
        voucherTotalAmount: response.data.voucherTotalAmount,
        addons: response.data.addons,
        addonsRedemptions: response.data.addonsRedemptions,
        voucherId: response.data.voucherId,
        voucherTransationId: response.data.voucherTransationId,

        // Guest and user information (medium importance)
        guestId: response.data.guestId,
        loyaltyGuestId: response.data.loyaltyGuestId,
        userId: response.data.userId,
        nationality: response.data.nationality,
        holderTitle: response.data.holderTitle,

        // Booking details (medium importance)
        firstName: response.data.firstName,
        lastName: response.data.lastName,
        email: response.data.email,
        adults: response.data.adults,
        children: response.data.children,
        childrenCount: response.data.childrenCount,

        // Payment information (medium importance)
        paymentStatus: response.data.paymentStatus,
        paymentTransactionId: response.data.paymentTransactionId,

        // Cancellation and refund details (medium importance)
        tag: response.data.tag,
        lastFreeCancellationDate: response.data.lastFreeCancellationDate,

        // System and operational fields (lower importance)
        trackingId: response.data.trackingId,
        remarks: response.data.remarks,
        hotelId: response.data.hotelId,
        hotelName: response.data.hotelName,
        sandbox: response.data.sandbox,
        rebookFrom: response.data.rebookFrom,
        agentId: response.data.agentId,
        cancelledBy: response.data.cancelledBy
      }
    } as RetrieveBookingResponse

  } catch (error: any) {
    console.error('❌ Booking retrieval failed:', error)
    console.error('🔍 Error details:', {
      status: error.status,
      statusCode: error.statusCode,
      statusMessage: error.statusMessage,
      message: error.message,
      data: error.data
    })

    // Handle different types of errors
    if (error.data) {
      // LiteAPI error
      const apiError = error.data
      console.error('📋 LiteAPI error response:', apiError)
      console.error('🔍 Full error details:', JSON.stringify(error, null, 2))

      // Extract meaningful error message
      let errorMessage = 'Failed to retrieve booking'
      if (apiError.message) {
        errorMessage = apiError.message
      } else if (apiError.error) {
        errorMessage = apiError.error
      } else if (typeof apiError === 'string') {
        errorMessage = apiError
      }

      throw createError({
        statusCode: error.status || 400,
        statusMessage: errorMessage
      })
    } else if (error.statusCode) {
      // Re-throw validation errors
      throw error
    } else {
      // Generic error
      console.error('🔍 Generic error details:', JSON.stringify(error, null, 2))
      throw createError({
        statusCode: 500,
        statusMessage: error.message || 'Internal server error during booking retrieval'
      })
    }
  }
})