import type { PrebookResponse } from "~/types/liteAPI/booking/make/prebook"

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event)
    const config = useRuntimeConfig()

    console.log('🚀 Prebook API started')
    console.log('📊 Config available:', { hasLiteApiKey: !!config.liteApiKey })
    console.log('🔍 Prebook API called with body:', JSON.stringify(body, null, 2))

    // Validate API key configuration
    if (!config.liteApiKey) {
      console.error('❌ LiteAPI key not configured')
      throw createError({
        statusCode: 500,
        statusMessage: 'LiteAPI key not configured'
      })
    }

    // Validate required fields - only offerId is required according to LiteAPI docs
    if (!body.offerId) {
      console.error('❌ Missing required field:', { offerId: !!body.offerId })
      throw createError({
        statusCode: 400,
        statusMessage: 'Missing required field: offerId'
      })
    }

    // Prepare request body for LiteAPI - only offerId is required
    const requestBody: any = {
      offerId: body.offerId
    }

    // Add sessionId if provided (optional)
    if (body.sessionId) {
      requestBody.sessionId = body.sessionId
    }

    console.log('🔄 Creating prebook with LiteAPI:', {
      offerId: body.offerId,
      sessionId: body.sessionId || 'not provided'
    })

    console.log('🚀 Sending request to LiteAPI prebook endpoint')
    console.log('📋 Request body:', JSON.stringify(requestBody, null, 2))
    console.log('🔑 API Key (first 10 chars):', config.liteApiKey ? config.liteApiKey.substring(0, 10) : 'NOT_CONFIGURED')
    console.log('🌐 API URL:', 'https://book.liteapi.travel/v3.0/rates/prebook')

    // Make request to LiteAPI prebook endpoint
    console.log('📡 Making request to LiteAPI...')

    const response: any = await $fetch('https://book.liteapi.travel/v3.0/rates/prebook', {
      method: 'POST',
      headers: {
        'X-API-Key': config.liteApiKey,
        'Content-Type': 'application/json'
      },
      body: requestBody
    }).catch((fetchError) => {
      console.error('❌ $fetch error:', fetchError)
      throw fetchError
    })

    console.log('✅ Prebook created successfully:', {
      prebookId: response.data?.prebookId,
      hotelId: response.data?.hotelId,
      price: response.data?.price,
      currency: response.data?.currency
    })

    // Return response matching PrebookResponse interface
    return {
      data: {
        // Core booking identifiers
        prebookId: response.data.prebookId,
        offerId: response.data.offerId,
        hotelId: response.data.hotelId,

        // Currency and basic info
        currency: response.data.currency,
        termsAndConditions: response.data.termsAndConditions,

        // Room and rate information
        roomTypes: response.data.roomTypes,

        // Pricing information
        suggestedSellingPrice: response.data.suggestedSellingPrice,
        commission: response.data.commission,
        price: response.data.price,
        priceType: response.data.priceType,
        priceDifferencePercent: response.data.priceDifferencePercent,

        // Add-ons and vouchers
        addonsTotalAmount: response.data.addonsTotalAmount,
        voucherTotalAmount: response.data.voucherTotalAmount,
        voucherCode: response.data.voucherCode,
        addonsRequest: response.data.addonsRequest,

        // Booking changes and flags
        isPackageRate: response.data.isPackageRate,
        cancellationChanged: response.data.cancellationChanged,
        boardChanged: response.data.boardChanged,

        // Supplier and transaction details
        supplier: response.data.supplier,
        supplierId: response.data.supplierId,
        transactionId: response.data.transactionId,
        secretKey: response.data.secretKey
      },
      guestLevel: response.guestLevel
    }

  } catch (error: any) {
    console.error('❌ Prebook creation failed:', error)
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
      let errorMessage = 'Failed to create prebook'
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
        statusMessage: error.message || 'Internal server error during prebook creation'
      })
    }
  }
})