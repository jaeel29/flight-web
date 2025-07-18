<template>
  <div class="checkout-page">
    <!-- =========================== STATE MANAGEMENT =========================== -->

    <!-- Loading State: Displays spinner while processing booking -->
    <div v-if="isLoading" class="loading-state">
      <div class="spinner"></div>
      <p>Processing your booking...</p>
    </div>

    <!-- Error State: Shows error message with retry option -->
    <div v-if="error" class="error-state">
      <h3>Booking Error</h3>
      <p>{{ error }}</p>
      <Button @click="retryBooking" label="Try Again" variant="danger" />
    </div>

    <!-- =========================== MAIN CHECKOUT CONTENT =========================== -->
    <div v-if="!isLoading && !error" class="checkout-container">
      <div class="checkout-grid">

        <!-- ===================== LEFT COLUMN: BOOKING FORMS ===================== -->
        <div class="checkout-left">

          <!-- Back Navigation: Return to search results -->
          <div class="back-nav">
            <button @click="goBackToSearch" class="back-button">
              <Icon name="lucide:arrow-left" class="back-icon" size="14" />
              Go back to search
            </button>
          </div>

          <!-- ================= GUEST INFORMATION SECTION ================= -->
          <div v-if="!showPaymentSection" class="form-section">
            <div class="section-header">
              <h2>Guest Information</h2>
            </div>

            <form @submit.prevent="proceedToPayment" class="booking-form">
              <!-- Personal Details Grid -->
              <div class="form-grid">
                <div class="form-group">
                  <Input
                    v-model="guestInfo.firstName"
                    label="First Name *"
                    type="text"
                    placeholder="Enter first name"
                  />
                </div>
                <div class="form-group">
                  <Input
                    v-model="guestInfo.lastName"
                    label="Last Name *"
                    type="text"
                    placeholder="Enter last name"
                  />
                </div>
                <div class="form-group">
                  <Input
                    v-model="guestInfo.email"
                    label="Email Address *"
                    type="text"
                    placeholder="Enter email address"
                  />
                </div>
                <div class="form-group">
                  <Input
                    v-model="guestInfo.phone"
                    label="Phone Number *"
                    type="text"
                    placeholder="Enter phone number"
                  />
                </div>
              </div>

              <!-- Special Requests: Optional textarea for guest notes -->
              <div class="form-group">
                <label for="specialRequests">Special Requests (Optional)</label>
                <textarea
                  id="specialRequests"
                  v-model="guestInfo.specialRequests"
                  rows="3"
                  placeholder="Any special requests or notes..."
                ></textarea>
              </div>

              <!-- Terms and Conditions: Required checkbox with modal links -->
              <div class="form-group terms-section">
                <label class="checkbox-label">
                  <input
                    type="checkbox"
                    v-model="agreedToTerms"
                    required
                  />
                  I agree to the <a href="#" @click.prevent="showTerms = true">Terms and Conditions</a> and <a href="#" @click.prevent="showPrivacy = true">Privacy Policy</a>
                </label>
              </div>

              <!-- Continue to Payment Button -->
              <Button
                type="submit"
                :label="isProcessing ? 'Processing...' : 'Continue to Payment'"
                variant="primary"
                :disabled="!isFormValid"
                class="continue-btn"
              />
            </form>
          </div>

          <!-- ================= PAYMENT INFORMATION SECTION ================= -->
          <div v-if="showPaymentSection" class="form-section">
            <div class="section-header">
              <!-- Back to Guest Info Button -->
              <div class="back-nav-payment" @click="goBackToGuestInfo">
                <Icon name="lucide:arrow-left" class="back-icon" size="14" />
              </div>
              <h2>Payment Information</h2>
            </div>

            <form @submit.prevent="processPayment" class="booking-form">
              <!-- Payment Method -->
              <!-- <div class="payment-method">
                <h3>Payment Method</h3>
                <div class="payment-options">
                  <div class="payment-option active">
                    <Icon name="lucide:credit-card" />
                    <span>Credit Card</span>
                  </div>
                </div>
              </div> -->

              <!-- Card Information -->
              <div class="form-subsection">
                <div class="form-grid">
                  <!-- Card Number: Full width input -->
                  <div class="form-group card-number">
                    <Input
                      v-model="paymentInfo.cardNumber"
                      label="Card Number *"
                      type="text"
                      placeholder="1234 5678 9012 3456"
                    />
                  </div>

                  <!-- Cardholder Name -->
                  <div class="form-group">
                    <Input
                      v-model="paymentInfo.cardholderName"
                      label="Cardholder Name *"
                      type="text"
                      placeholder="John Doe"
                    />
                  </div>

                  <!-- Expiry Month Dropdown -->
                  <div class="form-group">
                    <label for="expiryMonth">Expiry Month *</label>
                    <select
                      id="expiryMonth"
                      v-model="paymentInfo.expiryMonth"
                      required
                    >
                      <option value="">Month</option>
                      <option v-for="month in 12" :key="month" :value="month.toString().padStart(2, '0')">
                        {{ month.toString().padStart(2, '0') }}
                      </option>
                    </select>
                  </div>

                  <!-- Expiry Year Dropdown -->
                  <div class="form-group">
                    <label for="expiryYear">Expiry Year *</label>
                    <select
                      id="expiryYear"
                      v-model="paymentInfo.expiryYear"
                      required
                    >
                      <option value="">Year</option>
                      <option v-for="year in 10" :key="year" :value="(new Date().getFullYear() + year - 1).toString()">
                        {{ new Date().getFullYear() + year - 1 }}
                      </option>
                    </select>
                  </div>

                  <!-- CVV Security Code -->
                  <div class="form-group">
                    <Input
                      v-model="paymentInfo.cvv"
                      label="CVV *"
                      type="text"
                      placeholder="123"
                    />
                  </div>
                </div>
              </div>

              <!-- Billing Address Section -->
              <div class="form-subsection">
                <h3>Billing Address</h3>
                <div class="form-grid">
                  <!-- Street Address -->
                  <div class="form-group address-street">
                    <Input
                      v-model="paymentInfo.billingAddress.street"
                      label="Street Address *"
                      type="text"
                      placeholder="123 Main Street"
                    />
                  </div>

                  <!-- City -->
                  <div class="form-group">
                    <Input
                      v-model="paymentInfo.billingAddress.city"
                      label="City *"
                      type="text"
                      placeholder="New York"
                    />
                  </div>

                  <!-- State -->
                  <div class="form-group">
                    <Input
                      v-model="paymentInfo.billingAddress.state"
                      label="State *"
                      type="text"
                      placeholder="NY"
                    />
                  </div>

                  <!-- Postal Code -->
                  <div class="form-group">
                    <Input
                      v-model="paymentInfo.billingAddress.postalCode"
                      label="Postal Code *"
                      type="text"
                      placeholder="10001"
                    />
                  </div>

                  <!-- Country -->
                  <div class="form-group">
                    <label for="country">Country *</label>
                    <select
                      id="country"
                      v-model="paymentInfo.billingAddress.country"
                      required
                    >
                      <option value="US">United States</option>
                      <option value="CA">Canada</option>
                      <option value="GB">United Kingdom</option>
                      <option value="AU">Australia</option>
                      <option value="DE">Germany</option>
                      <option value="FR">France</option>
                      <option value="IT">Italy</option>
                      <option value="ES">Spain</option>
                    </select>
                  </div>
                </div>
              </div>

              <!-- Complete Payment Button -->
              <Button
                type="submit"
                :label="isPaymentProcessing ? 'Processing Payment...' : `Complete Payment - $${totalAmount}`"
                variant="primary"
                size="large"
                :disabled="!isPaymentFormValid"
                class="payment-btn"
              />
            </form>
          </div>
        </div>

        <!-- ==================== RIGHT COLUMN: BOOKING SUMMARY ==================== -->
        <div class="checkout-right">
          <div class="booking-summary-card">
            <div v-if="selectedRoom" class="summary-content">

              <!-- Hotel Cover Image -->
              <div class="hotel-image">
                <img
                  :src="getHotelImage(selectedRoom)"
                  :alt="selectedRoom.hotelName || selectedRoom.name"
                  class="hotel-cover"
                />
              </div>

              <!-- Hotel Basic Information -->
              <div class="hotel-details">
                <!-- Star Rating Display -->
                <div class="hotel-rating">
                  <div class="stars">
                    <Icon
                      v-for="star in (selectedRoom.starRating || 4)"
                      :key="star"
                      name="lucide:star"
                      class="star-icon filled"
                    />
                  </div>
                </div>

                <!-- Hotel Name and Address -->
                <div class="hotel-info">
                  <h3>{{ selectedRoom.hotelName }}</h3>
                  <div class="hotel-address">
                    <Icon name="lucide:map-pin" class="address-icon" />
                    <span>{{ getFullAddress(selectedRoom) }}</span>
                  </div>
                </div>
              </div>

              <!-- Check-in and Check-out Dates -->
              <div class="booking-dates">
                <div class="dates-header">
                  <Icon name="lucide:calendar" class="calendar-icon" />
                  <span>Check-in & Check-out</span>
                </div>
                <div class="dates-info">
                  <span>{{ formatDateShort(checkInDate) }} - {{ formatDateShort(checkOutDate) }} ({{ calculateNights() }} night{{ calculateNights() > 1 ? 's' : '' }})</span>
                </div>
              </div>

              <!-- Room Information -->
              <div class="room-details">
                <div class="room-header">
                  <span>Room 1</span>
                </div>
                <div class="room-info">
                  <h4>{{ selectedRoom.name }}</h4>
                  <!-- Guest Count -->
                  <div class="room-occupancy">
                    <Icon name="lucide:users" class="users-icon" />
                    <span>{{ guestCount }} Adults</span>
                  </div>
                  <!-- Nightly Rate -->
                  <div class="room-rate">
                    <span>${{ selectedRoom.price.amount }} average per night</span>
                  </div>
                </div>
              </div>

              <!-- Price Breakdown Section -->
              <div class="price-breakdown">
                <!-- Base Rate Calculation -->
                <div class="price-row">
                  <span>{{ calculateNights() }} room × {{ calculateNights() }} night{{ calculateNights() > 1 ? 's' : '' }}</span>
                  <span>${{ selectedRoom.price.amount }}</span>
                </div>
                <!-- Taxes and Fees (if applicable) -->
                <div class="price-row" v-if="selectedRoom.taxesAndFees">
                  <span>Included taxes and fees</span>
                  <span>${{ selectedRoom.taxesAndFees }}</span>
                </div>
                <!-- Total Amount -->
                <div class="price-row total">
                  <span>Total</span>
                  <span>${{ totalAmount }}</span>
                </div>
              </div>

              <!-- Cancellation Policy Information -->
              <div class="cancellation-policy">
                <h4>Cancellation Policy</h4>
                <div class="policy-info">
                  <Icon name="lucide:info" class="policy-icon" />
                  <div class="policy-text">
                    <strong>Non-Refundable</strong>
                    <p>This booking is non-refundable. If you choose to change or cancel this booking, you will not be refunded.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- =========================== SUCCESS STATE =========================== -->
    <!-- Booking Confirmation: Shows after successful payment -->
    <div v-if="bookingSuccess" class="success-state">
      <div class="success-content">
        <Icon name="lucide:check-circle" class="success-icon" />
        <h2>Booking Confirmed!</h2>
        <p>Your booking has been successfully confirmed.</p>
        <div class="booking-details">
          <p><strong>Booking ID:</strong> {{ bookingId }}</p>
          <p><strong>Confirmation Number:</strong> {{ confirmationNumber }}</p>
        </div>
        <Button @click="goToBookings" label="View My Bookings" variant="success" size="large" />
      </div>
    </div>

    <!-- =========================== MODAL DIALOGS =========================== -->

    <!-- Terms and Conditions Modal -->
    <Modal v-model:modelValue="showTerms" title="Terms and Conditions">
      <div class="modal-content">
        <p>Terms and conditions content goes here...</p>
      </div>
    </Modal>

    <!-- Privacy Policy Modal -->
    <Modal v-model:modelValue="showPrivacy" title="Privacy Policy">
      <div class="modal-content">
        <p>Privacy policy content goes here...</p>
      </div>
    </Modal>
  </div>
