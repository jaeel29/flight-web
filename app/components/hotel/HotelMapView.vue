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
      
      <!-- Hotel Details Card -->
      <div 
        v-if="selectedHotelForCard" 
        ref="hotelDetailsCard"
        class="hotel-details-card"
        :style="cardPosition"
        @click.stop="goToHotelDetails"
      >
        <div class="hotel-card-header">
          <div class="hotel-image">
            <img 
              :src="selectedHotelForCard.main_photo || '/images/hotels.png'" 
              :alt="selectedHotelForCard.name"
              @error="(event: any) => { event.target.src = '/images/hotels.png' }"
            />
          </div>
        </div>
        
        <div class="hotel-card-content">
          <div class="hotel-rating-stars" v-if="selectedHotelForCard.stars">
            <div class="stars-display">
              <span v-for="star in 5" :key="star" 
                    :class="['star', { filled: star <= selectedHotelForCard.stars }]">
                ★
              </span>
              <!-- <Rating :rating="selectedHotelForCard.stars" /> -->
            </div>
          </div>
          
          <div class="hotel-details">
            <h3 class="hotel-name">{{ selectedHotelForCard.name }}</h3>
            <p class="hotel-location" v-if="selectedHotelForCard.address || selectedHotelForCard.city">
              <Icon name="lucide:map-pin" size="14" />
              <span>
                {{ selectedHotelForCard.address }}{{ selectedHotelForCard.address && selectedHotelForCard.city ? ', ' : '' }}{{ selectedHotelForCard.city }}
              </span>
            </p>
          </div>
          
          <div class="hotel-pricing" v-if="getSelectedHotelPrice()">
            <div class="price-main">
              <span class="price-amount">${{ getSelectedHotelPrice().price }}</span>
              <span class="price-currency">{{ getSelectedHotelPrice().currency }}</span>
              <span class="price-period">per night</span>
            </div>
          </div>
          
          <div class="card-action">
            <span class="view-details-text">Click to view details</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { HotelData } from '~/types/liteAPI/hotel-data/hotels/hotels-list'
import { computed, ref, onUnmounted } from 'vue'
import mapboxgl from 'mapbox-gl'
import Rating from '~/components/shared/Rating.vue'

interface Props {
  hotels: HotelData[]
  selectedHotelId?: string | null
  getOfferRetailRate?: (hotelRate: any) => any
  getSuggestedSellingPrice?: (hotelRate: any) => any
  getOfferInitialPrice?: (hotelRate: any) => any
  hotelRatesData?: Map<string, any>
}

const props = defineProps<Props>()
const emit = defineEmits(['hotel-selected', 'view-details'])

// Store map instance for cleanup
let mapInstance: any = null
const markerInstances: any[] = [] // Keep for cleanup fallback
const currentZoom = ref(12)
const lastClusterState = ref<any[]>([]) // Track last clustering state

// Hotel details card state
const selectedHotelForCard = ref<HotelData | null>(null)
const cardPosition = ref<any>({})
const hotelDetailsCard = ref<HTMLElement | null>(null)
const cardTargetMarker = ref<any>(null)

// Get valid hotels with coordinates
const validHotels = computed(() => {
  return props.hotels.filter(hotel => {
    const lat = Number(hotel.latitude)
    const lng = Number(hotel.longitude)
    
    const isValid = lat && lng &&
           !isNaN(lat) && !isNaN(lng) &&
           lat !== 0 && lng !== 0 &&
           lat >= -90 && lat <= 90 &&
           lng >= -180 && lng <= 180
    
    if (!isValid) {
      console.warn(`⚠️ Invalid coordinates for hotel ${hotel.name}:`, hotel.latitude, hotel.longitude)
    }
    
    return isValid
  })
})

