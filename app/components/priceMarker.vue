<template>
  <div ref="markerElement" class="price-marker-container" :class="{ 'popup-active': showPopup }">
    <!-- Price Marker -->
    <div
      class="price-marker"
      :class="{
        selected: showPopup,
        hover: isHovered,
      }"
      @click="handleMarkerClick"
      @mouseenter="isHovered = true"
      @mouseleave="isHovered = false"
    >
      <div class="price-badge">
        <span class="price-text">{{ formattedPrice }}</span>
      </div>
    </div>

    <!-- Popup Card - No teleport, positioned within map -->
    <div
      v-if="showPopup"
      ref="popupElement"
      class="hotel-popup-card"
      :style="popupStyle"
      tabindex="-1"
      @keydown.esc="closePopup"
      @click="handleMarkerCardClick"
    >
      <!-- Image Gallery -->
      <div class="hotel-card-image">
        <img :src="imageUrl" :alt="hotelName" />

        <!-- Image dots -->
        <div class="image-dots">
          <div class="dot active"></div>
          <div class="dot"></div>
          <div class="dot"></div>
          <div class="dot"></div>
        </div>

        <!-- Action buttons - Heart and Close -->
        <div class="action-buttons">
          <button class="heart-btn" @click.stop="toggleHeart">
            <Icon name="lucide:heart" size="16" />
          </button>
          <button class="close-btn" @click.stop="closePopup">
            <Icon name="lucide:x" size="16" />
          </button>
        </div>
      </div>

      <!-- Property Details -->
      <div class="hotel-card-content">
                <div class="property-header">
          <h3 class="property-title">{{ hotelName }}</h3>
          <div v-if="rating" class="rating-header">
            <span class="star">★</span>
            <span class="rating-score">{{ rating }}</span>
            <span v-if="reviewCount" class="review-count">({{ reviewCount }})</span>
          </div>
        </div>

        <p class="property-subtitle">{{ ratingText }}</p>
        <p v-if="address" class="property-address">{{ address }}</p>
        <p v-if="distance" class="property-distance">{{ distance }}</p>

        <div v-if="feature1 || feature2" class="property-features">
          <span v-if="feature1" class="feature-tag">{{ feature1 }}</span>
          <span v-if="feature2" class="feature-tag">{{ feature2 }}</span>
        </div>

        <div v-if="availabilityText" class="availability-text">
          {{ availabilityText }}
        </div>

        <div class="property-pricing">
          <span class="original-price">MAD{{ Math.round(price * 1.15).toLocaleString() }}</span>
          <span class="current-price">MAD{{ price.toLocaleString() }}</span>
          <span class="price-period">{{ priceDetails || 'per night' }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { onClickOutside } from '@vueuse/core'

interface PriceMarkerWithPopupProps {
  // Hotel data properties
  hotelId: string
  hotelName: string
  imageUrl: string
  address: string
  distance: string
  rating: number
  ratingText: string
  reviewCount: number
  city: string
  country: string
  feature1?: string
  feature2?: string
  availabilityText?: string
  priceDetails: string

  // Marker properties
  coordinates: [number, number]
  price: number
  currency?: string
  isSelected?: boolean
  clickable?: boolean
  size?: 'small' | 'medium' | 'large'
  variant?: 'default' | 'dark' | 'primary'
  map?: any // Mapbox map instance
}

const props = withDefaults(defineProps<PriceMarkerWithPopupProps>(), {
  currency: '$',
  isSelected: false,
  clickable: true,
  size: 'medium',
  variant: 'default',
})

const emit = defineEmits<{
  click: [hotelId: string, coordinates: [number, number], event: MouseEvent]
  hover: [isHovered: boolean]
  markerCreated: [marker: any]
  markerDestroyed: []
}>()

const markerElement = ref<HTMLElement>()
const isHovered = ref(false)
const showPopup = ref(false)
const popupElement = ref<HTMLElement | null>(null)
let mapboxMarker: any = null

// Format price for display
const formattedPrice = computed(() => {
  return `${props.currency} ${Math.round(props.price).toLocaleString()}`
})

// Handle marker click
const handleMarkerClick = (event: MouseEvent) => {
  console.log('handleMarkerClick triggered for:', props.hotelId)
  console.log('Current showPopup state:', showPopup.value)

  if (props.clickable) {
    showPopup.value = !showPopup.value
    console.log('New showPopup state:', showPopup.value)

    // Focus the popup when it opens
    if (showPopup.value) {
      nextTick(() => {
        popupElement.value?.focus()
      })
    }


  }
}

const handleMarkerCardClick = (event: MouseEvent) => {
  console.log('handleMarkerClick triggered for:', props.hotelId)
  emit('click', props.hotelId, props.coordinates, event)
}

// Close popup
const closePopup = () => {
  showPopup.value = false
}

// Toggle heart/favorite state
const toggleHeart = () => {
  // Add favorite functionality here if needed
  console.log('Heart toggled for hotel:', props.hotelId)
}

// Click outside to close popup
onClickOutside(popupElement, () => {
  if (showPopup.value) {
    closePopup()
  }
})

// Create Mapbox marker
const createMarker = async () => {
  if (!props.map || !markerElement.value) {
    console.error('❌ Missing map or marker element for:', props.hotelId)
    return
  }

  try {
    const mapboxgl = await import('mapbox-gl')
    const Marker = mapboxgl.default?.Marker || mapboxgl.Marker

    // Create the marker with proper positioning
    mapboxMarker = new Marker({
      element: markerElement.value,
      anchor: 'bottom',
    })
      .setLngLat(props.coordinates)
      .addTo(props.map)

    console.log('✅ Marker created for:', props.hotelId, 'at', props.coordinates)
    emit('markerCreated', mapboxMarker)
  } catch (error) {
    console.error('❌ Failed to create Mapbox marker for:', props.hotelId, error)
  }
}

// Remove Mapbox marker
const removeMarker = () => {
  if (mapboxMarker) {
    mapboxMarker.remove()
    mapboxMarker = null
    emit('markerDestroyed')
  }
}

// Update marker position
const updatePosition = () => {
  if (mapboxMarker) {
    mapboxMarker.setLngLat(props.coordinates)
  }
}

// Popup positioning
const popupStyle = computed(() => {
  if (!showPopup.value) {
    return { display: 'none' }
  }

  const offset = 15

  // Simple relative positioning within the marker container
  const style = {
    position: 'absolute' as const,
    top: '100%',
    left: '50%',
    marginTop: `${offset}px`,
    zIndex: 10002,
    opacity: 1,
    // Don't override transform here, let CSS handle it consistently
  }

  return style
})

// Watch for coordinate changes
watch(() => props.coordinates, updatePosition, { deep: true })

// Watch for map changes
watch(
  () => props.map,
  (newMap, oldMap) => {
    if (oldMap && mapboxMarker) {
      removeMarker()
    }
    if (newMap) {
      nextTick(() => {
        createMarker()
      })
    }
  }
)

onMounted(() => {
  if (props.map) {
    // Wait for next tick to ensure DOM is ready
    nextTick(() => {
      createMarker()
    })
  }
})

onUnmounted(() => {
  removeMarker()
})

// Expose methods for external control
defineExpose({
  updatePosition,
  remove: removeMarker,
  getMarker: () => mapboxMarker,
})
</script>

<style scoped>
.price-marker-container {
  position: relative;
  display: inline-block;
  z-index: 1;
}

.price-marker-container.popup-active {
  z-index: 10001;
}

.price-marker {
  position: relative;
  display: inline-block;
  cursor: pointer;
  transition: transform 0.2s ease;
  user-select: none;
  z-index: 10;
}

.price-marker:hover {
  transform: scale(1.05);
}

.price-marker.selected {
  transform: scale(1.1);
}

.price-badge {
  background: var(--white);
  border-radius: 80px;
  padding: 4px 10px;
  position: relative;
  transition: all 0.2s ease;
  white-space: nowrap;
  cursor: pointer;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.18), 0px 2px 4px 0px rgba(0, 0, 0, 0.18), 0px 0px 0px 1px rgba(0, 0, 0, 0.08);
}