</template>

<script lang="ts" setup>
// =========================== IMPORTS ===========================
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Button from '~/components/button.vue'
import Input from '~/components/input.vue'
import Modal from '~/components/modal.vue'

// =========================== ROUTER SETUP ===========================
const route = useRoute()
const router = useRouter()

// =========================== REACTIVE STATE ===========================
// Loading and processing states
const isLoading = ref(false)
const isProcessing = ref(false)
const isPaymentProcessing = ref(false)

// Error handling
const error = ref('')

// Booking flow states
const bookingSuccess = ref(false)
const bookingId = ref('')
const confirmationNumber = ref('')
const prebookId = ref('')
const showPaymentSection = ref(false)

// Modal states
const showTerms = ref(false)
const showPrivacy = ref(false)
const agreedToTerms = ref(false)

// =========================== FORM DATA ===========================
// Guest information form data
const guestInfo = ref({
  firstName: 'Jaber',
  lastName: 'Elferkh',
  email: 'jaber@gmail.com',
  phone: '+1234567890',
  specialRequests: ''
})

// Payment information form data
const paymentInfo = ref({
  cardNumber: '',
  expiryMonth: '',
  expiryYear: '',
  cvv: '',
  cardholderName: '',
  billingAddress: {
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'US'
  }
})

// =========================== BOOKING DATA ===========================
// Booking details from route query parameters
const selectedRoom = ref<any>(null)
const checkInDate = ref('')
const checkOutDate = ref('')
const guestCount = ref(2)

