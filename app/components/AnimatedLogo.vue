<template>
  <div class="animated-logo" :class="{ 'is-animating': isAnimating }">
    <svg
      width="41"
      height="40"
      viewBox="0 0 41 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      class="logo-svg"
    >
      <!-- Main location pin outline - reversed direction (starts from opposite end) -->
      <path
        ref="mainPath"
        d="M16.1265 30.0706C17.8228 31.7656 19.5559 33.1123 20.9171 33.9967C25.3429 31.1214 33.6991 23.3589 31.9401 14.6311C31.4045 11.9812 28.6324 6.06375 20.9171 6.00391C13.2018 6.06375 10.4298 11.9812 9.89415 14.6311C9.11529 18.4956 10.3195 22.1708 12.2876 25.3163"
        stroke="currentColor"
        stroke-width="3"
        stroke-linecap="round"
        stroke-linejoin="round"
        class="path-main"
        fill="none"
        :style="{
          strokeDasharray: mainPathLength,
          strokeDashoffset: mainPathOffset
        }"
      />

      <!-- First diagonal line - reversed direction, animated second (blue to green) -->
      <path
        ref="path1"
        d="M12.3796 25.4457L25.6121 16.1055"
        stroke="currentColor"
        stroke-width="3"
        stroke-linecap="round"
        class="path-1"
        :style="{
          strokeDasharray: path1Length,
          strokeDashoffset: path1Offset
        }"
      />

      <!-- Second diagonal line - original path, animated third (yellow to purple) -->
      <path
        ref="path2"
        d="M20.5218 19.1054L15.493 15.7256"
        stroke="currentColor"
        stroke-width="3"
        stroke-linecap="round"
        class="path-2"
        :style="{
          strokeDasharray: path2Length,
          strokeDashoffset: path2Offset
        }"
      />

    </svg>

    <!-- Control buttons for testing -->
    <div v-if="showControls" class="animation-controls">
      <button @click="startAnimation" :disabled="isAnimating" class="control-btn">
        {{ isAnimating ? 'Animating...' : 'Start Animation' }}
      </button>
      <button @click="resetAnimation" class="control-btn">
        Reset
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'

interface Props {
  autoStart?: boolean
  duration?: number
  showControls?: boolean
  loop?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  autoStart: false,
  duration: 3000,
  showControls: false,
  loop: true
})

// Template refs
const mainPath = ref<SVGPathElement>()
const path1 = ref<SVGPathElement>()
const path2 = ref<SVGPathElement>()

// Animation state
const isAnimating = ref(false)

// Path lengths for dash animation
const mainPathLength = ref(0)
const path1Length = ref(0)
const path2Length = ref(0)

// Path offsets for animation - start hidden
const mainPathOffset = ref(1000) // Start with a large offset to ensure hidden
const path1Offset = ref(1000)
const path2Offset = ref(1000)

let animationTimeout: NodeJS.Timeout | null = null

// Calculate path lengths and set proper initial hidden state
const calculatePathLengths = () => {
  if (mainPath.value) {
    mainPathLength.value = mainPath.value.getTotalLength()
    mainPathOffset.value = mainPathLength.value // Hide initially
  }
  if (path1.value) {
    path1Length.value = path1.value.getTotalLength()
    path1Offset.value = path1Length.value // Hide initially
  }
  if (path2.value) {
    path2Length.value = path2.value.getTotalLength()
    path2Offset.value = path2Length.value // Hide initially
  }
}


