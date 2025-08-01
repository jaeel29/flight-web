<template>
  <Modal
    v-model="isOpen"
    content-class="first-land-modal"
  >
    <div class="modal-content-wrapper">
      <!-- Close button -->
      <button class="close-btn" @click="close">
        <Icon name="lucide:x" size="20" mode="svg" />
      </button>

      <!-- Animated images container -->
      <div class="images-container">
        <div class="animated-images">
          <div
            v-for="(image, index) in images"
            :key="index"
            :class="['image-card', `image-${index + 1}`, { animated: hasStarted }]"
            :style="{ animationDelay: `${0.5 + index * 0.15}s` }"
          >
            <img
              :src="`/launch-modal/${image.src}`"
              :alt="image.alt"
              loading="eager"
            />
          </div>
          
          <!-- 3D Pin icon -->
          <!-- <div class="pin-container" :class="{ animated: hasStarted }">
            <div class="pin-icon">
              <Icon name="lucide:map-pin" class="pin" />
            </div>
          </div> -->
        </div>
      </div>

      <!-- Content section -->
      <div class="content-section">
        <h2 class="title">Last-minute trip? We've got you</h2>
        <p class="subtitle">
          Real-time availability and instant booking<br />
          on verified stays.
        </p>
        
		<div class="button-container">
			<Button variant="primary" size="large" style="width: 50%;" @click="startNow">
				Start now
			</Button>
		</div>
      </div>
    </div>
  </Modal>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import Button from '~/components/ui/button.vue';

// Props
interface Props {
  modelValue: boolean
}

const props = defineProps<Props>()

// Emits
const emit = defineEmits<{
  (event: 'update:modelValue', value: boolean): void
  (event: 'start-now'): void
  (event: 'close'): void
}>()

// Data
const isOpen = ref(props.modelValue)
const hasStarted = ref(false)

const images = [
  { src: 'picture-1.png', alt: 'Tropical resort with pool' },
  { src: 'picture-2.png', alt: 'Beach resort with palm trees' },
  { src: 'picture-3.png', alt: 'Modern hotel pool' },
  { src: 'picture-4.png', alt: 'Luxury resort view' }
]

// Watch for changes
watch(() => props.modelValue, (newValue) => {
  isOpen.value = newValue
  if (newValue) {
    // Reset and trigger animation when modal opens
    hasStarted.value = false
    // Wait a bit longer for modal enter transition to start
    setTimeout(() => {
      hasStarted.value = true
    }, 200)
  }
})

watch(isOpen, (newValue) => {
  emit('update:modelValue', newValue)
})

// Animation is triggered by the watcher when modal opens, not on mount

// Methods
const close = () => {
	emit('close')
  isOpen.value = false
}

const startNow = () => {
  emit('start-now')
  close()
}
</script>

<style lang="scss">
// Override and extend modal-content styles for first land modal
.first-land-modal {
	// Override base modal padding
	padding: 0;
	
	// Set specific dimensions for first land modal
	width: 100%;
	max-width: 660px;
  	height: fit-content;
	
	// Layout styles
	display: flex;
	flex-direction: column;
	overflow: hidden;
	
	// Override border radius
	border-radius: 32px !important;
	
}

.modal-content-wrapper {
	padding: 0;
	position: relative;
	overflow: hidden;
	display: flex;
	flex-direction: column;
	height: 100%;
}

.close-btn {
	position: absolute;
	top: 20px;
	right: 20px;
	z-index: 100;
	
	@media (max-width: $br-mobile) {
		top: 16px;
		right: 16px;
	}
	
	background: var(--neutral-200);
	border: none;
	border-radius: 50%;
	width: 36px;
	height: 36px;
	display: flex;
	align-items: center;
	justify-content: center;
	cursor: pointer;
	transition: all 0.2s ease;

	&:hover {
		background: var(--neutral-300);
		transform: scale(1.05);
	}


	:deep(svg path) {
		stroke: var(--neutral-400);
		stroke-width: 2.5px;
	}
	
}

.images-container {
	position: relative;
	height: 400px;
	overflow: hidden;
	display: flex;
	align-items: center;
	justify-content: center;
	flex-shrink: 0;
	
	@media (max-width: $br-tablet) {
		height: 350px;
	}
	
	@media (max-width: $br-mobile) {
		height: 300px;
	}
}

.animated-images {
	position: relative;
	width: 100%;
	height: 100%;
	display: flex;
	align-items: center;
	justify-content: center;
}