// =========================== COMPUTED PROPERTIES ===========================
/**
 * Calculate total booking amount including base price and taxes
 */
const totalAmount = computed(() => {
  if (!selectedRoom.value) return 0

  const basePrice = selectedRoom.value.price?.amount || 0
  const taxes = selectedRoom.value.taxesAndFees || 0
  const total = basePrice + taxes

  return total
})

/**
 * Validate guest information form completeness
 */
const isFormValid = computed(() => {
  return guestInfo.value.firstName &&
         guestInfo.value.lastName &&
         guestInfo.value.email &&
         guestInfo.value.phone &&
         agreedToTerms.value
})

/**
 * Validate payment form completeness including billing address
 */
const isPaymentFormValid = computed(() => {
  return paymentInfo.value.cardNumber &&
         paymentInfo.value.expiryMonth &&
         paymentInfo.value.expiryYear &&
         paymentInfo.value.cvv &&
         paymentInfo.value.cardholderName &&
         paymentInfo.value.billingAddress.street &&
         paymentInfo.value.billingAddress.city &&
         paymentInfo.value.billingAddress.state &&
         paymentInfo.value.billingAddress.postalCode &&
         paymentInfo.value.billingAddress.country
})

// =========================== UTILITY FUNCTIONS ===========================
/**
 * Format date string to short format for display
 */
