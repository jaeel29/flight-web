<template>
  <div class="hotel-map-view">
    <div class="map-container">
      <ClientOnly>
        <MapboxMap
          map-id="hotel-map"
          :options="mapOptions"
          @load="onMapLoad"
        >
          <MapboxNavigationControl />
          <!-- <MapboxGeolocateControl /> -->
          <!-- <MapboxScaleControl /> -->
        </MapboxMap>
      </ClientOnly>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { LiteAPIHotelData } from '~/types/liteAPI/hotel-data/hotels/hotels-list'
import { computed, ref, createApp, onUnmounted } from 'vue'
import mapboxgl from 'mapbox-gl'
import PriceMarker from '~/components/shared/priceMarker.vue'

interface Props {
  hotels: LiteAPIHotelData[]
  selectedHotelId?: string | null
}

const props = defineProps<Props>()
const emit = defineEmits(['hotel-selected', 'view-details'])

// Store map instance and marker instances for cleanup
let mapInstance: any = null
const markerInstances: any[] = []
const currentZoom = ref(12)

// Get valid hotels with coordinates
const validHotels = computed(() => {
  return props.hotels.filter(hotel => {
    // Filter out hotels with invalid coordinates (0,0 or null/undefined)
    return hotel.latitude && hotel.longitude &&
           hotel.latitude !== 0 && hotel.longitude !== 0 &&
           hotel.latitude >= -90 && hotel.latitude <= 90 &&
           hotel.longitude >= -180 && hotel.longitude <= 180
  })
})

// Generate consistent price ranges for hotels based on star rating
const generatePriceRange = (hotel: Hotel) => {
  const { star_rating = 3, city = '', country = '', id } = hotel

  // Base price multipliers based on star rating
  const basePrice = star_rating <= 2 ? 50 :
                   star_rating <= 3 ? 80 :
                   star_rating <= 4 ? 120 : 180

  // City-based multipliers (you can expand this)
  const cityMultiplier = city.toLowerCase().includes('casablanca') ? 1.2 :
                        city.toLowerCase().includes('marrakech') ? 1.1 :
                        city.toLowerCase().includes('rabat') ? 1.1 :
                        city.toLowerCase().includes('fes') ? 0.9 :
                        city.toLowerCase().includes('tangier') ? 1.0 :
                        city.toLowerCase().includes('london') ? 2.5 :
                        city.toLowerCase().includes('paris') ? 2.2 :
                        city.toLowerCase().includes('new york') ? 2.8 :
                        city.toLowerCase().includes('tokyo') ? 1.8 : 1.0

  // Create a deterministic random factor based on hotel ID
  const hashCode = (str: string) => {
    let hash = 0
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i)
      hash = ((hash << 5) - hash) + char
      hash = hash & hash // Convert to 32-bit integer
    }
    return hash
  }

  // Generate consistent random factor between 0.8 and 1.2 based on hotel ID
  const hash = Math.abs(hashCode(id || hotel.name || ''))
  const randomFactor = 0.8 + (hash % 40) / 100 // 0.8 to 1.2

  const estimatedPrice = Math.round(basePrice * cityMultiplier * randomFactor)

    return {
    price: estimatedPrice,
    currency: hotel.currency || 'USD',
    currencySymbol: hotel.currency === 'MAD' ? 'MAD' :
                   hotel.currency === 'EUR' ? 'EUR' :
                   hotel.currency === 'GBP' ? 'GBP' :
                   hotel.currency === 'USD' ? 'USD' : 'USD'
  }
}

// Calculate map center based on hotels
const mapOptions = computed(() => {
  if (validHotels.value.length === 0) {
    // Default to London if no valid hotels
    return {
      style: 'mapbox://styles/mapbox/streets-v11',
      center: [-0.1278, 51.5074],
      zoom: 10,
    }
  }

  // Calculate center point from all hotels
  const avgLat = validHotels.value.reduce((sum, hotel) => sum + hotel.latitude, 0) / validHotels.value.length
  const avgLng = validHotels.value.reduce((sum, hotel) => sum + hotel.longitude, 0) / validHotels.value.length

  return {
    style: 'mapbox://styles/mapbox/streets-v11',
    center: [avgLng, avgLat],
    zoom: 12,
  }
})