/* Selected state - dark like Airbnb */
.price-marker.selected .price-badge {
  background: var(--neutral-12, #000);
  color: var(--white);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}

.price-text {
  color: var(--neutral-10);
  font-size: 14px;
  font-weight: 550;
  line-height: 1.5;

}

/* Popup Card Styles */
.hotel-popup-card {
  background: var(--white);
  border-radius: 20px;
  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.28);
  overflow: hidden;
  width: 300px;
  animation: fadeInUp 0.3s ease;
  z-index: 10002;

  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  margin-top: 15px;
  cursor: pointer;
}


@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
}

/* Image Section */
.hotel-card-image {
  position: relative;
  height: 200px;
  overflow: hidden;
}

.hotel-card-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.image-dots {
  position: absolute;
  bottom: 12px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 4px;
}

.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.6);
  transition: background-color 0.2s ease;
}

.dot.active {
  background: white;
}

.action-buttons {
  position: absolute;
  top: 12px;
  right: 12px;
  display: flex;
  gap: 8px;
}

.heart-btn,
.close-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.9);
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  backdrop-filter: blur(10px);
}

.heart-btn:hover,
.close-btn:hover {
  background: white;
  transform: scale(1.05);
}

.heart-btn svg,
.close-btn svg {
  color: var(--headline-color);
}

/* Content Section */
.hotel-card-content {
  padding: 16px;
  position: relative;
}

.property-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 6px;
}

.property-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--headline-color);
  margin: 0;
  line-height: 1.3;
  flex: 1;
  margin-right: 8px;
}

.rating-header {
  display: flex;
  align-items: center;
  gap: 2px;
  font-size: 12px;
  flex-shrink: 0;
}

.star {
  color: var(--black);
  font-size: 12px;
}

.rating-score {
  font-weight: 600;
  color: var(--headline-color);
}

.review-count {
  color: var(--body-color);
  font-weight: 400;
}

.property-subtitle {
  font-size: 14px;
  color: var(--body-color);
  margin: 0 0 4px 0;
  line-height: 1.2;
}

.property-address {
  font-size: 14px;
  color: var(--body-color);
  margin: 0 0 4px 0;
  line-height: 1.2;
}

.property-distance {
  font-size: 14px;
  color: var(--body-color);
  margin: 0 0 8px 0;
  line-height: 1.2;
}

.property-features {
  display: flex;
  gap: 6px;
  margin-bottom: 8px;
  flex-wrap: wrap;
}

.feature-tag {
  background: var(--neutral-100);
  color: var(--headline-color);
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.availability-text {
  font-size: 12px;
  color: #d93900;
  font-weight: 500;
  margin-bottom: 8px;
}

.property-pricing {
  display: flex;
  align-items: baseline;
  gap: 4px;
  font-size: 14px;
  margin-bottom: 8px;
}

.original-price {
  color: var(--body-color);
  text-decoration: line-through;
  font-weight: 400;
}

.current-price {
  color: var(--headline-color);
  font-weight: 600;
}

.price-period {
  color: var(--body-color);
  font-weight: 400;
}
</style>