const formatDateShort = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}

/**
 * Calculate number of nights between check-in and check-out dates
 */
const calculateNights = () => {
  if (!checkInDate.value || !checkOutDate.value) return 1
  const checkIn = new Date(checkInDate.value)
  const checkOut = new Date(checkOutDate.value)
  const diffTime = Math.abs(checkOut.getTime() - checkIn.getTime())
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return diffDays || 1
}

// =========================== BOOKING API FUNCTIONS ===========================
/**
 * Create a prebook reservation with liteAPI
 * This is the first step in the two-step booking process
 */
const createPrebook = async () => {
  try {
    // Validate required room data
    if (!selectedRoom.value) {
      throw new Error('No room selected')
    }

    if (!selectedRoom.value.offerId) {
      console.error('❌ Missing offerId. Available fields:', Object.keys(selectedRoom.value))
      throw new Error('Missing offerId in room data. Please ensure the room was selected from the search results.')
    }

    // Prepare prebook request payload
    const requestBody: any = {
      offerId: selectedRoom.value.offerId,
      guestInfo: {
        firstName: guestInfo.value.firstName,
        lastName: guestInfo.value.lastName,
        email: guestInfo.value.email,
        phone: guestInfo.value.phone
      },
      specialRequests: guestInfo.value.specialRequests
    }

    // Add sessionId if available (recommended for booking consistency)
    if (selectedRoom.value.sessionId) {
      requestBody.sessionId = selectedRoom.value.sessionId
    }

    // Call prebook API
    const response: any = await $fetch('/api/hotels/prebook', {
      method: 'POST',
      body: requestBody
    })

    if (response.success) {
      prebookId.value = response.data.prebookId
      return true
    } else {
      throw new Error(response.message || 'Failed to create prebook')
    }
  } catch (err: any) {
    error.value = err.message || 'Failed to create prebook'
    return false
  }
}

/**
 * Handle guest information form submission and proceed to payment
 */
