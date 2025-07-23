// Copy and paste this in browser console to test booking confirmation
// Make sure you're on any page of your app first

// Mock booking data
const mockBookingData = {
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
};

// Store in sessionStorage and navigate
sessionStorage.setItem('completedBooking', JSON.stringify(mockBookingData));
window.location.href = '/stays/confirmation';