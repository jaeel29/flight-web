<template>
  <div class="confirmation-page">
    <!-- =========================== LOADING STATE =========================== -->
    <div v-if="isLoading" class="loading-state">
      <div class="spinner"></div>
      <p>Loading booking details...</p>
    </div>

    <!-- =========================== ERROR STATE =========================== -->
    <div v-else-if="error" class="error-state">
      <Icon name="lucide:x-circle" class="error-icon" />
      <h3>Unable to Load Booking</h3>
      <p>{{ error }}</p>
      <div class="error-actions">
        <Button @click="goBackToSearch" label="Back to Search" variant="primary" />
      </div>
    </div>

    <!-- =========================== CONFIRMATION CONTENT =========================== -->
    <div v-else-if="bookingDetails" class="confirmation-container">
      <!-- Header Section -->
      <div class="confirmation-header">
        <div class="success-icon-container">
          <Icon name="lucide:check-circle" class="success-icon" />
        </div>
        <h1>Booking Confirmed!</h1>
        <p>Your reservation has been successfully confirmed. We've sent a confirmation email to {{ bookingDetails.holder?.email }}.</p>
      </div>

      <!-- Confirmation Details Card -->
      <div class="confirmation-card">
        <!-- Booking Reference Section -->
        <div class="section booking-reference">
          <h2>Booking Reference</h2>
          <div class="reference-grid">
            <div class="reference-item">
              <span class="label">Booking ID</span>
              <span class="value">{{ bookingDetails.bookingId || 'N/A' }}</span>
            </div>
            <div class="reference-item">
              <span class="label">Confirmation Code</span>
              <span class="value highlight">{{ bookingDetails.hotelConfirmationCode || bookingDetails.clientReference || 'N/A' }}</span>
            </div>
            <div class="reference-item" v-if="bookingDetails.supplierBookingId">
              <span class="label">Supplier Reference</span>
              <span class="value">{{ bookingDetails.supplierBookingId }}</span>
            </div>
            <div class="reference-item">
              <span class="label">Booking Status</span>
              <span class="value status" :class="getStatusClass(bookingDetails.status)">{{ formatStatus(bookingDetails.status) }}</span>
            </div>
          </div>
        </div>

        <!-- Hotel Information Section -->
        <div class="section hotel-info" v-if="bookingDetails.hotel">
          <h2>Hotel Information</h2>
          <div class="hotel-details">
            <div class="hotel-image" v-if="bookingDetails.hotel.imageUrl">
              <img :src="bookingDetails.hotel.imageUrl" :alt="bookingDetails.hotel.name" />
            </div>
            <div class="hotel-content">
              <h3>{{ bookingDetails.hotel.name || 'Hotel Name' }}</h3>
              <div class="hotel-address" v-if="bookingDetails.hotel.address">
                <Icon name="lucide:map-pin" class="address-icon" />
                <span>{{ formatAddress(bookingDetails.hotel) }}</span>
              </div>
              <div class="hotel-rating" v-if="bookingDetails.hotel.starRating">
                <Rating :modelValue="bookingDetails.hotel.starRating" :size="20" />
              </div>
            </div>
          </div>
        </div>

        <!-- Stay Details Section -->
        <div class="section stay-details">
          <h2>Stay Details</h2>
          <div class="stay-info">
            <div class="dates-section">
              <div class="date-item">
                <Icon name="lucide:calendar-days" class="date-icon" />
                <div class="date-content">
                  <span class="date-label">Check-in</span>
                  <span class="date-value">{{ formatDate(bookingDetails.checkin) }}</span>
                </div>
              </div>
              <div class="date-item">
                <Icon name="lucide:calendar-days" class="date-icon" />
                <div class="date-content">
                  <span class="date-label">Check-out</span>
                  <span class="date-value">{{ formatDate(bookingDetails.checkout) }}</span>
                </div>
              </div>
              <div class="nights-info">
                <span class="nights-count">{{ calculateNights() }} night{{ calculateNights() > 1 ? 's' : '' }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Room Details Section -->
        <div class="section room-details" v-if="bookingDetails.bookedRooms && bookingDetails.bookedRooms.length > 0">
          <h2>Room Details</h2>
          <div class="rooms-list">
            <div v-for="(room, index) in bookingDetails.bookedRooms" :key="index" class="room-item">
              <div class="room-header">
                <h4>Room {{ index + 1 }}</h4>
                <span class="room-count">{{ room.quantity || 1 }} room{{ (room.quantity || 1) > 1 ? 's' : '' }}</span>
              </div>
              <div class="room-info">
                <p class="room-name">{{ room.roomName || room.name || 'Standard Room' }}</p>
                <div class="room-occupancy" v-if="room.occupancy">
                  <Icon name="lucide:users" class="users-icon" />
                  <span>{{ room.occupancy.adults || 2 }} Adult{{ (room.occupancy.adults || 2) > 1 ? 's' : '' }}</span>
                  <span v-if="room.occupancy.children && room.occupancy.children > 0">, {{ room.occupancy.children }} Child{{ room.occupancy.children > 1 ? 'ren' : '' }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Guest Information Section -->
        <div class="section guest-info" v-if="bookingDetails.holder">
          <h2>Guest Information</h2>
          <div class="guest-details">
            <div class="primary-guest">
              <h4>Primary Guest</h4>
              <div class="guest-item">
                <Icon name="lucide:user" class="guest-icon" />
                <div class="guest-content">
                  <span class="guest-name">{{ bookingDetails.holder.firstName }} {{ bookingDetails.holder.lastName }}</span>
                  <span class="guest-email">{{ bookingDetails.holder.email }}</span>
                  <span class="guest-phone" v-if="bookingDetails.holder.phone">{{ bookingDetails.holder.phone }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Pricing Information Section -->
        <div class="section pricing-info">
          <h2>Pricing Details</h2>
          <div class="pricing-breakdown">
            <div class="price-row">
              <span>Room Rate</span>
              <span>{{ formatCurrency(bookingDetails.price || 0, bookingDetails.currency) }}</span>
            </div>
            <div class="price-row" v-if="bookingDetails.addonsTotalAmount && bookingDetails.addonsTotalAmount > 0">
              <span>Add-ons</span>
              <span>{{ formatCurrency(bookingDetails.addonsTotalAmount, bookingDetails.currency) }}</span>
            </div>
            <div class="price-row total">
              <span>Total Amount</span>
              <span>{{ formatCurrency(bookingDetails.sellingPrice || bookingDetails.price || 0, bookingDetails.currency) }}</span>
            </div>
          </div>
        </div>

        <!-- Cancellation Policy Section -->
        <div class="section cancellation-policy" v-if="bookingDetails.cancellationPolicies && bookingDetails.cancellationPolicies.length > 0">
          <h2>Cancellation Policy</h2>
          <div class="policy-info">
            <div v-for="(policy, index) in bookingDetails.cancellationPolicies" :key="index" class="policy-item">
              <div class="policy-content">
                <div class="policy-date" v-if="policy.cancelTime">
                  <Icon name="lucide:calendar" class="policy-icon" />
                  <span>Until {{ formatDate(policy.cancelTime) }}</span>
                </div>
                <div class="policy-penalty" v-if="policy.penalty">
                  <span class="penalty-label">Cancellation Fee:</span>
                  <span class="penalty-amount">{{ formatCurrency(policy.penalty.amount, policy.penalty.currency || bookingDetails.currency) }}</span>
                </div>
              </div>
            </div>
            <div class="free-cancellation" v-if="bookingDetails.lastFreeCancellationDate">
              <Icon name="lucide:check-circle" class="free-icon" />
              <span>Free cancellation until {{ formatDate(bookingDetails.lastFreeCancellationDate) }}</span>
            </div>
          </div>
        </div>

        <!-- Important Information Section -->
        <div class="section important-info">
          <h2>Important Information</h2>
          <div class="info-items">
            <div class="info-item">
              <Icon name="lucide:info" class="info-icon" />
              <div class="info-content">
                <p><strong>Check-in:</strong> Please present a valid ID and the confirmation code at check-in.</p>
              </div>
            </div>
            <div class="info-item">
              <Icon name="lucide:credit-card" class="info-icon" />
              <div class="info-content">
                <p><strong>Payment:</strong> Your payment has been processed successfully.</p>
              </div>
            </div>
            <div class="info-item" v-if="bookingDetails.remarks">
              <Icon name="lucide:message-circle" class="info-icon" />
              <div class="info-content">
                <p><strong>Special Requests:</strong> {{ bookingDetails.remarks }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="confirmation-actions">
        <Button @click="printConfirmation" label="Print Confirmation" variant="outline" class="action-btn">
          <template #icon>
            <Icon name="lucide:printer" />
          </template>
        </Button>
        <Button @click="goToBookings" label="View My Bookings" variant="primary" class="action-btn">
          <template #icon>
            <Icon name="lucide:calendar-check" />
          </template>
        </Button>
        <Button @click="goBackToSearch" label="Book Another Stay" variant="outline" class="action-btn">
          <template #icon>
            <Icon name="lucide:search" />
          </template>
        </Button>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'nuxt/app'
import Button from '~/components/ui/button.vue'
import { useBookingStore } from '~/stores/booking'

// =========================== ROUTER SETUP ===========================
const route = useRoute()
const router = useRouter()

// =========================== STORES ===========================
const bookingStore = useBookingStore()

// =========================== REACTIVE STATE ===========================
const isLoading = ref(true)
const error = ref('')
const bookingDetails = ref<any>(null)

// =========================== COMPUTED PROPERTIES ===========================
const calculateNights = () => {
  if (!bookingDetails.value?.checkin || !bookingDetails.value?.checkout) return 1
  const checkIn = new Date(bookingDetails.value.checkin)
  const checkOut = new Date(bookingDetails.value.checkout)
  const diffTime = Math.abs(checkOut.getTime() - checkIn.getTime())
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return diffDays || 1
}

// =========================== UTILITY FUNCTIONS ===========================
const formatDate = (dateString: string) => {
  if (!dateString) return 'N/A'
  return new Date(dateString).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

const formatCurrency = (amount: number, currency: string = 'USD') => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency
  }).format(amount)
}

const formatStatus = (status: string) => {
  if (!status) return 'Unknown'
  return status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
}

const getStatusClass = (status: string) => {
  if (!status) return ''
  const lowerStatus = status.toLowerCase()
  if (lowerStatus.includes('confirmed') || lowerStatus.includes('booked')) return 'success'
  if (lowerStatus.includes('pending')) return 'warning'
  if (lowerStatus.includes('cancelled') || lowerStatus.includes('failed')) return 'error'
  return ''
}

const formatAddress = (hotel: any) => {
  const parts = []
  if (hotel.address) parts.push(hotel.address)
  if (hotel.city) parts.push(hotel.city)
  if (hotel.country) parts.push(hotel.country)
  return parts.join(', ') || 'Address not available'
}

// =========================== NAVIGATION FUNCTIONS ===========================
const goToBookings = () => {
  router.push('/bookings')
}

const goBackToSearch = () => {
  router.push('/stays')
}

const printConfirmation = () => {
  window.print()
}

// =========================== MOCK DATA FOR TESTING ===========================
const getMockBookingData = () => ({
  bookingId: "BK123456789",
  clientReference: "CONF-2024-001",
  supplierBookingId: "SUP789456",
  hotelConfirmationCode: "HTL-CONF-2024",
  status: "CONFIRMED",
  checkin: "2024-12-15",
  checkout: "2024-12-18",
  hotel: {
    name: "Grand Plaza Hotel",
    address: "123 Main Street",
    city: "New York",
    country: "United States",
    starRating: 4,
    imageUrl: "/images/hotels.png"
  },
  bookedRooms: [{
    roomName: "Deluxe King Room",
    name: "Deluxe King Room",
    quantity: 1,
    occupancy: {
      adults: 2,
      children: 0
    }
  }],
  holder: {
    firstName: "John",
    lastName: "Doe",
    email: "john.doe@example.com",
    phone: "+1234567890"
  },
  price: 299.99,
  sellingPrice: 299.99,
  currency: "USD",
  addonsTotalAmount: 0,
  cancellationPolicies: [{
    cancelTime: "2024-12-14",
    penalty: {
      amount: 50,
      currency: "USD"
    }
  }],
  lastFreeCancellationDate: "2024-12-13",
  remarks: "Special request: Ocean view room",
  createdAt: "2024-12-10T10:30:00Z"
})

// =========================== INITIALIZATION ===========================
const loadBookingDetails = () => {
  try {
    // FOR TESTING: Use mock data if in development and no real booking data
    if (process.env.NODE_ENV === 'development' && route.query.mock === 'true') {
      bookingDetails.value = getMockBookingData()
      isLoading.value = false
      console.log('✅ Using mock booking data for testing')
      return
    }

    // Try to get booking details from Pinia store first
    const completedBooking = bookingStore.getCompletedBookingData()
    if (completedBooking) {
      bookingDetails.value = completedBooking
      isLoading.value = false
      console.log('✅ Loaded booking details from Pinia store:', completedBooking)
      return
    }

    // Try to get booking details from route query as fallback
    if (route.query.bookingData) {
      const bookingData = JSON.parse(decodeURIComponent(route.query.bookingData as string))
      bookingDetails.value = bookingData
      isLoading.value = false
      return
    }

    // Try to get from sessionStorage as last resort (for backward compatibility)
    const storedBookingData = sessionStorage.getItem('completedBooking')
    if (storedBookingData) {
      bookingDetails.value = JSON.parse(storedBookingData)
      sessionStorage.removeItem('completedBooking') // Clean up after use
      isLoading.value = false
      return
    }

    // If no booking data found, show error
    throw new Error('No booking details found. Please try booking again.')
  } catch (err: any) {
    console.error('Error loading booking details:', err)
    error.value = err.message || 'Unable to load booking details'
    isLoading.value = false
  }
}

// =========================== LIFECYCLE HOOKS ===========================
onMounted(() => {
  loadBookingDetails()
})

// =========================== SEO META ===========================
useSeoMeta({
  title: 'Booking Confirmation - Travel Website',
  description: 'Your booking has been confirmed successfully.',
})
</script>

<style scoped lang="scss">
// =========================== BASE LAYOUT ===========================
.confirmation-page {
  min-height: 100vh;
  background-color: #f8fafc;
  padding: 24px 0;
}

.confirmation-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 0 24px;
}

// =========================== HEADER SECTION ===========================
.confirmation-header {
  text-align: center;
  margin-bottom: 32px;

  .success-icon-container {
    margin-bottom: 20px;

    .success-icon {
      width: 80px;
      height: 80px;
      color: #10b981;
    }
  }

  h1 {
    font-size: 32px;
    font-weight: 700;
    color: #1a1a1a;
    margin-bottom: 12px;
  }

  p {
    font-size: 16px;
    color: #6b7280;
    line-height: 1.6;
    max-width: 500px;
    margin: 0 auto;
  }
}

// =========================== CONFIRMATION CARD ===========================
.confirmation-card {
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  margin-bottom: 32px;
}

// =========================== SECTIONS ===========================
.section {
  padding: 24px;
  border-bottom: 1px solid #f3f4f6;

  &:last-child {
    border-bottom: none;
  }

  h2 {
    font-size: 20px;
    font-weight: 600;
    color: #1a1a1a;
    margin-bottom: 20px;
    display: flex;
    align-items: center;
    gap: 8px;
  }
}

// =========================== BOOKING REFERENCE ===========================
.booking-reference {
  background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);

  .reference-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 20px;
  }

  .reference-item {
    .label {
      display: block;
      font-size: 14px;
      color: #6b7280;
      margin-bottom: 4px;
      font-weight: 500;
    }

    .value {
      display: block;
      font-size: 16px;
      color: #1a1a1a;
      font-weight: 600;

      &.highlight {
        color: #0284c7;
        font-size: 18px;
      }

      &.status {
        padding: 4px 12px;
        border-radius: 20px;
        font-size: 14px;
        display: inline-block;

        &.success {
          background: #dcfce7;
          color: #166534;
        }

        &.warning {
          background: #fef3c7;
          color: #92400e;
        }

        &.error {
          background: #fee2e2;
          color: #991b1b;
        }
      }
    }
  }
}