const proceedToPayment = async () => {
  isProcessing.value = true
  error.value = ''

  try {
    // Step 1: Create prebook with guest information
    const prebookSuccess = await createPrebook()
    if (!prebookSuccess) {
      return
    }

    // Step 2: Show payment section
    showPaymentSection.value = true

  } catch (err: any) {
    error.value = err.message || 'An error occurred during booking'
  } finally {
    isProcessing.value = false
  }
}

/**
 * Process payment and confirm final booking
 */
const processPayment = async () => {
  isPaymentProcessing.value = true
  error.value = ''

  try {
    // Step 1: Process payment with Stripe (or other payment processor)
    const paymentResult = await processStripePayment()
    if (!paymentResult.success) {
      throw new Error(paymentResult.error || 'Payment processing failed')
    }

    // Step 2: Confirm booking with payment information
    const bookingSuccess = await confirmBooking(paymentResult.transactionId)
    if (!bookingSuccess) {
      return
    }

  } catch (err: any) {
    error.value = err.message || 'An error occurred during payment processing'
  } finally {
    isPaymentProcessing.value = false
  }
}

/**
 * Process payment with Stripe (currently simulated)
 * TODO: Implement actual Stripe payment processing
 */
const processStripePayment = async (): Promise<{ success: boolean; transactionId: string; error?: string }> => {
  // Simulate payment processing delay
  await new Promise(resolve => setTimeout(resolve, 2000))

  // Simulate successful payment with mock transaction ID
  return {
    success: true,
    transactionId: `txn_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`
  }
}

/**
 * Confirm booking with liteAPI using payment information
 * This is the final step in the two-step booking process
 */
const confirmBooking = async (transactionId: string) => {
  try {
    const response: any = await $fetch('/api/hotels/book', {
      method: 'POST',
      body: {
        prebookId: prebookId.value,
        paymentInfo: {
          transactionId: transactionId,
          paymentMethod: 'TRANSACTION',
          amount: totalAmount.value,
          currency: 'USD'
        }
      }
    })

    if (response.success) {
      bookingId.value = response.data.bookingId
      confirmationNumber.value = response.data.confirmationNumber
      bookingSuccess.value = true
      return true
    } else {
      throw new Error(response.message || 'Failed to confirm booking')
    }
  } catch (err: any) {
    error.value = err.message || 'Failed to confirm booking'
    return false
  }
}

// =========================== NAVIGATION FUNCTIONS ===========================
/**
 * Go back to guest information form from payment section
 */
const goBackToGuestInfo = () => {
  showPaymentSection.value = false
  prebookId.value = ''
  error.value = ''
}

/**
 * Reset error state and allow retry of booking process
 */
const retryBooking = () => {
  error.value = ''
  bookingSuccess.value = false
}

/**
 * Navigate to bookings page after successful booking
 */
const goToBookings = () => {
  router.push('/bookings')
}

/**
 * Navigate back to search results with preserved search parameters
 */
const goBackToSearch = () => {
  const currentQuery = route.query

  if (currentQuery.city || currentQuery.checkin || currentQuery.checkout) {
    // Navigate to search page with preserved parameters
    router.push({
      path: '/stays',
      query: {
        city: currentQuery.city,
        checkin: currentQuery.checkin,
        checkout: currentQuery.checkout,
        adults: currentQuery.adults,
        currency: currentQuery.currency,
        guestNationality: currentQuery.guestNationality,
        countryCode: currentQuery.countryCode
      }
    })
  } else {
    // Fallback to regular back navigation
    router.go(-1)
  }
}

// =========================== HOTEL DATA HELPERS ===========================
/**
 * Get hotel image URL from room data with fallback options
 */
const getHotelImage = (room: any) => {
  // Try different possible image property names from liteAPI response
  const imageUrl = room?.imageUrl ||
                   room?.main_photo_url ||
                   room?.photo_url ||
                   room?.image ||
                   room?.photos?.[0] ||
                   room?.hotelPhotos?.[0] ||
                   '/images/hotels.png' // Fallback image

  return imageUrl
}

/**
 * Build full address string from room data
 */
const getFullAddress = (room: any) => {
  const addressParts = []

  if (room?.address) {
    addressParts.push(room.address)
  }
  if (room?.city) {
    addressParts.push(room.city)
  }
  if (room?.country) {
    addressParts.push(room.country)
  }

  // Join address parts with commas
  if (addressParts.length > 0) {
    return addressParts.join(', ')
  }

  // Fallback address
  return '41-54 Buckingham Gate, London'
}

