<template>
  <div class="stripe-payment">
    <div v-if="error" class="error-message">
      <Icon name="lucide:alert-circle" class="error-icon" />
      <div class="error-content">
        <span v-if="error" class="error-text">{{ error }}</span>
        <span v-else class="error-text">Payment failed</span>
        <button @click="retryPayment" class="retry-button" type="button">
          Try Again
        </button>
      </div>
    </div>

    <form @submit.prevent="handleSubmit" class="payment-form">
      <div ref="cardElement" class="card-element"></div>

      <Button
        variant="primary"
        size="large"
        type="submit"
        :disabled="!canSubmit || isLoading"
      >
        <span v-if="isLoading">Processing...</span>
        <span v-else>Pay ${{ amount.toFixed(2) }}</span>
      </Button>
      <TestConfirmationButton />
    </form>
  </div>
</template>

<script setup lang="ts">
import Button from '~/components/ui/button.vue'
import TestConfirmationButton from '~/components/booking/TestConfirmationButton.vue'

interface Props {
  amount: number
  currency?: string
  metadata?: Record<string, string>
  guestInfo?: {
    firstName: string
    lastName: string
    email: string
    phone: string
  }
}

const props = withDefaults(defineProps<Props>(), {
  currency: 'usd',
  metadata: () => ({}),
  guestInfo: () => ({
    firstName: '',
    lastName: '',
    email: '',
    phone: ''
  })
})

const emit = defineEmits<{
  paymentSuccess: [result: { paymentIntent: any; transactionId: string }]
  paymentError: [error: string]
  paymentProcessing: [isProcessing: boolean]
}>()

const {
  initStripe,
  createElements,
  createPaymentIntent,
  processPayment,
  isLoading,
  error
} = useStripe()

const cardElement = ref<HTMLElement>()
const clientSecret = ref<string>('')
const canSubmit = ref(false)
const paymentElement = ref<any>(null)

onMounted(async () => {
  try {
    console.log('🔄 Mounting StripePaymentForm...')

    // Initialize Stripe
    await initStripe()

    // Create payment intent
    const result = await createPaymentIntent({
      amount: props.amount,
      currency: props.currency,
      metadata: props.metadata
    })

    clientSecret.value = result.clientSecret || ''

    // Create elements and mount card element
    const elements = createElements({
      clientSecret: result.clientSecret
    })

    paymentElement.value = elements.create('payment', {
      layout: 'tabs'
    })

    paymentElement.value.mount(cardElement.value!)

    paymentElement.value.on('ready', () => {
      canSubmit.value = true
      console.log('✅ Stripe Payment Element ready')
    })

    paymentElement.value.on('change', (event: any) => {
      canSubmit.value = event.complete
      if (event.error) {
        emit('paymentError', event.error.message)
      }
    })

  } catch (err: any) {
    console.error('❌ Failed to initialize payment form:', err)
    emit('paymentError', err.message || 'Failed to initialize payment')
  }
})

const handleSubmit = async () => {
  if (!canSubmit.value || !clientSecret.value) return

  emit('paymentProcessing', true)

  try {
    const result = await processPayment(clientSecret.value, {
      payment_method_data: {
        billing_details: {
          name: `${props.guestInfo?.firstName} ${props.guestInfo?.lastName}`,
          email: props.guestInfo?.email,
          phone: props.guestInfo?.phone
        }
      }
    })

    if (result.success && result.paymentIntent) {
      emit('paymentSuccess', {
        paymentIntent: result.paymentIntent,
        transactionId: result.paymentIntent.id
      })
    } else {
      emit('paymentError', result.error || 'Payment failed')
    }
  } catch (err: any) {
    console.error('❌ Payment submission failed:', err)
    emit('paymentError', err.message || 'Payment processing failed')
  } finally {
    emit('paymentProcessing', false)
  }
}

const retryPayment = async () => {
  // Reset and reinitialize
  canSubmit.value = false
  if (paymentElement.value) {
    paymentElement.value.unmount()
  }

  // Wait a bit then remount
  await nextTick()

  try {
    const elements = createElements({
      clientSecret: clientSecret.value
    })

    paymentElement.value = elements.create('payment', {
      layout: 'tabs'
    })

    paymentElement.value.mount(cardElement.value!)

    paymentElement.value.on('ready', () => {
      canSubmit.value = true
    })
  } catch (err: any) {
    emit('paymentError', err.message || 'Failed to retry payment initialization')
  }
}

onUnmounted(() => {
  if (paymentElement.value) {
    paymentElement.value.unmount()
  }
})
</script>

<style scoped lang="scss">
.stripe-payment {
  width: 100%;
}

.error-message {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  color: #ef4444;
  background: #fef2f2;
  padding: 16px;
  border-radius: 12px;
  margin-bottom: 16px;
  border: 1px solid #fecaca;

  .error-icon {
    width: 20px;
    height: 20px;
    flex-shrink: 0;
    margin-top: 2px;
  }

  .error-content {
    flex: 1;


    .error-text {
      display: block;
      font-weight: 500;
      margin-bottom: 8px;
      color: var(--black);
    }

    .retry-button {
      padding: 6px 12px;
      background: #ef4444;
      color: var(--black);
      border: none;
      border-radius: 6px;
      font-size: 12px;
      cursor: pointer;
      transition: background-color 0.2s;

      &:hover {
        background: #dc2626;
      }
    }
  }
}

.payment-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.card-element {
  /* padding: 20px; */
  /* border: 1px solid #d1d5db; */
  border-radius: 16px;
  background: white;
  transition: border-color 0.2s ease;
  margin-bottom: 32px;

  &:focus-within {
    border-color: #6366f1;
    box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
  }
}

.pay-button {
  background: #6366f1;
  color: white;
  padding: 16px 24px;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s;
  width: 100%;

  &:hover:not(:disabled) {
    background: #4f46e5;
  }

  &:disabled {
    background: #9ca3af;
    cursor: not-allowed;
    opacity: 0.6;
  }
}

// Responsive design
@media (max-width: 768px) {
  .card-element {
    padding: 12px;
  }

  .pay-button {
    padding: 14px 20px;
    font-size: 15px;
  }
}
</style>