// Get actual price data from hotel rates or fallback to estimated price
const getPriceRange = (hotel: HotelData) => {
  // Try to get actual price data first
  if (props.hotelRatesData && props.getOfferRetailRate) {
    const hotelRateData = props.hotelRatesData.get(hotel.id)
    if (hotelRateData) {
      const retailRate = props.getOfferRetailRate(hotelRateData)
      
      if (retailRate) {
        return {
          price: Math.round(retailRate.amount),
          currency: retailRate.currency || 'USD',
          currencySymbol: retailRate.currency || 'USD'
        }
      }
    }
  }

  // Fallback to estimated price if no actual rate data available
  const { stars = 3, city = '', id } = hotel

  // Base price multipliers based on star rating
  const basePrice = stars <= 2 ? 50 :
                   stars <= 3 ? 80 :
                   stars <= 4 ? 120 : 180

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
      center: [-0.1278, 51.5074] as [number, number],
      zoom: 10,
    }
  }

  // Calculate center point from all hotels
  const avgLat = validHotels.value.reduce((sum, hotel) => sum + hotel.latitude, 0) / validHotels.value.length
  const avgLng = validHotels.value.reduce((sum, hotel) => sum + hotel.longitude, 0) / validHotels.value.length

  return {
    style: 'mapbox://styles/mapbox/streets-v11',
    center: [avgLng, avgLat] as [number, number],
    zoom: 12,
  }
})