// =========================== INITIALIZATION FUNCTIONS ===========================
/**
 * Initialize room data and booking parameters from route query
 * This function parses the room data passed from the search results page
 */
const initializeRoomData = () => {
  const query = route.query

  // Reset previous state to ensure clean initialization
  selectedRoom.value = null
  error.value = ''
  showPaymentSection.value = false
  bookingSuccess.value = false
  prebookId.value = ''

  // Parse room data from query parameter
  if (query.room) {
    try {
      selectedRoom.value = JSON.parse(query.room as string)
    } catch (e) {
      console.error('❌ Error parsing room data:', e)
      error.value = 'Invalid room data'
      return
    }
  }

  // Extract booking parameters from query
  checkInDate.value = query.checkin as string || ''
  checkOutDate.value = query.checkout as string || ''
  guestCount.value = parseInt(query.guests as string) || 2

  // Validate required data
  if (!selectedRoom.value) {
    error.value = 'No room selected for booking'
    return
  }

  // Validate required booking fields for liteAPI
  if (selectedRoom.value && !selectedRoom.value.offerId) {
    console.error('❌ Missing required fields in room data:', {
      rateId: selectedRoom.value.rateId,
      offerId: selectedRoom.value.offerId,
      sessionId: selectedRoom.value.sessionId,
      allFields: Object.keys(selectedRoom.value)
    })
    error.value = 'Room data is missing required booking information (offerId)'
  }
}

// =========================== LIFECYCLE HOOKS ===========================
/**
 * Watch for route changes to reinitialize room data
 * This handles cases where the user navigates to a different room
 */
watch(() => route.query, (newQuery: any, oldQuery: any) => {
  // Only reinitialize if the room data has actually changed
  if (newQuery.room && newQuery.room !== oldQuery?.room) {
    initializeRoomData()
  }
}, { immediate: false })

/**
 * Initialize room data when component mounts
 */
onMounted(() => {
  initializeRoomData()
})
</script>

<style scoped lang="scss">
// =========================== BASE LAYOUT ===========================
/**
 * Main checkout page container with full height and light background
 */
.checkout-page {
  min-height: 100vh;
  background-color: #f8fafc;
  padding: 0;
}

/**
 * Container for checkout content with max width and centered layout
 */
.checkout-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
}

/**
 * Two-column grid layout: form on left, summary on right
 */
.checkout-grid {
  display: grid;
  grid-template-columns: 1fr 400px; // Form takes remaining space, summary fixed width
  gap: 32px;
  align-items: start;
}

// =========================== LEFT COLUMN (FORMS) ===========================
/**
 * Left column container for guest info and payment forms
 */
.checkout-left {
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

/**
 * Back navigation buttons for returning to previous steps
 */
.back-nav, .back-nav-payment {
  border: 1px solid #e5e7eb;
  margin: 24px 24px 0;
  border-radius: 10px;
  padding: 8px 12px 8px 8px;
  display: inline-block;
  cursor: pointer;
  transition: background-color 0.2s ease;

  &:hover {
    background-color: #f3f4f6;
  }

  .back-button {
    display: flex;
    align-items: center;
    gap: 8px;
    background: none;
    border: none;
    color: #1a1a1a;
    font-size: 12px;
    cursor: pointer;

    .back-icon {
      color: #6b7280;
    }
  }
}

/**
 * Compact back button for payment section header
 */
.back-nav-payment {
  margin: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}

/**
 * Header section for checkout page (currently unused but kept for future use)
 */
.checkout-header {
  padding: 24px 24px 0;

  h1 {
    font-size: 24px;
    font-weight: 600;
    color: #1a1a1a;
    margin-bottom: 8px;
  }

  p {
    color: #6b7280;
    font-size: 16px;
    margin: 0;
  }
}

// =========================== FORM SECTIONS ===========================
/**
 * Container for form sections (guest info and payment)
 */
.form-section {
  padding: 24px;

  /**
   * Section header with title and optional back button
   */
  .section-header {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 24px;

    h2 {
      font-size: 20px;
      font-weight: 600;
      color: #1a1a1a;
      margin: 0;
    }
  }
}

/**
 * Main booking form styles for guest info and payment forms
 */
.booking-form {
  /**
   * Two-column grid layout for form fields
   */
  .form-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
    margin-bottom: 24px;
  }

  /**
   * Individual form field styling
   */
  .form-group {
    display: flex;
    flex-direction: column;
    gap: 8px;

    label {
      font-weight: 500;
      color: #1a1a1a;
      font-size: 14px;
    }

    // Styling for textarea and select elements
    textarea, select {
      padding: 12px;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      font-size: 16px;
      transition: border-color 0.2s ease;

      &:focus {
        outline: none;
        border-color: #6366f1;
        box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
      }

      &::placeholder {
        color: #9ca3af;
      }
    }

    // Special styling for textarea
    textarea {
      resize: vertical;
      min-height: 80px;
    }

    // Full-width fields (card number, street address)
    &.card-number, &.address-street {
      grid-column: 1 / -1;
    }
  }

  /**
   * Terms and conditions checkbox section
   */
  .terms-section {
    margin-top: 24px;
    margin-bottom: 24px;

    .checkbox-label {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      font-size: 14px;
      line-height: 1.5;
      cursor: pointer;

      input[type="checkbox"] {
        margin-top: 2px;
        width: 16px;
        height: 16px;
      }

      a {
        color: #6366f1;
        text-decoration: underline;
        transition: color 0.2s ease;

        &:hover {
          color: #4f46e5;
        }
      }
    }
  }

  /**
   * Full-width buttons for form submission
   */
  .continue-btn, .payment-btn {
    width: 100%;
  }
}