// Cluster hotels based on zoom level and proximity
const getClusteredHotels = (hotels: LiteAPIHotelData[], zoom: number) => {
  if (zoom >= 12) {
    // Show individual markers when zoomed in
    return hotels.map(hotel => ({
      ...hotel,
      isCluster: false,
      clusterCount: 1,
      clusterPriceRange: generatePriceRange(hotel)
    }))
  }

  // Simple clustering based on geographic proximity
  const clusters: any[] = []
  const clusterRadius = zoom >= 10 ? 0.01 : zoom >= 8 ? 0.05 : 0.1 // degrees

  const processedHotels = new Set()

  hotels.forEach(hotel => {
    if (processedHotels.has(hotel.id)) return

    // Find nearby hotels
    const nearbyHotels = hotels.filter(h => {
      if (processedHotels.has(h.id)) return false
      const distance = Math.sqrt(
        Math.pow(h.latitude - hotel.latitude, 2) +
        Math.pow(h.longitude - hotel.longitude, 2)
      )
      return distance <= clusterRadius
    })

    // Mark as processed
    nearbyHotels.forEach(h => processedHotels.add(h.id))

    if (nearbyHotels.length > 1) {
      // Create cluster
      const avgLat = nearbyHotels.reduce((sum, h) => sum + h.latitude, 0) / nearbyHotels.length
      const avgLng = nearbyHotels.reduce((sum, h) => sum + h.longitude, 0) / nearbyHotels.length

      // Calculate price range for cluster
      const prices = nearbyHotels.map(h => generatePriceRange(h).price)
      const minPrice = Math.min(...prices)
      const maxPrice = Math.max(...prices)

      clusters.push({
        id: `cluster_${hotel.id}`,
        name: `${nearbyHotels.length} hotels`,
        latitude: avgLat,
        longitude: avgLng,
        star_rating: Math.round(nearbyHotels.reduce((sum, h) => sum + (h.stars || 0), 0) / nearbyHotels.length),
        address: `${nearbyHotels.length} hotels in this area`,
        city: hotel.city,
        country: hotel.country,
        main_photo_url: hotel.main_photo,
        isCluster: true,
        clusterCount: nearbyHotels.length,
        clusterHotels: nearbyHotels,
                clusterPriceRange: {
          price: minPrice,
          maxPrice: maxPrice,
          currency: hotel.currency || 'USD',
          currencySymbol: hotel.currency === 'MAD' ? 'MAD' :
                         hotel.currency === 'EUR' ? 'EUR' :
                         hotel.currency === 'GBP' ? 'GBP' :
                         hotel.currency === 'USD' ? 'USD' : 'USD'
        }
      })
    } else {
      // Single hotel
      clusters.push({
        ...hotel,
        isCluster: false,
        clusterCount: 1,
        clusterPriceRange: generatePriceRange(hotel)
      })
    }
  })

  return clusters
}