// Balanced clustering algorithm for better UX
const getClusteredHotels = (hotels: HotelData[], zoom: number) => {
  console.log(`🔍 Clustering ${hotels.length} hotels at zoom level ${zoom}`)
  
  // Very zoomed out - show only cheapest hotel + one main cluster
  if (zoom < 8) {
    console.log('🌍 Very zoomed out - showing minimal markers')
    
    // Find cheapest hotel
    const cheapestHotel = hotels.reduce((cheapest, hotel) => {
      const currentPrice = getPriceRange(hotel).price
      const cheapestPrice = getPriceRange(cheapest).price
      return currentPrice < cheapestPrice ? hotel : cheapest
    })
    
    // Create one main cluster with all other hotels
    const otherHotels = hotels.filter(h => h.id !== cheapestHotel.id)
    
    if (otherHotels.length === 0) {
      return [{
        ...cheapestHotel,
        isCluster: false,
        clusterCount: 1,
        clusterPriceRange: getPriceRange(cheapestHotel)
      }]
    }
    
    // Calculate center of all other hotels
    const avgLat = otherHotels.reduce((sum, h) => sum + h.latitude, 0) / otherHotels.length
    const avgLng = otherHotels.reduce((sum, h) => sum + h.longitude, 0) / otherHotels.length
    
    // Calculate price range for main cluster
    const prices = otherHotels.map(h => getPriceRange(h).price)
    const minPrice = Math.min(...prices)
    const maxPrice = Math.max(...prices)
    
    return [
      // Cheapest individual hotel
      {
        ...cheapestHotel,
        isCluster: false,
        clusterCount: 1,
        clusterPriceRange: getPriceRange(cheapestHotel)
      },
      // Main cluster with all others
      {
        id: `main_cluster_${otherHotels.map(h => h.id).sort().join('_')}`,
        name: `${otherHotels.length} hotels`,
        latitude: avgLat,
        longitude: avgLng,
        stars: Math.round(otherHotels.reduce((sum, h) => sum + (h.stars || 0), 0) / otherHotels.length),
        address: `${otherHotels.length} hotels in this area`,
        city: otherHotels[0]?.city,
        country: otherHotels[0]?.country,
        main_photo: otherHotels[0]?.main_photo,
        isCluster: true,
        clusterCount: otherHotels.length,
        clusterHotels: otherHotels,
        clusterPriceRange: {
          price: minPrice,
          maxPrice: maxPrice !== minPrice ? maxPrice : undefined,
          currency: otherHotels[0]?.currency || 'USD',
          currencySymbol: otherHotels[0]?.currency === 'MAD' ? 'MAD' :
                         otherHotels[0]?.currency === 'EUR' ? 'EUR' :
                         otherHotels[0]?.currency === 'GBP' ? 'GBP' :
                         otherHotels[0]?.currency === 'USD' ? 'USD' : 'USD'
        }
      }
    ]
  }
  
  if (zoom >= 13) {
    // Show individual markers when zoomed in close
    console.log('📍 Zoom >= 13, showing individual markers')
    return hotels.map(hotel => ({
      ...hotel,
      isCluster: false,
      clusterCount: 1,
      clusterPriceRange: getPriceRange(hotel)
    }))
  }

  // Balanced clustering radius - not too aggressive
  const getClusterRadius = (zoom: number) => {
    if (zoom >= 11) return 0.003   // Close - minimal clustering, keep most individual
    if (zoom >= 9) return 0.008    // Medium close - light clustering  
    if (zoom >= 7) return 0.015    // Medium - moderate clustering
    if (zoom >= 5) return 0.03     // Far out - more clustering
    return 0.05                    // Very far out - aggressive clustering (reduced)
  }

  const clusterRadius = getClusterRadius(zoom)
  const clusters: any[] = []
  const processedHotels = new Set()

  console.log(`🎯 Using adaptive cluster radius: ${clusterRadius} degrees for zoom ${zoom}`)

  // Sort hotels by latitude for consistent processing
  const sortedHotels = [...hotels].sort((a, b) => a.latitude - b.latitude)

  sortedHotels.forEach(hotel => {
    if (processedHotels.has(hotel.id)) return

    // Find nearby hotels within the cluster radius
    const nearbyHotels = sortedHotels.filter(h => {
      if (processedHotels.has(h.id)) return false
      
      // Calculate distance between hotels
      const latDiff = Math.abs(h.latitude - hotel.latitude)
      const lngDiff = Math.abs(h.longitude - hotel.longitude)
      const distance = Math.sqrt(latDiff * latDiff + lngDiff * lngDiff)
      
      return distance <= clusterRadius
    })

    // Mark hotels as processed
    nearbyHotels.forEach(h => processedHotels.add(h.id))

    // Balanced clustering - maintain individual markers for better UX
    const shouldCluster = nearbyHotels.length >= 3 && (
      zoom < 10 ||  // Cluster 3+ when zoomed out
      (zoom < 12 && nearbyHotels.length >= 4) // Cluster 4+ when moderately zoomed in
    )

    if (nearbyHotels.length > 1 && shouldCluster) {
      // Calculate cluster center as average position for better visual balance
      const avgLat = nearbyHotels.reduce((sum, h) => sum + h.latitude, 0) / nearbyHotels.length
      const avgLng = nearbyHotels.reduce((sum, h) => sum + h.longitude, 0) / nearbyHotels.length
      
      // Calculate price range for cluster
      const prices = nearbyHotels.map(h => getPriceRange(h).price)
      const minPrice = Math.min(...prices)
      const maxPrice = Math.max(...prices)
      const anchorHotel = nearbyHotels[0]

      console.log(`🏢 Created cluster with ${nearbyHotels.length} hotels at [${avgLng}, ${avgLat}]: $${minPrice} - $${maxPrice}`)

      if (anchorHotel) {
        clusters.push({
          id: `cluster_${nearbyHotels.map(h => h.id).sort().join('_')}`,
          name: `${nearbyHotels.length} hotels`,
          latitude: avgLat,
          longitude: avgLng,
          stars: Math.round(nearbyHotels.reduce((sum, h) => sum + (h.stars || 0), 0) / nearbyHotels.length),
          address: `${nearbyHotels.length} hotels in this area`,
          city: anchorHotel.city,
          country: anchorHotel.country,
          main_photo: anchorHotel.main_photo,
          isCluster: true,
          clusterCount: nearbyHotels.length,
          clusterHotels: nearbyHotels,
          clusterPriceRange: {
            price: minPrice,
            maxPrice: maxPrice !== minPrice ? maxPrice : undefined,
            currency: anchorHotel.currency || 'USD',
            currencySymbol: anchorHotel.currency === 'MAD' ? 'MAD' :
                           anchorHotel.currency === 'EUR' ? 'EUR' :
                           anchorHotel.currency === 'GBP' ? 'GBP' :
                           anchorHotel.currency === 'USD' ? 'USD' : 'USD'
          }
        })
      }
    } else {
      // Either single hotel or nearby hotels that shouldn't be clustered
      // Add each hotel individually
      nearbyHotels.forEach(individualHotel => {
        clusters.push({
          ...individualHotel,
          isCluster: false,
          clusterCount: 1,
          clusterPriceRange: getPriceRange(individualHotel)
        })
      })
    }
  })

  console.log(`✅ Created ${clusters.length} clusters/markers from ${hotels.length} hotels`)
  
  // Ensure we have a good balance - at least 20% individual markers for UX
  const individualCount = clusters.filter(c => !c.isCluster).length
  const clusterCount = clusters.filter(c => c.isCluster).length
  const totalMarkers = clusters.length
  
  console.log(`📊 Balance: ${individualCount} individual, ${clusterCount} clusters out of ${totalMarkers} total markers`)
  
  // If we have too few individual markers, reduce clustering slightly
  if (individualCount < Math.max(2, totalMarkers * 0.2) && zoom < 11) {
    console.log('⚖️ Rebalancing to show more individual markers for better UX')
    // For very aggressive clustering situations, reduce cluster radius slightly
    return getClusteredHotels(hotels, zoom + 1) // Simulate one zoom level closer
  }
  
  return clusters
}