// =========================== HOTEL INFORMATION ===========================
.hotel-details {
  display: flex;
  gap: 20px;
  align-items: flex-start;

  .hotel-image {
    width: 120px;
    height: 90px;
    border-radius: 8px;
    overflow: hidden;
    flex-shrink: 0;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  .hotel-content {
    flex: 1;

    h3 {
      font-size: 20px;
      font-weight: 600;
      color: #1a1a1a;
      margin-bottom: 8px;
    }

    .hotel-address {
      display: flex;
      align-items: center;
      gap: 6px;
      color: #6b7280;
      font-size: 14px;
      margin-bottom: 8px;

      .address-icon {
        width: 16px;
        height: 16px;
      }
    }

    .hotel-rating {
      margin-top: 8px;
    }
  }
}

// =========================== STAY DETAILS ===========================
.stay-info {
  .dates-section {
    display: flex;
    gap: 32px;
    align-items: center;
    flex-wrap: wrap;

    .date-item {
      display: flex;
      align-items: center;
      gap: 12px;

      .date-icon {
        width: 20px;
        height: 20px;
        color: #6366f1;
      }

      .date-content {
        display: flex;
        flex-direction: column;

        .date-label {
          font-size: 14px;
          color: #6b7280;
          font-weight: 500;
        }

        .date-value {
          font-size: 16px;
          color: #1a1a1a;
          font-weight: 600;
        }
      }
    }

    .nights-info {
      padding: 8px 16px;
      background: #f0f9ff;
      border-radius: 20px;
      border: 1px solid #e0f2fe;

      .nights-count {
        font-size: 14px;
        color: #0284c7;
        font-weight: 600;
      }
    }
  }
}

// =========================== ROOM DETAILS ===========================
.rooms-list {
  .room-item {
    background: #f8fafc;
    border-radius: 8px;
    padding: 16px;
    margin-bottom: 16px;

    &:last-child {
      margin-bottom: 0;
    }

    .room-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;

      h4 {
        font-size: 16px;
        font-weight: 600;
        color: #1a1a1a;
        margin: 0;
      }

      .room-count {
        font-size: 14px;
        color: #6b7280;
        font-weight: 500;
      }
    }

    .room-info {
      .room-name {
        font-size: 14px;
        color: #1a1a1a;
        font-weight: 500;
        margin-bottom: 8px;
      }

      .room-occupancy {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 14px;
        color: #6b7280;

        .users-icon {
          width: 16px;
          height: 16px;
        }
      }
    }
  }
}

