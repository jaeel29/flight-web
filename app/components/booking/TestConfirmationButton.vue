<template>
    <Button
      variant="outline"
      @click="testConfirmation"
      label="Test Confirmation Page"
      type="button"

    />
</template>

<script setup lang="ts">
import { useRouter } from 'nuxt/app'
import { useBookingStore } from '~/stores/booking'
import Button from '~/components/ui/button.vue'

const router = useRouter()
const bookingStore = useBookingStore()
const isDevelopment = process.env.NODE_ENV === 'development'

const testConfirmation = () => {
  console.log('🧪 Testing confirmation page with mock data...')

  // Mock booking data that matches the API structure
  const mockData = {
    bookingId: "BK123456789",
    clientReference: "CONF-2024-001",
    supplierBookingId: "SUP789456",
    supplierBookingName: "Grand Plaza Booking",
    supplier: "Grand Plaza Hotels",
    supplierId: 12345,
    status: "CONFIRMED",
    hotelConfirmationCode: "HTL-CONF-2024",

    // Booking dates
    checkin: "2024-12-15",
    checkout: "2024-12-18",

    // Hotel information
    hotel: {
      hotelId: "HTL001",
      name: "Grand Plaza Hotel",
      address: "123 Main Street",
      city: "New York",
      country: "United States",
      starRating: 4,
      imageUrl: "/images/hotels.png"
    },

    // Room details
    bookedRooms: [{
      roomId: "RM001",
      roomName: "Deluxe King Room",
      name: "Deluxe King Room",
      quantity: 1,
      occupancy: {
        adults: 2,
        children: 0
      },
      amount: 299.99,
      currency: "USD"
    }],

    // Guest information
    holder: {
      firstName: "John",
      lastName: "Doe",
      email: "john.doe@example.com",
      phone: "+1234567890"
    },

    // Pricing
    price: 299.99,
    sellingPrice: 299.99,
    currency: "USD",
    commission: 29.99,
    exchangeRate: 1,
    exchangeRateUsd: 1,

    // Add-ons
    addonsTotalAmount: 25.00,
    addons: [{
      addon: "Late Checkout",
      value: 25.00,
      currency: "USD",
      originalValue: 25.00,
      originalCurrency: "USD",
      expiryDate: "2024-12-18",
      addonVoucherCode: "LATE001",
      addonVoucherId: 1001,
      status: "ACTIVE"
    }],

    // Cancellation policies
    cancellationPolicies: [{
      cancelTime: "2024-12-14T15:00:00Z",
      penalty: {
        amount: 50.00,
        currency: "USD"
      },
      type: "PERCENTAGE",
      timezone: "UTC"
    }],

    lastFreeCancellationDate: "2024-12-13T15:00:00Z",

    // Additional details
    remarks: "Special request: Ocean view room preferred",
    nationality: "US",
    tag: "LEISURE",

    // Tracking
    guestId: 67890,
    trackingId: "TRK-2024-001",
    prebookId: "PB-2024-001",
    apiCommission: 5.99,
    userId: 54321,
    loyaltyGuestId: 11111,

    // Timestamps
    createdAt: "2024-12-10T10:30:00Z",
    updatedAt: "2024-12-10T10:35:00Z",
    cancelledAt: null,
    refundedAt: null,
    cancelledBy: null
  }

  // Store the mock data in Pinia store (which uses sessionStorage)
  bookingStore.setBookingConfirmation(mockData)

  console.log('✅ Mock data stored in Pinia store, navigating to confirmation page...')

  // Navigate to confirmation page
  router.push('/stays/confirmation')
}
</script>

<style scoped lang="scss">

</style>