// Calculate smart positioning for hotel details card based on marker position
const calculateCardPositionFromMarker = (marker: any) => {
  if (!mapInstance || !marker) return {}
  
  const mapContainer = document.querySelector('.map-container')
  if (!mapContainer) return {}
  
  // Get marker element position
  const markerElement = marker.getElement()
  if (!markerElement) return {}
  
  const markerRect = markerElement.getBoundingClientRect()
  const containerRect = mapContainer.getBoundingClientRect()
  
  // Calculate marker position relative to map container
  const clickX = markerRect.left + markerRect.width / 2 - containerRect.left
  const clickY = markerRect.bottom - containerRect.top
  
  const cardWidth = 280 // Expected card width
  const padding = 10 // Gap between badge and card
  
  // Always center horizontally with the price badge
  const left = clickX - cardWidth / 2
  
  // Always position below the price badge
  const top = clickY + padding
  
  return {
    position: 'absolute',
    left: `${left}px`,
    top: `${top}px`,
    zIndex: 20000
  }
}

// Update card position when map moves
const updateCardPosition = () => {
  if (cardTargetMarker.value && selectedHotelForCard.value) {
    cardPosition.value = calculateCardPositionFromMarker(cardTargetMarker.value)
  }
}

// Show hotel details card
const showHotelDetailsCard = (hotel: HotelData, marker: any) => {
  selectedHotelForCard.value = hotel
  cardTargetMarker.value = marker
  cardPosition.value = calculateCardPositionFromMarker(marker)
}

// Hide hotel details card
const hideHotelDetailsCard = () => {
  selectedHotelForCard.value = null
  cardPosition.value = {}
  cardTargetMarker.value = null
}

// Navigate to hotel details page
const goToHotelDetails = () => {
  if (selectedHotelForCard.value) {
    emit('view-details', selectedHotelForCard.value)
    hideHotelDetailsCard()
  }
}

// Get price information for selected hotel
const getSelectedHotelPrice = () => {
  if (!selectedHotelForCard.value) return null
  return getPriceRange(selectedHotelForCard.value)
}

