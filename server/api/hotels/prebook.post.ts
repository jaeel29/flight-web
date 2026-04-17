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

    // Validate required fields
    if (!body.offerId || !body.guestInfo) {
      console.error('❌ Missing required fields:', { offerId: !!body.offerId, guestInfo: !!body.guestInfo })
      throw createError({
        statusCode: 400,
        statusMessage: 'Missing required fields: offerId or guestInfo'
      })
    }

    // Validate guest info
    const { firstName, lastName, email, phone } = body.guestInfo
    if (!firstName || !lastName || !email || !phone) {
      console.error('❌ Missing guest information:', { firstName: !!firstName, lastName: !!lastName, email: !!email, phone: !!phone })
      throw createError({
        statusCode: 400,
        statusMessage: 'Missing required guest information'
      })
    }

    // Prepare request body for LiteAPI
    const requestBody: any = {
      offerId: body.offerId,
      guestInfo: {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        phone: phone.trim()
      }
    }

    // Add sessionId if provided (optional)
    if (body.sessionId) {
      requestBody.sessionId = body.sessionId
    }

    // Add special requests if provided
    if (body.specialRequests) {
      requestBody.specialRequests = body.specialRequests.trim()
    }

    console.log('🔄 Creating prebook with LiteAPI:', {
      offerId: body.offerId,
      sessionId: body.sessionId || 'not provided',
      guestName: `${firstName} ${lastName}`,
      email: email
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
      status: response.data?.status
    })

    return {
      success: true,
      data: {
        prebookId: response.data.prebookId,
        status: response.data.status,
        sessionId: response.data.sessionId,
        expiresAt: response.data.expiresAt,
        bookingDetails: response.data.bookingDetails
      }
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