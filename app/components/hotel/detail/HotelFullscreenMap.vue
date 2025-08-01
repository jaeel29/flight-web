<template>
  <div v-if="isOpen" class="fullscreen-map-modal" @click.self="closeModal">
    <div class="modal-content">
      <!-- Header -->
      <div class="modal-header">
        <div class="hotel-info">
          <h3>{{ hotel.data?.name }}</h3>
          <p>
            <Icon name="lucide:map-pin" size="16" mode="svg" />
            {{ hotel.data?.address }}, {{ hotel.data?.city }}
          </p>
        </div>
        <button class="close-button" @click="closeModal">
          <Icon name="lucide:x" size="20" mode="svg" />
        </button>
      </div>
      
      <!-- Map -->
      <div class="map-container">
        <ClientOnly>
          <MapboxMap
            map-id="hotel-fullscreen-map"
            :options="mapOptions"
            @load="onMapLoad"
          >
            <MapboxNavigationControl />
          </MapboxMap>
        </ClientOnly>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import mapboxgl from 'mapbox-gl'
import type { HotelDetailResponse } from '~/types/liteAPI/hotel-data/hotels/hotel-details'

interface Props {
  isOpen: boolean
  hotel: HotelDetailResponse
}

const props = defineProps<Props>()
const emit = defineEmits(['close'])

let markerInstance: any = null

// Map configuration for fullscreen
const mapOptions = computed(() => {
  const latitude = Number(props.hotel.data?.location?.latitude) || 51.5074
  const longitude = Number(props.hotel.data?.location?.longitude) || -0.1278
  
  // Ensure valid coordinates
  const validLat = Math.max(-90, Math.min(90, latitude))
  const validLng = Math.max(-180, Math.min(180, longitude))
  
  return {
    style: 'mapbox://styles/mapbox/streets-v11',
    center: [validLng, validLat] as [number, number],
    zoom: 15,
    attributionControl: true
  }
})

// Create hotel marker on map load
const onMapLoad = (map: any) => {
  try {
    
    const latitude = Number(props.hotel.data?.location?.latitude)
    const longitude = Number(props.hotel.data?.location?.longitude)
    
    if (latitude && longitude && !isNaN(latitude) && !isNaN(longitude)) {
      // Add default Mapbox marker to map
      markerInstance = new mapboxgl.Marker()
        .setLngLat([longitude, latitude])
        .addTo(map)
      
      // Center and zoom to hotel location
      map.flyTo({
        center: [longitude, latitude],
        zoom: 15,
        duration: 1000
      })
    }
  } catch (error) {
    console.error('Error loading fullscreen map:', error)
  }
}

// Close modal
const closeModal = () => {
  emit('close')
}

// Handle escape key
const handleEscape = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && props.isOpen) {
    closeModal()
  }
}

// Add/remove event listeners
watch(() => props.isOpen, (isOpen) => {
  if (isOpen) {
    document.addEventListener('keydown', handleEscape)
    document.body.style.overflow = 'hidden'
  } else {
    document.removeEventListener('keydown', handleEscape)
    document.body.style.overflow = ''
  }
})

// Cleanup on unmount
onUnmounted(() => {
  if (markerInstance) {
    markerInstance.remove()
  }
  document.removeEventListener('keydown', handleEscape)
  document.body.style.overflow = ''
})
</script>

<style scoped lang="scss">
.fullscreen-map-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50000;
  padding: 20px;
  
  @media (max-width: $br-mobile) {
    padding: 0;
  }
}

.modal-content {
  background: var(--white);
  border-radius: 12px;
  width: 100%;
  max-width: 1200px;
  height: 80vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  
  @media (max-width: $br-mobile) {
    height: 100vh;
    max-width: none;
    border-radius: 0;
  }
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid var(--neutral-200);
  flex-shrink: 0;
  
  @media (max-width: $br-mobile) {
    padding: 16px 20px;
  }
  
  .hotel-info {
    flex: 1;
    
    h3 {
      font-size: 20px;
      font-weight: 600;
      color: var(--headline-color);
      margin: 0 0 4px 0;
      line-height: 1.3;
      
      @media (max-width: $br-mobile) {
        font-size: 18px;
      }
    }
    
    p {
      display: flex;
      align-items: center;
      gap: 6px;
      color: var(--body-color);
      font-size: 14px;
      margin: 0;
      line-height: 1.4;
      
      svg {
        color: var(--neutral-500);
        flex-shrink: 0;
      }
      
      @media (max-width: $br-mobile) {
        font-size: 13px;
      }
    }
  }
  
  .close-button {
    background: var(--neutral-100);
    border: none;
    border-radius: 50%;
    width: 40px;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.2s ease;
    flex-shrink: 0;
    margin-left: 16px;
    
    &:hover {
      background: var(--neutral-200);
      transform: scale(1.05);
    }
    
    svg {
      color: var(--neutral-600);
    }
  }
}

.map-container {
  flex: 1;
  position: relative;
  overflow: hidden;
}

// Fix mapbox sizing for fullscreen
:deep(.mapboxgl-map) {
  width: 100% !important;
  height: 100% !important;
}

:deep(.mapboxgl-canvas-container) {
  width: 100% !important;
  height: 100% !important;
}

:deep(.mapboxgl-canvas) {
  width: 100% !important;
  height: 100% !important;
}

// Default Mapbox marker - no custom styling needed

// Popup styles removed - using default Mapbox marker

// Navigation control styling matching HotelMapView.vue exactly
:deep(.mapboxgl-ctrl-group) {
  background: var(--white);
  border-radius: 40px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  border: none;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

:deep(.mapboxgl-ctrl-zoom-in),
:deep(.mapboxgl-ctrl-zoom-out),
:deep(.mapboxgl-ctrl-compass) {
  background: var(--white);
  border: none;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  position: relative;

  &:hover {
    background: var(--neutral-100);
  }

  &:active {
    transform: scale(0.95);
  }
}

:deep(.mapboxgl-ctrl-zoom-in) {
  border-bottom: 1px solid var(--neutral-200);
}

:deep(.mapboxgl-ctrl-compass) {
  border-top: 1px solid var(--neutral-200);
}

:deep(.mapboxgl-ctrl-zoom-in .mapboxgl-ctrl-icon),
:deep(.mapboxgl-ctrl-zoom-out .mapboxgl-ctrl-icon) {
  background-image: none;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 400;
  color: var(--headline-color);
  line-height: 1;
}

:deep(.mapboxgl-ctrl-zoom-in .mapboxgl-ctrl-icon::before) {
  content: '+';
}

:deep(.mapboxgl-ctrl-zoom-out .mapboxgl-ctrl-icon::before) {
  content: '−';
}

:deep(.mapboxgl-ctrl-top-right) {
  top: 16px;
  right: 16px;
}

:deep(.mapboxgl-ctrl-group:not(:empty)) {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

:deep(.mapboxgl-ctrl button.mapboxgl-ctrl-zoom-in .mapboxgl-ctrl-icon),
:deep(.mapboxgl-ctrl button.mapboxgl-ctrl-zoom-out .mapboxgl-ctrl-icon) {
  background-image: none;
  background-size: auto;
  background-position: center;
  background-repeat: no-repeat;
}

:deep(.mapboxgl-ctrl-compass) {
  display: none !important;
}

:deep(.mapboxgl-ctrl-compass span) {
  scale: 0.7;
}

:deep(.mapboxgl-ctrl-compass:last-child) {
  box-shadow: none !important;
}
</style>