// Create styled Mapbox markers with clustering
const createClusteredMarkers = () => {
  console.log('Creating clustered Mapbox markers for', validHotels.value.length, 'hotels')

  // Guard against empty hotel list
  if (validHotels.value.length === 0) {
    console.log('No hotels to display on map')
    return
  }

  // Clear existing markers first
  cleanupMarkers()

  // Get clustered hotels based on current zoom level
  const clusteredData = getClusteredHotels(validHotels.value, currentZoom.value)
  console.log(`📍 Creating ${clusteredData.length} markers (clusters + individual)`)

  // Create markers for clustered data
  clusteredData.forEach(item => {
    const markerElement = document.createElement('div')
    
    if (item.isCluster) {
      console.log(`🏢 Creating cluster marker for ${item.clusterCount} hotels at [${item.longitude}, ${item.latitude}]`)
      
      // Cluster marker styling with size variation and z-index based on cluster size
      const isLargeCluster = item.clusterCount >= 5
      markerElement.className = `custom-marker cluster-marker ${isLargeCluster ? 'large-cluster' : ''}`
      
      // Set z-index based on cluster size - larger clusters get higher z-index
      const baseZIndex = 10000
      const clusterZIndex = baseZIndex + item.clusterCount
      markerElement.style.zIndex = clusterZIndex.toString()
      
      markerElement.innerHTML = `
        <div class="cluster-badge" style="z-index: ${clusterZIndex}">
          <div class="cluster-count">${item.clusterCount}</div>
        </div>
      `

      // Cluster click handler - zoom in to reveal individual hotels
      markerElement.addEventListener('click', () => {
        const targetZoom = Math.min(currentZoom.value + 2, 16)
        mapInstance.flyTo({
          center: [Number(item.longitude), Number(item.latitude)],
          zoom: targetZoom,
          duration: 1000
        })
      })
    } else {
      console.log(`🏨 Creating individual marker for ${item.name} at [${item.longitude}, ${item.latitude}]`)
      
      // Individual hotel marker styling with lower z-index than clusters
      markerElement.className = `custom-marker ${props.selectedHotelId === item.id ? 'selected' : ''}`
      const priceInfo = item.clusterPriceRange
      
      // Individual markers get higher z-index to appear on top of clusters
      const individualZIndex = 15000
      markerElement.style.zIndex = individualZIndex.toString()
      
      markerElement.innerHTML = `
        <div class="price-badge" style="z-index: ${individualZIndex}">
          <span class="price-text">${priceInfo.currencySymbol} ${Math.round(priceInfo.price).toLocaleString()}</span>
        </div>
      `

      // Individual hotel click handler
      markerElement.addEventListener('click', (event) => {
        event.stopPropagation()
        emit('hotel-selected', item.id)
        
        // Find the original hotel and show details card only
        const selectedHotel = props.hotels.find(h => h.id === item.id)
        if (selectedHotel) {
          // We'll pass the marker after it's created
          setTimeout(() => {
            const currentMarker = markerInstances.find(m => m.hotelId === item.id)?.instance
            if (currentMarker) {
              showHotelDetailsCard(selectedHotel, currentMarker)
            }
          }, 0)
        }
      })
    }

    // Create Mapbox marker
    const marker = new mapboxgl.Marker(markerElement)
      .setLngLat([Number(item.longitude), Number(item.latitude)])
      .addTo(mapInstance)

    // Store marker for cleanup
    markerInstances.push({
      app: null,
      instance: marker,
      hotelId: item.id,
      isCluster: item.isCluster
    })
  })

  // Auto-fit map to show all markers (only on initial load)
  if (validHotels.value.length > 0 && (currentZoom.value === 12 || currentZoom.value === mapOptions.value.zoom)) {
    console.log('🗺️ Auto-fitting map bounds to show all markers')
    const bounds = new mapboxgl.LngLatBounds()

    validHotels.value.forEach(hotel => {
      bounds.extend([hotel.longitude, hotel.latitude])
    })

    mapInstance.fitBounds(bounds, {
      padding: 80,
      maxZoom: 15,
      duration: 0
    })
  }

  console.log(`✅ Successfully created ${clusteredData.length} clustered markers`)
}

// Clean up markers
const cleanupMarkers = () => {
  // Clean up custom marker instances
  markerInstances.forEach(({ app, instance }) => {
    if (instance && instance.remove) {
      instance.remove()
    }
    if (app && app.unmount) {
      app.unmount()
    }
  })
  markerInstances.length = 0
}