// Start the animation sequence with forward and reverse phases
const startAnimation = async () => {
  if (isAnimating.value) return

  // Reset all paths first (without transitions)
  resetAnimation()
  await nextTick()
  
  // Now enable animations
  isAnimating.value = true
  await nextTick()
  
  const stepDuration = props.duration / 6 // 6 steps total (3 forward + 3 reverse)

  // FORWARD ANIMATION (Drawing - wait for each to complete)
  // Step 1: Draw pin outline first
  setTimeout(() => {
    mainPathOffset.value = 0
    
    // Step 2: Wait for mainPath to finish, then draw first diagonal line
    setTimeout(() => {
      path1Offset.value = 0
      
      // Step 3: Wait for path1 to finish, then draw second diagonal line
      setTimeout(() => {
        path2Offset.value = 0
      }, 800 + 100) // Wait for path1 animation (0.8s) + small delay
      
    }, 1000 + 100) // Wait for mainPath animation (1s) + small delay
    
  }, 0)

  // Pause at full visibility (wait for all forward animations to complete)
  setTimeout(() => {
    // REVERSE ANIMATION (Erasing in reverse order - wait for each to complete)
    // Step 4: Erase second diagonal line first (path2)
    setTimeout(() => {
      path2Offset.value = path2Length.value

      // Step 5: Wait for path2 to finish, then erase first diagonal line (path1)
      setTimeout(() => {
        path1Offset.value = path1Length.value

        // Step 6: Wait for path1 to finish, then erase pin outline (mainPath)
        setTimeout(() => {
          mainPathOffset.value = mainPathLength.value

          // Restart the cycle after mainPath finishes erasing
          setTimeout(() => {
            if (props.loop) {
              // Reset animation state and restart
              isAnimating.value = false
              setTimeout(() => startAnimation(), 100)
            } else {
              isAnimating.value = false
            }
          }, 1000 + 500) // Wait for mainPath animation (1s) + small delay

        }, 800 + 300) // Wait for path1 animation (0.8s) + small delay

      }, 800 + 100) // Wait for path2 animation (0.8s) + small delay

    }, 0)

  }, 1000 + 100 + 800 + 100 + 800 + 800) // Wait for mainPath + delay + path1 + delay + path2 + pause
}

// Reset animation to initial state
const resetAnimation = () => {
  isAnimating.value = false

  if (animationTimeout) {
    clearTimeout(animationTimeout)
    animationTimeout = null
  }

  // Reset path offsets
  mainPathOffset.value = mainPathLength.value
  path1Offset.value = path1Length.value
  path2Offset.value = path2Length.value

}

// Initialize component
onMounted(async () => {
  await nextTick()
  
  // Calculate path lengths first
  calculatePathLengths()
  
  // Then set proper initial hidden state
  resetAnimation()
  
  // Small delay to ensure DOM is ready
  await nextTick()

  if (props.autoStart) {
    setTimeout(startAnimation, 100)
  }
})

// Expose methods for parent components
defineExpose({
  startAnimation,
  resetAnimation,
  isAnimating
})
</script>

<style scoped lang="scss">
.animated-logo {
  display: inline-block;

  .logo-svg {
    width: 100%;
    height: 100%;
    color: currentColor;
  }

  .path-main,
  .path-1,
  .path-2 {
    transition: none; // Disable transitions initially
  }

  &.is-animating {
    .path-main,
    .path-1,
    .path-2 {
      transition: stroke-dashoffset 0.8s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .path-main {
      transition-duration: 1s; // Pin outline takes a bit longer
    }

    .path-1 {
      transition-duration: 0.8s; // First diagonal
    }

    .path-2 {
      transition-duration: 0.8s; // Second diagonal
    }
  }

  .animated-dot {
    transition: all 0.3s ease;
    filter: drop-shadow(0 0 3px currentColor);
    animation: pulse 2s infinite;
  }

  &.is-animating {
    .animated-dot {
      animation: pulse 1s infinite, float 2s ease-in-out infinite;
    }
  }

  .animation-controls {
    margin-top: 16px;
    display: flex;
    gap: 8px;
    justify-content: center;

    .control-btn {
      padding: 8px 16px;
      border: 1px solid currentColor;
      background: transparent;
      color: currentColor;
      border-radius: 6px;
      cursor: pointer;
      font-size: 14px;
      transition: all 0.2s ease;

      &:hover:not(:disabled) {
        background: currentColor;
        color: white;
      }

      &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
    }
  }
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.7;
    transform: scale(1.2);
  }
}

@keyframes float {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-2px);
  }
}

// Size variants
.animated-logo {
  &.size-sm {
    width: 24px;
    height: 24px;
  }

  &.size-md {
    width: 41px;
    height: 40px;
  }

  &.size-lg {
    width: 64px;
    height: 62px;
  }

  &.size-xl {
    width: 82px;
    height: 80px;
  }
}

// Color variants
.animated-logo {
  &.color-primary {
    color: #6366f1;
  }

  &.color-success {
    color: #10b981;
  }

  &.color-warning {
    color: #f59e0b;
  }

  &.color-white {
    color: white;
  }
}
</style>