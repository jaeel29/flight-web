<template>
  <div ref="markerElement" class="price-marker-container" :class="{ 'popup-active': showPopup }">
    <!-- Price Marker -->
    <div
      class="price-marker"
      :class="{
        selected: isSelected,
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

    <!-- Popup Card -->
    <div
      v-if="showPopup"
      ref="popupElement"
      class="hotel-popup-card"
      :style="popupStyle"
      tabindex="-1"
      @keydown.esc="closePopup"
    >
      <button class="close-btn" @click="closePopup">×</button>

      <!-- Image Section -->
      <div class="hotel-card-image">
        <img :src="hotel.main_photo || '/default-hotel.jpg'" :alt="hotel.name" />
        
        <!-- Action buttons -->
        <div class="action-buttons">
          <button class="heart-btn">♡</button>
        </div>
      </div>

      <!-- Property Details -->
      <div class="hotel-card-content">
        <div class="property-header">
          <h3 class="property-title">{{ hotel.name }}</h3>
          <div v-if="hotel.rating" class="rating">
            <span class="star">★</span>
            <span class="rating-score">{{ hotel.rating }}</span>
          </div>
        </div>

        <p class="property-subtitle">{{ hotel.city }}</p>
        <p v-if="hotel.address" class="property-distance">{{ hotel.address }}</p>

        <div class="property-pricing">
          <span class="current-price">{{ formattedPrice }}</span>
          <span class="price-period">per night</span>
        </div>

        <button class="view-details-btn" @click="handleViewDetails">
          View Details
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import { onClickOutside } from '@vueuse/core'
import type { LiteAPIHotelData } from '~/types/liteAPI/hotel-data/hotels/hotels-list'
import mapboxgl from 'mapbox-gl'

interface Props {
  hotel: LiteAPIHotelData
  isSelected?: boolean
  coordinates: [number, number]
  map?: mapboxgl.Map
}

const props = withDefaults(defineProps<Props>(), {
  isSelected: false,
})

const emit = defineEmits<{
  click: [hotelId: string, coordinates: [number, number], event: MouseEvent]
  'view-details': [hotelId: string]
}>()

const markerElement = ref<HTMLElement>()
const isHovered = ref(false)
const showPopup = ref(false)
const popupElement = ref<HTMLElement | null>(null)
let mapboxMarker: mapboxgl.Marker | null = null

// Format price for display (placeholder since price comes from rates API)
const formattedPrice = computed(() => {
  return 'Loading...'
})

// Handle marker click
const handleMarkerClick = (event: MouseEvent) => {
  showPopup.value = !showPopup.value
  
  // Focus the popup when it opens
  if (showPopup.value) {
    nextTick(() => {
      popupElement.value?.focus()
    })
  }

  emit('click', props.hotel.id, props.coordinates, event)
}

// Handle view details button click
const handleViewDetails = () => {
  emit('view-details', props.hotel.id)
  closePopup()
}

// Close popup
const closePopup = () => {
  showPopup.value = false
}

// Click outside to close popup
onClickOutside(popupElement, () => {
  if (showPopup.value) {
    closePopup()
  }
})

// Create Mapbox marker
const createMarker = () => {
  if (!props.map || !markerElement.value) return

  mapboxMarker = new mapboxgl.Marker({
    element: markerElement.value,
    anchor: 'bottom',
  })
    .setLngLat(props.coordinates)
    .addTo(props.map)
}

// Remove Mapbox marker
const removeMarker = () => {
  if (mapboxMarker) {
    mapboxMarker.remove()
    mapboxMarker = null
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

  return {
    position: 'absolute' as const,
    top: '100%',
    left: '50%',
    marginTop: '15px',
    zIndex: 10002,
    opacity: 1,
  }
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
      createMarker()
    }
  }
)

// Watch for selection changes
watch(() => props.isSelected, (newValue) => {
  if (!newValue) {
    showPopup.value = false
  }
})

onMounted(() => {
  if (props.map) {
    createMarker()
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
  padding: 6px 12px;
  font-weight: 600;
  font-size: 14px;
  color: var(--neutral-900);
  position: relative;
  transition: all 0.2s ease;
  white-space: nowrap;
  cursor: pointer;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.18);
  border: 1px solid red;
}

/* Selected state - dark like design system */
.price-marker.selected .price-badge {
  background: var(--neutral-900);
  color: var(--white);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}

.price-text {
  font-family: var(--font-inter);
  font-weight: 600;
  color: var(--neutral-900);
  
}

/* Popup Card Styles */
.hotel-popup-card {
  background: white;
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

.close-btn {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.9);
  color: #222;
  border: none;
  font-size: 14px;
  cursor: pointer;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  transition: background-color 0.2s ease;
}

.close-btn:hover {
  background: white;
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

.action-buttons {
  position: absolute;
  top: 8px;
  left: 8px;
}

.heart-btn {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.9);
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  transition: background-color 0.2s ease;
}

.heart-btn:hover {
  background: white;
}

/* Content Section */
.hotel-card-content {
  padding: 12px;
}

.property-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 4px;
}

.property-title {
  font-size: 15px;
  font-weight: 600;
  color: #222;
  margin: 0;
  line-height: 1.2;
  flex: 1;
  margin-right: 8px;
}

.rating {
  display: flex;
  align-items: center;
  gap: 2px;
  font-size: 12px;
}

.star {
  color: #000;
  font-size: 12px;
}

.rating-score {
  font-weight: 600;
  color: #222;
}

.property-subtitle {
  font-size: 14px;
  color: #717171;
  margin: 0 0 2px 0;
  line-height: 1.2;
}

.property-distance {
  font-size: 14px;
  color: #717171;
  margin: 0 0 8px 0;
}

.property-pricing {
  display: flex;
  align-items: baseline;
  gap: 4px;
  font-size: 14px;
  margin-bottom: 12px;
}

.current-price {
  color: #222;
  font-weight: 600;
}

.price-period {
  color: #717171;
  font-weight: 400;
}

.view-details-btn {
  width: 100%;
  padding: 8px 16px;
  background: var(--primary-500);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.view-details-btn:hover {
  background: var(--primary-600);
}
</style>