// Handle zoom changes with smart marker updates
const handleZoomEnd = () => {
  if (!mapInstance) return

  const newZoom = mapInstance.getZoom()
  const previousZoom = currentZoom.value
  currentZoom.value = newZoom
  
  console.log(`Zoom changed from ${previousZoom} to ${newZoom}`)
  
  // Get new clustering state
  const newClusterState = getClusteredHotels(validHotels.value, newZoom)
  
  // Compare with previous state to see if clustering logic changed
  const needsReclustering = !arraysEqual(lastClusterState.value, newClusterState, 
    (a, b) => a.id === b.id && a.isCluster === b.isCluster && a.clusterCount === b.clusterCount)
  
  if (needsReclustering) {
    console.log('🔄 Reclustering markers due to cluster state change')
    lastClusterState.value = newClusterState
    createClusteredMarkers()
  } else {
    console.log('✅ No reclustering needed - markers move smoothly with map')
  }
}

// Helper function to compare arrays
const arraysEqual = <T>(a: T[], b: T[], compare: (x: T, y: T) => boolean): boolean => {
  if (a.length !== b.length) return false
  return a.every((item, index) => {
    const otherItem = b[index]
    return otherItem !== undefined && compare(item, otherItem)
  })
}

// Map load handler with default Mapbox markers
const onMapLoad = (map: any) => {
  mapInstance = map
  currentZoom.value = map.getZoom()

  console.log('🗺️ Map loaded:', map)
  console.log('🏨 Total hotels:', props.hotels.length)
  console.log('✅ Valid hotels with coordinates:', validHotels.value.length)
  
  // Debug hotel coordinates
  validHotels.value.forEach((hotel, index) => {
    console.log(`🏨 Hotel ${index + 1}: ${hotel.name} at [${hotel.longitude}, ${hotel.latitude}]`)
  })

  // Wait for the map to fully initialize before creating markers
  setTimeout(() => {
    console.log('⏰ Creating clustered Mapbox markers after map initialization...')
    const initialClusterState = getClusteredHotels(validHotels.value, currentZoom.value)
    lastClusterState.value = initialClusterState
    createClusteredMarkers()
  }, 100)

  // Listen for zoom changes (minimal handling since Mapbox handles clustering)
  map.on('zoomend', handleZoomEnd)
  
  // Listen for map clicks to hide hotel details card
  map.on('click', () => {
    hideHotelDetailsCard()
  })
  
  // Listen for map movements to update card position
  map.on('move', updateCardPosition)
  map.on('zoom', updateCardPosition)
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
  // transition: all 0.2s ease;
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

// Custom marker styles matching PriceMarker design
:deep(.custom-marker) {
  cursor: pointer;
  // transition: transform 0.1s ease-out; 
  user-select: none;
  transform: translateX(-50%);
  will-change: transform; // Optimize for frequent transforms
}

:deep(.custom-marker:hover) {
  transform: translateX(-50%) scale(1.05);
}

:deep(.price-badge) {
  background: var(--white);
  border-radius: 80px;
  padding: 4px 10px;
  position: relative;
  transition: all 0.15s ease-out; // Slightly faster for better responsiveness
  white-space: nowrap;
  cursor: pointer;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.18), 0px 2px 4px 0px rgba(0, 0, 0, 0.18), 0px 0px 0px 1px rgba(0, 0, 0, 0.08);
  min-width: fit-content;
  display: inline-block;
  z-index: 15000;
  will-change: transform; // Optimize for frequent transforms
}

:deep(.price-text) {
  color: var(--neutral-900);
  font-size: 14px;
  font-weight: 550;
  line-height: 1.5;
  font-family: Inter, system-ui, -apple-system, sans-serif;
}

// Hover effect for price badge
:deep(.custom-marker:hover .price-badge) {
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.25), 0px 4px 8px 0px rgba(0, 0, 0, 0.25), 0px 0px 0px 1px rgba(0, 0, 0, 0.12);
  transform: scale(1.02);
}