/**
 * Subsections within forms (e.g., billing address section)
 */
.form-subsection {
  margin-bottom: 32px;

  h3 {
    font-size: 18px;
    font-weight: 600;
    color: #1a1a1a;
    margin-bottom: 16px;
    padding-bottom: 8px;
    border-bottom: 1px solid #e5e7eb;
  }
}

/**
 * Payment method selection section (currently unused but kept for future use)
 */
.payment-method {
  margin-bottom: 24px;

  h3 {
    font-size: 16px;
    font-weight: 600;
    color: #1a1a1a;
    margin-bottom: 12px;
  }

  .payment-options {
    display: flex;
    gap: 12px;

    .payment-option {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px 16px;
      border: 2px solid #e5e7eb;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.2s ease;

      &.active {
        border-color: #6366f1;
        background: #f0f0ff;
        color: #6366f1;
      }
    }
  }
}

// =========================== RIGHT COLUMN (SUMMARY) ===========================
/**
 * Right column sticky container for booking summary
 */
.checkout-right {
  position: sticky;
  top: 24px;
}

/**
 * Main booking summary card with hotel details and pricing
 */
.booking-summary-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  overflow: hidden;

  .summary-content {
    padding: 0;
  }

  /**
   * Hotel cover image section
   */
  .hotel-image {
    width: 100%;
    height: 200px;
    overflow: hidden;

    .hotel-cover {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  /**
   * Hotel details section with rating, name, and address
   */
  .hotel-details {
    padding: 16px 20px;

    .hotel-rating {
      margin-bottom: 8px;

      .stars {
        display: flex;
        gap: 2px;

        .star-icon {
          width: 16px;
          height: 16px;
          color: #f59e0b;
          fill: currentColor;
        }
      }
    }

    .hotel-info {
      h3 {
        font-size: 18px;
        font-weight: 600;
        color: #1a1a1a;
        margin-bottom: 8px;
        line-height: 1.3;
      }

      .hotel-address {
        display: flex;
        align-items: center;
        gap: 6px;
        color: #6b7280;
        font-size: 14px;

        .address-icon {
          width: 14px;
          height: 14px;
          color: #9ca3af;
        }
      }
    }
  }

  /**
   * Check-in and check-out dates section
   */
  .booking-dates {
    padding: 16px 20px;
    border-top: 1px solid #f3f4f6;

    .dates-header {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
      font-weight: 600;
      color: #1a1a1a;
      margin-bottom: 8px;

      .calendar-icon {
        width: 16px;
        height: 16px;
        color: #6b7280;
      }
    }

    .dates-info {
      font-size: 14px;
      color: #1a1a1a;
      font-weight: 500;
    }
  }

  /**
   * Room details section with name, occupancy, and rate
   */
  .room-details {
    padding: 16px 20px;
    border-top: 1px solid #f3f4f6;

    .room-header {
      font-size: 14px;
      font-weight: 600;
      color: #1a1a1a;
      margin-bottom: 8px;
    }

    .room-info {
      h4 {
        font-size: 16px;
        font-weight: 600;
        color: #1a1a1a;
        margin-bottom: 8px;
      }

      .room-occupancy {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 14px;
        color: #6b7280;
        margin-bottom: 8px;

        .users-icon {
          width: 14px;
          height: 14px;
        }
      }

      .room-rate {
        font-size: 14px;
        color: #6b7280;
      }
    }
  }

  /**
   * Price breakdown section with itemized costs and total
   */
  .price-breakdown {
    padding: 16px 20px;
    border-top: 1px solid #f3f4f6;

    .price-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 12px;
      font-size: 14px;

      // Total row with emphasis styling
      &.total {
        border-top: 1px solid #e5e7eb;
        padding-top: 12px;
        margin-top: 12px;
        font-weight: 600;
        font-size: 16px;
        color: #1a1a1a;
      }

      span:first-child {
        color: #6b7280;
      }

      span:last-child {
        color: #1a1a1a;
        font-weight: 500;
      }
    }
  }

  /**
   * Cancellation policy section with info box styling
   */
  .cancellation-policy {
    padding: 16px 20px;
    border-top: 1px solid #f3f4f6;

    h4 {
      font-size: 14px;
      font-weight: 600;
      color: #1a1a1a;
      margin-bottom: 12px;
    }

    .policy-info {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      background: #f0f9ff;
      border: 1px solid #e0f2fe;
      border-radius: 8px;
      padding: 12px;

      .policy-icon {
        width: 16px;
        height: 16px;
        color: #0284c7;
        margin-top: 2px;
      }

      .policy-text {
        flex: 1;

        strong {
          display: block;
          font-weight: 600;
          color: #1a1a1a;
          margin-bottom: 4px;
        }

        p {
          font-size: 12px;
          color: #6b7280;
          line-height: 1.4;
          margin: 0;
        }
      }
    }
  }
}

