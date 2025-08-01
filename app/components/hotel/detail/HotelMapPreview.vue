<template>
  <div class="hotel-map-preview" @click="openFullscreenMap">
    <div class="map-container">
      <ClientOnly>
        <MapboxMap
          map-id="hotel-preview-map"
          :options="mapOptions"
          @load="onMapLoad"
        >
          <!-- Remove controls for clean preview look -->
        </MapboxMap>
      </ClientOnly>
      
    </div>
  </div>
</template>

<script setup lang="ts">
import mapboxgl from 'mapbox-gl'
import type { HotelDetailResponse } from '~/types/liteAPI/hotel-data/hotels/hotel-details'

interface Props {
  hotel: HotelDetailResponse
}

const props = defineProps<Props>()
const emit = defineEmits(['open-fullscreen'])

let mapInstance: any = null
let markerInstance: any = null

// Map configuration for preview
const mapOptions = computed(() => {
  const latitude = Number(props.hotel.data?.location?.latitude) || 51.5074
  const longitude = Number(props.hotel.data?.location?.longitude) || -0.1278
  
  // Ensure valid coordinates
  const validLat = Math.max(-90, Math.min(90, latitude))
  const validLng = Math.max(-180, Math.min(180, longitude))
  
  return {
    style: 'mapbox://styles/mapbox/streets-v11',
    center: [validLng, validLat] as [number, number],
    zoom: 14,
    interactive: false,
    attributionControl: false
  }
})

// Create hotel marker on map load
const onMapLoad = (map: any) => {
  try {
    mapInstance = map
    
    const latitude = Number(props.hotel.data?.location?.latitude)
    const longitude = Number(props.hotel.data?.location?.longitude)
    
    if (latitude && longitude && !isNaN(latitude) && !isNaN(longitude)) {
      // Add default Mapbox marker to map
      markerInstance = new mapboxgl.Marker()
        .setLngLat([longitude, latitude])
        .addTo(map)
    }
  } catch (error) {
    console.error('Error loading map preview:', error)
  }
}

// Open fullscreen map
const openFullscreenMap = () => {
  emit('open-fullscreen')
}

// Cleanup on unmount
onUnmounted(() => {
  if (markerInstance) {
    markerInstance.remove()
  }
})
</script>

<style scoped lang="scss">
.hotel-map-preview {
  position: relative;
  width: 100%;
  height: 100%;
  cursor: pointer;
  overflow: hidden;
  border-radius: 8px;
  transition: all 0.3s ease;
  
  &:hover {
    transform: scale(1.02);
    
    .map-overlay {
      opacity: 1;
    }
  }
}

.map-container {
  width: 100%;
  height: 100%;
  position: relative;
  border-radius: 8px;
  overflow: hidden;
}

// Fix mapbox sizing for preview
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

// Hide attribution for clean preview
:deep(.mapboxgl-ctrl-attrib) {
  display: none !important;
}

:deep(.mapboxgl-ctrl-logo) {
  display: none !important;
}


// Default Mapbox marker - no custom styling needed

// Mobile responsive
@media (max-width: $br-mobile) {
  .map-overlay {
    .location-marker {
      width: 40px;
      height: 40px;
      
      svg {
        width: 20px;
        height: 20px;
      }
    }
    
    .view-map-text span {
      font-size: 12px;
    }
  }
  
  // Default Mapbox marker responsive adjustments handled automatically
}
</style>