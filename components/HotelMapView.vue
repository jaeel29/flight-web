<template>
  <div class="hotel-map-view">
    <div class="map-container">
      <ClientOnly>
        <MapboxMap
          ref="mapRef"
          map-id="hotel-map"
          :options="mapOptions"
          @mb-created="onMapCreated"
        >
          <MapboxNavigationControl />
          <MapboxGeolocateControl />

          <MapboxScaleControl />
        </MapboxMap>
      </ClientOnly>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Hotel } from '~/composables/useHotels'
import mapboxgl from 'mapbox-gl'
import { computed, ref, onMounted, watch } from 'vue';

interface Props {
  hotels: Hotel[]
  selectedHotelId?: string | null
}

const props = defineProps<Props>()
const emit = defineEmits(['hotel-selected', 'view-details'])

const mapRef = ref()
const mapInstance = ref()

const mapOptions = computed(() => ({
  style: 'mapbox://styles/mapbox/streets-v11',
  center: getMapCenter(),
  zoom: 12,
  pitch: 45,
  bearing: 0
}))

function getMapCenter() {
  if (props.hotels.length === 0) {
    return [-6.83765, 33.99117] // Default to Rabat, Morocco
  }

  const avgLat = props.hotels.reduce((sum, hotel) => sum + (hotel.latitude || 0), 0) / props.hotels.length
  const avgLng = props.hotels.reduce((sum, hotel) => sum + (hotel.longitude || 0), 0) / props.hotels.length

  return [avgLng, avgLat]
}

function onMapCreated(map: any) {
  mapInstance.value = map

  // Wait for map to be fully loaded
  map.on('load', () => {
    addHotelMarkers()
  })
}

function addHotelMarkers() {
  if (!mapInstance.value || props.hotels.length === 0) return

  const map = mapInstance.value

  // Remove existing sources and layers
  if (map.getSource('hotels')) {
    map.removeLayer('hotels-layer')
    map.removeSource('hotels')
  }

  // Create GeoJSON data for hotels
  const hotelFeatures = props.hotels
    .filter(hotel => hotel.latitude && hotel.longitude)
    .map(hotel => ({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [hotel.longitude, hotel.latitude]
      },
      properties: {
        id: hotel.id,
        name: hotel.name,
        price: hotel.prices?.price || hotel.minRate || 0,
        rating: hotel.star_rating || 0,
        currency: hotel.prices?.currency || hotel.currency || 'USD',
        isSelected: props.selectedHotelId === hotel.id
      }
    }))

  // Add source
  map.addSource('hotels', {
    type: 'geojson',
    data: {
      type: 'FeatureCollection',
      features: hotelFeatures
    }
  })

  // Add layer for hotel markers
  map.addLayer({
    id: 'hotels-layer',
    type: 'circle',
    source: 'hotels',
    paint: {
      'circle-radius': [
        'case',
        ['get', 'isSelected'],
        12,
        8
      ],
      'circle-color': [
        'case',
        ['get', 'isSelected'],
        '#3B82F6',
        '#EF4444'
      ],
      'circle-stroke-width': 2,
      'circle-stroke-color': '#FFFFFF'
    }
  })

  // Add click event for markers
  map.on('click', 'hotels-layer', (e: any) => {
    const feature = e.features[0]
    const hotelId = feature.properties.id

    emit('hotel-selected', hotelId)

    // Show popup
    new mapboxgl.Popup()
      .setLngLat(e.lngLat)
      .setHTML(`
        <div style="padding: 8px; min-width: 200px;">
          <h3 style="margin: 0 0 8px 0; font-size: 16px; font-weight: 600;">
            ${feature.properties.name}
          </h3>
          <p style="margin: 0 0 4px 0; color: #666;">
            Rating: ${feature.properties.rating}/5
          </p>
          <p style="margin: 0 0 8px 0; color: #2563EB; font-weight: 600;">
            ${feature.properties.currency} ${feature.properties.price}
          </p>
          <button
            onclick="window.dispatchEvent(new CustomEvent('hotel-details', { detail: { id: '${hotelId}' } }))"
            style="background: #3B82F6; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; font-size: 12px;"
          >
            View Details
          </button>
        </div>
      `)
      .addTo(map)
  })

  // Change cursor on hover
  map.on('mouseenter', 'hotels-layer', () => {
    map.getCanvas().style.cursor = 'pointer'
  })

  map.on('mouseleave', 'hotels-layer', () => {
    map.getCanvas().style.cursor = ''
  })

  // Fit map to show all hotels
  if (hotelFeatures.length > 1) {
    const bounds = new mapboxgl.LngLatBounds()
    hotelFeatures.forEach(feature => {
      bounds.extend(feature.geometry.coordinates as [number, number])
    })
    map.fitBounds(bounds, { padding: 50 })
  }
}

// Listen for hotel details event from popup
onMounted(() => {
  window.addEventListener('hotel-details', (e: any) => {
    emit('view-details', e.detail.id)
  })
})

// Watch for changes in hotels or selected hotel
watch(() => props.hotels, addHotelMarkers, { deep: true })
watch(() => props.selectedHotelId, addHotelMarkers)
</script>

<style scoped lang="scss">
.hotel-map-view {
  position: relative;
  height: 100%;
  width: 100%;
  min-height: 500px;
}

.map-container {
  width: 100%;
  height: 100%;
  min-height: 500px;
  border-radius: 12px;
  overflow: hidden;
  position: relative;
}

// Fix mapbox sizing issues
:deep(.mapboxgl-map) {
  width: 100% !important;
  height: 100% !important;
  min-height: 500px !important;
}

:deep(.mapboxgl-canvas-container) {
  width: 100% !important;
  height: 100% !important;
}

:deep(.mapboxgl-canvas) {
  width: 100% !important;
  height: 100% !important;
}

:deep(.mapboxgl-popup-content) {
  border-radius: 8px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
}

:deep(.mapboxgl-popup-anchor-bottom .mapboxgl-popup-tip) {
  border-top-color: white;
}

:deep(.mapboxgl-popup-anchor-top .mapboxgl-popup-tip) {
  border-bottom-color: white;
}
</style>