// =========================== STATE COMPONENTS ===========================
/**
 * Loading and error states with centered content
 */
.loading-state, .error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  text-align: center;
  gap: 16px;
  padding: 40px;
}

/**
 * Animated loading spinner
 */
.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #e5e7eb;
  border-top: 4px solid #6366f1;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/**
 * Success state after successful booking confirmation
 */
.success-state {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 400px;

  .success-content {
    text-align: center;
    background: white;
    padding: 48px;
    border-radius: 12px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);

    .success-icon {
      width: 64px;
      height: 64px;
      color: #10b981;
      margin-bottom: 24px;
    }

    h2 {
      font-size: 24px;
      font-weight: 600;
      color: #1a1a1a;
      margin-bottom: 16px;
    }

    p {
      color: #6b7280;
      font-size: 16px;
      margin-bottom: 24px;
    }

    .booking-details {
      background: #f8fafc;
      padding: 20px;
      border-radius: 8px;
      margin-bottom: 24px;

      p {
        margin-bottom: 8px;
        font-size: 14px;
        text-align: left;

        &:last-child {
          margin-bottom: 0;
        }
      }
    }
  }
}

// =========================== MODAL COMPONENTS ===========================
/**
 * Modal content styling for terms and privacy policy
 */
.modal-content {
  padding: 24px;

  p {
    color: #6b7280;
    line-height: 1.6;
  }
}

// =========================== RESPONSIVE DESIGN ===========================
/**
 * Mobile responsive styles for screens 768px and below
 */
@media (max-width: 768px) {
  // Reduce container padding on mobile
  .checkout-container {
    padding: 16px;
  }

  // Stack columns vertically on mobile
  .checkout-grid {
    grid-template-columns: 1fr;
    gap: 24px;
  }

  // Move summary to top and remove sticky positioning
  .checkout-right {
    position: static;
    order: -1; // Show summary before forms on mobile
  }

  // Single column form layout on mobile
  .booking-form .form-grid {
    grid-template-columns: 1fr;
  }

  // Adjust header padding and font size
  .checkout-header {
    padding: 20px 20px 0;

    h1 {
      font-size: 20px;
    }
  }

  // Reduce form section padding
  .form-section {
    padding: 20px;
  }

  // Adjust summary card padding
  .booking-summary-card {
    .summary-header, .summary-content {
      padding: 20px;
    }
  }
}
</style>