// Create custom price markers using Vue components
const createCustomMarkers = () => {
  const clusteredHotels = getClusteredHotels(validHotels.value, currentZoom.value)

  const hotelsToDisplay = clusteredHotels.length > 0 ? clusteredHotels : [
    {
      id: 'test-1',
      name: 'Central London Hotel',
      latitude: 51.5074,
      longitude: -0.1278,
      star_rating: 4,
      address: '123 London St, London',
      city: 'London',
      country: 'UK',
      main_photo_url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400',
      phone: '+44 20 7946 0958',
      web: 'https://example.com',
      email: 'info@example.com',
      fax: '',
      zip_code: 'SW1A 1AA',
      isCluster: false,
      clusterCount: 1,
      clusterPriceRange: { price: 200, currency: 'USD', currencySymbol: 'USD' }
    }
  ]

  console.log('Creating custom markers for', hotelsToDisplay.length, 'hotels/clusters')
  console.log('Current zoom level:', currentZoom.value)

  hotelsToDisplay.forEach((hotel: any, index: number) => {
    const priceInfo = hotel.clusterPriceRange
    const displayPrice = hotel.isCluster && priceInfo.maxPrice > priceInfo.price
      ? priceInfo.price // Show min price for clusters
      : priceInfo.price

    console.log(
      `Creating marker ${index + 1}:`,
      hotel.name,
      'Cluster:', hotel.isCluster,
      'Count:', hotel.clusterCount,
      'Price:', displayPrice,
      'Coordinates:', [hotel.longitude, hotel.latitude]
    )

    // Validate coordinates
    if (!hotel.longitude || !hotel.latitude || hotel.longitude === 0 || hotel.latitude === 0) {
      console.error('❌ Invalid coordinates for hotel:', hotel.name, hotel.longitude, hotel.latitude)
      return
    }

    // Create container for the Vue component
    const markerContainer = document.createElement('div')
    markerContainer.setAttribute('data-hotel-id', hotel.id)

        // Store coordinates for validation
    const hotelCoordinates = [hotel.longitude, hotel.latitude]

    // Create Vue app instance for the marker
    const markerApp = createApp(PriceMarker, {
      // Required props for PriceMarker
      hotelId: hotel.id,
      hotelName: hotel.name,
      imageUrl: hotel.main_photo || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400',
      address: hotel.address,
      distance: `${Math.round(Math.random() * 5 + 1)} km from center`,
      rating: hotel.stars || 0,
      ratingText: (hotel.stars || 0) >= 4 ? 'Excellent' : (hotel.stars || 0) >= 3 ? 'Good' : 'Average',
      reviewCount: Math.round(Math.random() * 500 + 50),
      city: hotel.city,
      country: hotel.country,
      feature1: hotel.isCluster ? `${hotel.clusterCount} hotels` : 'Free WiFi',
      feature2: hotel.isCluster ? 'Various amenities' : 'Breakfast included',
      availabilityText: hotel.isCluster ? 'Multiple options available' : 'Limited availability',
      priceDetails: hotel.isCluster && priceInfo.maxPrice > priceInfo.price
        ? `${priceInfo.currencySymbol}${priceInfo.price} - ${priceInfo.currencySymbol}${priceInfo.maxPrice} per night`
        : `${priceInfo.currencySymbol}${priceInfo.price} per night`,

      // Marker configuration - ensure coordinates are properly formatted
      coordinates: hotelCoordinates,
      price: displayPrice,
      currency: priceInfo.currencySymbol,
      isSelected: props.selectedHotelId === hotel.id,
      size: hotel.isCluster ? 'large' : 'medium',
      variant: hotel.isCluster ? 'primary' : 'default',
      map: mapInstance,

      // Event handlers
      onMarkerCreated: (marker: any) => {
        const actualCoords = marker.getLngLat()
        console.log('✅ Marker created for:', hotel.name)
        console.log('📍 Actual marker position:', [actualCoords.lng, actualCoords.lat])
        console.log('🎯 Expected position:', hotelCoordinates)

        // Verify the marker is at the correct position
        const coordsMatch = Math.abs(actualCoords.lng - hotelCoordinates[0]) < 0.0001 &&
                           Math.abs(actualCoords.lat - hotelCoordinates[1]) < 0.0001

        if (!coordsMatch) {
          console.error('❌ Marker position mismatch for:', hotel.name)
          console.error('Expected:', hotelCoordinates)
          console.error('Actual:', [actualCoords.lng, actualCoords.lat])
        }
      },

      onClick: (hotelId: string, coordinates: [number, number], event: MouseEvent) => {
        console.log('Hotel marker clicked:', hotelId, 'Is cluster:', hotel.isCluster)

        if (hotel.isCluster) {
          // For clusters, zoom in to show individual hotels
          mapInstance.easeTo({
            center: coordinates,
            zoom: Math.min(currentZoom.value + 2, 16),
            duration: 1000
          })
        } else {
          // For individual hotels, emit selection
          emit('hotel-selected', hotelId)

          // Find the original hotel and emit view-details event
          const selectedHotel = props.hotels.find(h => h.id === hotelId)
          if (selectedHotel) {
            emit('view-details', selectedHotel)
          }
        }
      }
    })

    // Mount the component
    const markerInstance = markerApp.mount(markerContainer)

    console.log('Marker mounted for:', hotel.name, 'at coordinates:', hotelCoordinates)

    // Store reference for cleanup
    markerInstances.push({
      app: markerApp,
      instance: markerInstance,
      hotelId: hotel.id
    })
  })

    // Auto-fit map to show all markers (only on initial load)
  if (hotelsToDisplay.length > 0 && currentZoom.value === 12) {
    console.log('🗺️ Auto-fitting map bounds to show all markers')
    const bounds = new mapboxgl.LngLatBounds()

    hotelsToDisplay.forEach(hotel => {
      console.log(`📍 Adding to bounds: ${hotel.name} at [${hotel.longitude}, ${hotel.latitude}]`)
      bounds.extend([hotel.longitude, hotel.latitude])
    })

    console.log('🎯 Final bounds:', bounds.toArray())

    mapInstance.fitBounds(bounds, {
      padding: 80,
      maxZoom: 15,
      duration: 0 // No animation to prevent positioning issues
    })
  }

  console.log(`✅ Successfully created ${markerInstances.length} custom markers`)

  // Verify markers are positioned correctly
  console.log('🔍 Verifying marker positioning...')
  console.log('🗺️ Map center:', mapInstance.getCenter())
  console.log('🔍 Map zoom:', mapInstance.getZoom())
  console.log('🎯 Map bounds:', mapInstance.getBounds().toArray())


}

