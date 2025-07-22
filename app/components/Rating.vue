<template>
  <div class="rating-component" :class="componentClasses">
    <div class="rating-stars" :style="{ width: starsContainerWidth }">
      <Icon
        v-for="index in starsToRender"
        :key="index"
        :name="getIconName(index)"
        :size="size"
        :class="getStarClass(index)"
        @click="interactive ? handleRatingClick(index) : null"
      />
    </div>

    <div v-if="showLabel && totalRatings" class="rating-label">
      <span class="rating-value">{{ displayValue }}</span>
      <span class="separator">•</span>
      <span class="rating-count">{{ formattedTotalRatings }} Ratings</span>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, watch } from 'vue'

interface Props {
  modelValue?: number
  size?: number
  maxRating?: number
  interactive?: boolean
  showLabel?: boolean
  totalRatings?: number
  precision?: number
  preview?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: 0,
  size: 16,
  maxRating: 5,
  interactive: false,
  showLabel: false,
  totalRatings: 0,
  precision: 1,
  preview: false,
})

const emit = defineEmits<{
  'update:modelValue': [value: number]
  'rating-change': [value: number]
}>()

// Reactive value
const value = ref(props.modelValue)

// Computed properties
const componentClasses = computed(() => ({
  'rating-interactive': props.interactive,
}))

const starsToRender = computed(() => {
  if (props.interactive) {
    // For interactive mode, show all maxRating stars
    return props.maxRating
  }
  
  // For display mode, only render necessary stars
  if (value.value === 0) {
    return 1 // Show at least one star even for 0 rating
  }
  
  // Calculate stars needed based on rating and precision
  if (props.precision === 0.5) {
    return Math.ceil(value.value)
  } else {
    return Math.ceil(value.value)
  }
})

const starsContainerWidth = computed(() => {
  if (props.interactive) {
    // For interactive, use full width
    return 'auto'
  }
  
  // Calculate dynamic width based on stars to render
  const starWidth = props.size + 2 // size + small gap
  return `${starsToRender.value * starWidth}px`
})

const displayValue = computed(() => {
  if (props.precision === 0.5) {
    return (Math.round(value.value * 2) / 2).toFixed(1)
  }
  return value.value.toString()
})

const formattedTotalRatings = computed(() => {
  if (props.totalRatings >= 1000) {
    return (props.totalRatings / 1000).toFixed(1) + 'K'
  }
  return props.totalRatings.toString()
})

// Star logic
const getIconName = (index: number) => {
  const difference = value.value - (index - 1)

  if (difference >= 1) {
    return props.preview ? 'lucide:star' : 'icons:star-filled'
  } else if (difference > 0 && props.precision === 0.5) {
    return props.preview ? 'lucide:star' : 'icons:star-half'
  } else {
    return props.preview ? 'lucide:star' : 'icons:star'
  }
}

const getStarClass = (index: number) => {
  const classes = ['rating-star']
  const difference = value.value - (index - 1)

  if (difference >= 1) {
    classes.push('filled')
  } else if (difference > 0 && props.precision === 0.5) {
    classes.push('half-filled')
  } else {
    classes.push('empty')
  }

  if (props.interactive) {
    classes.push('interactive')
  }

  return classes.join(' ')
}

// Event handlers
const handleRatingClick = (rating: number) => {
  if (!props.interactive) return

  value.value = rating
  emit('update:modelValue', rating)
  emit('rating-change', rating)
}

// Watchers
watch(
  () => props.modelValue,
  (newValue) => {
    value.value = newValue
  }
)
</script>

<style scoped lang="scss">
.rating-component {
  display: flex;
  align-items: center;
  gap: 8px;
}

.rating-stars {
  display: flex;
  /* gap: 2px; */
  align-items: center;
  transition: width 0.3s ease;
}

.rating-star {
  transition: all 0.2s ease;
  cursor: default;

  &.interactive {
    cursor: pointer;

    &:hover {
      transform: scale(1.1);
    }
  }

  &.filled {
    color: #ff9900;
    fill: currentColor;
  }

  &.half-filled {
    color: #ffd700;
    fill: currentColor;
  }

  &.empty {
    color: rgba(255, 255, 255, 0.2);
    fill: currentColor;
  }
}

.rating-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: var(--neutral-600, #6b7280);

  .rating-value {
    font-weight: 600;
    color: var(--headline-color, #1a1a1a);
  }

  .separator {
    color: var(--neutral-400, #9ca3af);
  }

  .rating-count {
    color: var(--neutral-600, #6b7280);
  }
}
</style>