// =========================== GUEST INFORMATION ===========================
.guest-details {
  .guest-item {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 16px;
    background: #f8fafc;
    border-radius: 8px;

    .guest-icon {
      width: 20px;
      height: 20px;
      color: #6366f1;
      margin-top: 2px;
    }

    .guest-content {
      display: flex;
      flex-direction: column;
      gap: 4px;

      .guest-name {
        font-size: 16px;
        font-weight: 600;
        color: #1a1a1a;
      }

      .guest-email,
      .guest-phone {
        font-size: 14px;
        color: #6b7280;
      }
    }
  }
}

// =========================== PRICING BREAKDOWN ===========================
.pricing-breakdown {
  .price-row {
    display: flex;
    justify-content: space-between;
    padding: 12px 0;
    border-bottom: 1px solid #f3f4f6;
    font-size: 16px;

    &:last-child {
      border-bottom: none;
    }

    &.total {
      border-top: 2px solid #e5e7eb;
      margin-top: 12px;
      padding-top: 16px;
      font-weight: 600;
      font-size: 18px;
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

// =========================== CANCELLATION POLICY ===========================
.policy-info {
  .policy-item {
    padding: 16px;
    background: #f8fafc;
    border-radius: 8px;
    margin-bottom: 12px;

    &:last-child {
      margin-bottom: 0;
    }

    .policy-content {
      .policy-date {
        display: flex;
        align-items: center;
        gap: 8px;
        font-weight: 500;
        color: #1a1a1a;
        margin-bottom: 8px;

        .policy-icon {
          width: 16px;
          height: 16px;
          color: #6366f1;
        }
      }

      .policy-penalty {
        display: flex;
        justify-content: space-between;
        font-size: 14px;

        .penalty-label {
          color: #6b7280;
        }

        .penalty-amount {
          color: #1a1a1a;
          font-weight: 500;
        }
      }
    }
  }

  .free-cancellation {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px 16px;
    background: #dcfce7;
    border-radius: 8px;
    color: #166534;
    font-weight: 500;

    .free-icon {
      width: 16px;
      height: 16px;
    }
  }
}

// =========================== IMPORTANT INFORMATION ===========================
.info-items {
  .info-item {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 16px;
    background: #fffbeb;
    border-radius: 8px;
    margin-bottom: 12px;
    border-left: 4px solid #f59e0b;

    &:last-child {
      margin-bottom: 0;
    }

    .info-icon {
      width: 20px;
      height: 20px;
      color: #f59e0b;
      margin-top: 2px;
    }

    .info-content {
      flex: 1;

      p {
        font-size: 14px;
        color: #1a1a1a;
        line-height: 1.5;
        margin: 0;
      }
    }
  }
}

// =========================== ACTION BUTTONS ===========================
.confirmation-actions {
  display: flex;
  gap: 16px;
  justify-content: center;
  flex-wrap: wrap;

  .action-btn {
    min-width: 180px;
  }
}

// =========================== STATE COMPONENTS ===========================
.loading-state,
.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  text-align: center;
  gap: 16px;
  padding: 40px;

  .error-icon {
    width: 64px;
    height: 64px;
    color: #ef4444;
  }

  h3 {
    font-size: 24px;
    font-weight: 600;
    color: #1a1a1a;
  }

  p {
    color: #6b7280;
    font-size: 16px;
  }
}

.error-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
}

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

// =========================== RESPONSIVE DESIGN ===========================
@media (max-width: 768px) {
  .confirmation-container {
    padding: 0 16px;
  }

  .confirmation-header {
    h1 {
      font-size: 24px;
    }

    .success-icon-container .success-icon {
      width: 60px;
      height: 60px;
    }
  }

  .section {
    padding: 20px 16px;
  }

  .reference-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .hotel-details {
    flex-direction: column;
    gap: 16px;

    .hotel-image {
      width: 100%;
      height: 200px;
    }
  }

  .stay-info .dates-section {
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;
  }

  .confirmation-actions {
    flex-direction: column;

    .action-btn {
      width: 100%;
    }
  }
}

// =========================== PRINT STYLES ===========================
@media print {
  .confirmation-actions {
    display: none;
  }

  .confirmation-page {
    background: white;
    padding: 0;
  }

  .confirmation-card {
    box-shadow: none;
    border: 1px solid #e5e7eb;
  }
}
</style>