// Clean up markers
const cleanupMarkers = () => {
  markerInstances.forEach(({ app, instance }) => {
    if (instance.remove) {
      instance.remove()
    }
    app.unmount()
  })
  markerInstances.length = 0
}

// Handle zoom changes to update clustering only when crossing clustering thresholds
const handleZoomEnd = () => {
  if (!mapInstance) return

  const newZoom = mapInstance.getZoom()
  const oldZoom = currentZoom.value

  // Only recreate markers when crossing clustering thresholds
  const shouldClusterOld = oldZoom < 12
  const shouldClusterNew = newZoom < 12

  // Only recreate if clustering state changed
  if (shouldClusterOld !== shouldClusterNew) {
    currentZoom.value = newZoom
    console.log('Clustering state changed at zoom:', newZoom, 'Recreating markers...')

    // Recreate markers with new clustering
    cleanupMarkers()
    createCustomMarkers()
  } else {
    currentZoom.value = newZoom
  }
}

// Map load handler with custom markers
const onMapLoad = (map: any) => {
  mapInstance = map
  currentZoom.value = map.getZoom()

  console.log('🗺️ Map loaded:', map)
  console.log('🏨 Total hotels:', props.hotels.length)
  console.log('✅ Valid hotels with coordinates:', validHotels.value.length)

  // Wait for the map to fully initialize before creating markers
  setTimeout(() => {
    console.log('⏰ Creating markers after map initialization...')
    createCustomMarkers()
  }, 100)

  // Listen for zoom changes
  map.on('zoomend', handleZoomEnd)
}

// Cleanup on unmount
onUnmounted(() => {
  cleanupMarkers()
})
</script>

<style scoped lang="scss">
.hotel-map-view {
  position: relative;
  height: 100%;
  width: 100%;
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

// Ensure custom markers and popups are properly styled
:deep(.price-marker-container) {
  position: relative;
  z-index: 1;
}

:deep(.price-marker-container.popup-active) {
  z-index: 10001;
}

:deep(.hotel-popup-card) {
  z-index: 10002;
}

// Custom styling for MapboxNavigationControl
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
  transition: all 0.2s ease;
  position: relative;

  &:hover {
    background: var(--neutral-100);
  }

  &:active {
    /* transform: scale(0.95); */
  }
}

:deep(.mapboxgl-ctrl-zoom-in) {
  border-bottom: 1px solid var(--neutral-200);
}

:deep(.mapboxgl-ctrl-compass) {
  border-top: 1px solid var(--neutral-200);
}

// Custom icons for zoom controls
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

// Position the control in the top right
:deep(.mapboxgl-ctrl-top-right) {
  top: 16px;
  right: 16px;
}

// Remove default styles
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