// Selected state - dark like Airbnb
:deep(.custom-marker.selected .price-badge) {
  background: var(--neutral-12, #000);
  color: var(--white);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}

:deep(.custom-marker.selected .price-text) {
  color: var(--white);
}

// Cluster marker styling
:deep(.cluster-marker) {
  cursor: pointer;
  // transition: all 0.2s ease;
  user-select: none;
  transform: translateX(-50%);
}

:deep(.cluster-marker:hover) {
  transform: translateX(-50%) scale(1.05);
}

:deep(.cluster-badge) {
  background: var(--white);
  border: 1px solid var(--neutral-400);
  border-radius: 12px;
  width: 24px;
  height: 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
  transition: all 0.2s ease;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2), 0px 2px 8px 0px rgba(0, 0, 0, 0.18), 0px 0px 0px 1px rgba(0, 0, 0, 0.1);
}

:deep(.cluster-count) {
  color: var(--white);
  font-size: 16px;
  font-weight: 700;
  line-height: 1;
  font-family: Inter, system-ui, -apple-system, sans-serif;
  display: none;
}

:deep(.cluster-price) {
  color: var(--white);
  font-size: 10px;
  font-weight: 500;
  line-height: 1;
  font-family: Inter, system-ui, -apple-system, sans-serif;
  text-align: center;
  margin-top: 2px;
  max-width: 44px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

// Hover effect for cluster badge
:deep(.cluster-marker:hover .cluster-badge) {
  background: var(--neutral-200);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.35);
  transform: scale(1.1);
}

// Large clusters get bigger styling
// :deep(.cluster-marker.large-cluster .cluster-badge) {
//   width: 30px;
//   height: 18px;
//   border-radius: 15px;
// }

// :deep(.cluster-marker.large-cluster .cluster-count) {
//   font-size: 14px;
// }

// :deep(.cluster-marker.large-cluster .cluster-price) {
//   font-size: 11px;
//   max-width: 54px;
// }

// Hotel Details Card
.hotel-details-card {
  background: var(--white);
  width: 280px;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
  font-family: Inter, system-ui, -apple-system, sans-serif;
  pointer-events: auto;
  transition: all 0.2s ease;
  overflow: hidden;
  cursor: pointer;
  
  &:hover {
    transform: scale(1.02);
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.2);
  }
}

.hotel-card-header {
  .hotel-image {
    width: 100%;
    height: 140px;
    overflow: hidden;
    position: relative;
    
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.2s ease;
    }
  }
}

.hotel-card-content {
  padding: 16px;
  
  .hotel-rating-stars {
    margin-bottom: 8px;
    
    .stars-display {
      display: flex;
      gap: 2px;
      
      .star {
        color: var(--neutral-300);
        font-size: 14px;
        
        &.filled {
          color: #FFD700;
        }
      }
    }
  }
  
  .hotel-details {
    margin-bottom: 12px;
    
    .hotel-name {
      font-size: 16px;
      font-weight: 600;
      color: var(--neutral-900);
      margin: 0 0 6px 0;
      line-height: 1.3;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    
    .hotel-location {
      display: flex;
      align-items: center;
      gap: 4px;
      color: var(--neutral-600);
      font-size: 13px;
      margin: 0;
      line-height: 1.4;
      
      span {
        display: -webkit-box;
        -webkit-line-clamp: 1;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      
      :deep(svg) {
        flex-shrink: 0;
        color: var(--neutral-500);
      }
    }
  }
  
  .hotel-pricing {
    margin-bottom: 12px;
    
    .price-main {
      display: flex;
      align-items: baseline;
      gap: 4px;
      
      .price-amount {
        font-size: 18px;
        font-weight: 700;
        color: var(--primary-600);
      }
      
      .price-currency {
        font-size: 14px;
        font-weight: 500;
        color: var(--neutral-700);
      }
      
      .price-period {
        font-size: 12px;
        color: var(--neutral-500);
      }
    }
  }
  
  .card-action {
    .view-details-text {
      font-size: 12px;
      color: var(--primary-600);
      font-weight: 500;
    }
  }
}
</style>