.image-card {
	position: absolute;
	width: 200px;
	height: 200px;
	border-radius: 20px;
	transition: all 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
	transform: translate(0, 0) rotate(0deg) scale(0.7);
	opacity: 0;
	
	@media (max-width: $br-tablet) {
		width: 140px;
		height: 105px;
		border-radius: 16px;
		// border: 2px solid var(--white);
	}
	
	@media (max-width: $br-mobile) {
		width: 120px;
		height: 90px;
		border-radius: 12px;
	}

	img {
		width: 100%;
		height: 100%;
		object-fit: contain;
		transition: transform 0.3s ease;
	}

	&:hover img {
		transform: scale(1.05);
	}

	// Animation trigger
	&.animated {
		&.image-1 {
			animation: moveToPosition1 1s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
		}
		
		&.image-2 {
			animation: moveToPosition2 1s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
		}
		
		&.image-3 {
			animation: moveToPosition3 1s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
		}
		
		&.image-4 {
			animation: moveToPosition4 1s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
		}
	}
}



.content-section {
	padding: 32px;
	text-align: center;
	flex: 1;
	display: flex;
	flex-direction: column;
	background: var(--white);
	border-top: 1px solid var(--neutral-200);
	
	@media (max-width: $br-tablet) {
		padding: 32px 32px 40px;
	}
	
	@media (max-width: $br-mobile) {
		padding: 24px 24px 32px;
	}

	.title {
		font-size: 30px;
		font-weight: 550;
		color: var(--neutral-900);
		margin-bottom: 16px;
		line-height: 1.2;
		font-family: 'Onest', sans-serif;
		
		@media (max-width: $br-tablet) {
			font-size: 32px;
		}
		
		@media (max-width: $br-mobile) {
			font-size: 28px;
		}
	}

	.subtitle {
		font-size: 16px;
		color: var(--neutral-700);
		margin-bottom: 24px;
		line-height: 1.6;
		max-width: 35ch;
		margin-left: auto;
		margin-right: auto;
		
		@media (max-width: $br-tablet) {
			font-size: 16px;
			margin-bottom: 32px;
		}
		
		@media (max-width: $br-mobile) {
			font-size: 15px;
			margin-bottom: 28px;
		}
	}

	.button-container {
		display: flex;
		justify-content: center;
		align-items: center;
		width: 100%;
		margin: 0 auto;
		margin-top: 24px;
	}

	
}

// Animations
@keyframes moveToPosition1 {
	0% {
		transform: translate(0, 0) rotate(0deg) scale(0.7);
		opacity: 0;
	}
	50% {
		opacity: 1;
		transform: translate(0, 0) rotate(0deg) scale(0.8);
	}
	100% {
		opacity: 1;
		transform: translate(-160px, 0) rotate(13deg) scale(1);
		
		@media (max-width: $br-tablet) {
			transform: translate(-150px, 0) rotate(13deg) scale(1);
		}
		
		@media (max-width: $br-mobile) {
			transform: translate(-120px, 0) rotate(13deg) scale(1);
		}
	}
}

@keyframes moveToPosition2 {
	0% {
		transform: translate(0, 0) rotate(0deg) scale(0.7);
		opacity: 0;
	}
	50% {
		opacity: 1;
		transform: translate(0, 0) rotate(0deg) scale(0.8);
	}
	100% {
		opacity: 1;
		transform: translate(-40px, 0) rotate(-8deg) scale(1);
		
		@media (max-width: $br-tablet) {
			transform: translate(-50px, 0) rotate(-8deg) scale(1);
		}
		
		@media (max-width: $br-mobile) {
			transform: translate(-40px, 0) rotate(-8deg) scale(1);
		}
	}
}

@keyframes moveToPosition3 {
	0% {
		transform: translate(0, 0) rotate(0deg) scale(0.7);
		opacity: 0;
	}
	50% {
		opacity: 1;
		transform: translate(0, 0) rotate(0deg) scale(0.8);
	}
	100% {
		opacity: 1;
		transform: translate(60px, 0) rotate(15deg) scale(1.1);
		z-index: 100;
		
		@media (max-width: $br-tablet) {
			transform: translate(65px, 0) rotate(15deg) scale(1);
		}
		
		@media (max-width: $br-mobile) {
			transform: translate(50px, 0) rotate(15deg) scale(1);
		}
	}
}

@keyframes moveToPosition4 {
	0% {
		transform: translate(0, 0) rotate(0deg) scale(0.7);
		opacity: 0;
	}
	50% {
		opacity: 1;
		transform: translate(0, 0) rotate(0deg) scale(0.8);
	}
	100% {
		opacity: 1;
		transform: translate(180px, 0) rotate(-10deg) scale(1);
		
		@media (max-width: $br-tablet) {
			transform: translate(170px, 0) rotate(-10deg) scale(1);
		}
		
		@media (max-width: $br-mobile) {
			transform: translate(130px, 0) rotate(-10deg) scale(1);
		}
	}
}

@keyframes pinAppear {
	0% {
		opacity: 0;
		transform: translate(-50%, -50%) scale(0) rotate(0deg);
	}
	60% {
		opacity: 1;
		transform: translate(-50%, -50%) scale(1.1) rotate(0deg);
	}
	100% {
		opacity: 1;
		transform: translate(-50%, -50%) scale(1) rotate(0deg);
	}
}
</style>