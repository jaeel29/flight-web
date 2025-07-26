<template>
	<div v-if="visible && images.length > 0" class="image-carousel-overlay" @click="handleClose">
		<div class="image-carousel-modal" @click.stop>
			<!-- Header -->
			<div class="carousel-header">
				<button @click="handleClose" class="close-button">
					<Icon name="lucide:x" size="20" />
				</button>
				<div class="image-counter">
					{{ currentIndex + 1 }} / {{ images.length }}
				</div>
				<div class="carousel-actions">
					<button class="action-button">
						<Icon name="lucide:share" size="20" />
					</button>
					<button class="action-button">
						<Icon name="lucide:heart" size="20" />
					</button>
				</div>
			</div>

			<!-- Main Image -->
			<div class="carousel-main-image">
				<button 
					v-if="showPrevButton"
					@click="previousImage" 
					class="nav-button nav-button-left"
				>
					<Icon name="lucide:chevron-left" size="20" mode="svg" />
				</button>
				<img
					:src="images[currentIndex] || '/images/hotels.png'"
					:alt="`Hotel image ${currentIndex + 1}`"
					@error="onImageError"
					class="carousel-image"
				/>
				<button 
					v-if="showNextButton"
					@click="nextImage" 
					class="nav-button nav-button-right"
				>
					<Icon name="lucide:chevron-right" size="20" mode="svg" />
				</button>
			</div>

			<!-- Thumbnails -->
			<div class="carousel-thumbnails">
				<div
					v-for="(image, index) in images"
					:key="index"
					class="thumbnail"
					:class="{ active: index === currentIndex }"
					@click="goToImage(index)"
				>
					<img :src="image" :alt="`Thumbnail ${index + 1}`" @error="onImageError" />
				</div>
			</div>
		</div>
	</div>
</template>

<script lang="ts" setup>
import { ref, watch, onMounted, onUnmounted, computed } from 'vue';

interface Props {
	visible: boolean;
	images: string[];
	initialIndex?: number;
}

interface Emits {
	(event: 'close'): void;
	(event: 'update:visible', value: boolean): void;
}

const props = withDefaults(defineProps<Props>(), {
	initialIndex: 0,
});

const emit = defineEmits<Emits>();

const currentIndex = ref(props.initialIndex);

// Computed properties for navigation visibility
const showPrevButton = computed(() => currentIndex.value > 0);
const showNextButton = computed(() => currentIndex.value < props.images.length - 1);

// Handle image error
const onImageError = (event: Event) => {
	const target = event.target as HTMLImageElement;
	target.src = '/images/hotels.png';
};

// Navigation methods
const nextImage = () => {
	if (currentIndex.value < props.images.length - 1) {
		currentIndex.value++;
	}
	// Remove looping - don't go back to first image
};

const previousImage = () => {
	if (currentIndex.value > 0) {
		currentIndex.value--;
	}
	// Remove looping - don't go to last image
};

const goToImage = (index: number) => {
	if (index >= 0 && index < props.images.length) {
		currentIndex.value = index;
	}
};

// Handle close
const handleClose = () => {
	emit('close');
	emit('update:visible', false);
};

// Keyboard navigation
const handleKeydown = (event: KeyboardEvent) => {
	if (!props.visible) return;

	switch (event.key) {
		case 'Escape':
			handleClose();
			break;
		case 'ArrowLeft':
			if (showPrevButton.value) {
				previousImage();
			}
			break;
		case 'ArrowRight':
			if (showNextButton.value) {
				nextImage();
			}
			break;
	}
};

// Watch for changes in props
watch(() => props.initialIndex, (newIndex) => {
	currentIndex.value = Math.max(0, Math.min(newIndex, props.images.length - 1));
});

watch(() => props.visible, (visible) => {
	if (visible) {
		// Prevent body scroll when modal is open
		document.body.style.overflow = 'hidden';
	} else {
		// Restore body scroll
		document.body.style.overflow = 'auto';
	}
});

// Initialize on mount
onMounted(() => {
	window.addEventListener('keydown', handleKeydown);
});

// Cleanup on unmount
onUnmounted(() => {
	window.removeEventListener('keydown', handleKeydown);
	// Ensure body scroll is restored if modal is open
	document.body.style.overflow = 'auto';
});
</script>

<style scoped lang="scss">
// Image Carousel Modal Styles
.image-carousel-overlay {
	position: fixed;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	background: rgba(0, 0, 0, 0.95);
	z-index: 9999;
	display: flex;
	align-items: center;
	justify-content: center;
	backdrop-filter: blur(4px);
}

.image-carousel-modal {
	width: 100%;
	height: 100%;
	display: flex;
	flex-direction: column;
	position: relative;
}

.carousel-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 16px 24px;

	.close-button {
		background: rgba(255, 255, 255, 0.1);
		border: none;
		border-radius: 50%;
		width: 44px;
		height: 44px;
		display: flex;
		align-items: center;
		justify-content: center;
		color: var(--white);
		cursor: pointer;
		transition: all 0.3s ease;

		&:hover {
			background: rgba(255, 255, 255, 0.2);
		}
	}

	.image-counter {
		color: var(--white);
		font-size: 16px;
		font-weight: 500;
		background: rgba(0, 0, 0, 0.5);
		padding: 8px 16px;
		border-radius: 20px;
		backdrop-filter: blur(4px);
	}

	.carousel-actions {
		display: flex;
		gap: 8px;

		.action-button {
			background: rgba(255, 255, 255, 0.1);
			border: none;
			border-radius: 50%;
			width: 44px;
			height: 44px;
			display: flex;
			align-items: center;
			justify-content: center;
			color: var(--white);
			cursor: pointer;
			transition: all 0.3s ease;

			&:hover {
				background: rgba(255, 255, 255, 0.2);
			}
		}
	}
}

.carousel-main-image {
	flex: 1;
	display: flex;
	align-items: center;
	justify-content: center;
	position: relative;
	overflow: hidden;
	padding: 24px;

	.carousel-image {
		max-width: 100%;
		max-height: 90%;
		object-fit: contain;
		border-radius: 12px;
	}

	.nav-button {
		position: absolute;
		top: 50%;
		transform: translateY(-50%);
		background: rgba(0, 0, 0, 0.7);
		border: 1px solid var(--neutral-700);
		border-radius: 50%;
		width: 48px;
		height: 48px;
		display: flex;
		align-items: center;
		justify-content: center;
		color: var(--white);
		cursor: pointer;
		transition: all 0.3s ease;
		z-index: 10;

		&:hover {
			background: rgba(0, 0, 0, 0.9);
			transform: translateY(-50%) scale(1.1);
		}

		&.nav-button-left {
			left: 24px;
		}

		&.nav-button-right {
			right: 24px;
		}
	}
}

.carousel-thumbnails {
	display: flex;
	gap: 8px;
	padding: 16px 24px;
	background: rgba(0, 0, 0, 0.5);
	backdrop-filter: blur(8px);
	border-radius: 0 0 12px 12px;
	overflow-x: auto;
	scrollbar-width: thin;
	scrollbar-color: transparent transparent;
	display: none;

	&::-webkit-scrollbar {
		height: 4px;
	}

	&::-webkit-scrollbar-track {
		background: rgba(255, 255, 255, 0.1);
		border-radius: 2px;
	}

	&::-webkit-scrollbar-thumb {
		background: rgba(255, 255, 255, 0.3);
		border-radius: 2px;

		&:hover {
			background: rgba(255, 255, 255, 0.5);
		}
	}

	.thumbnail {
		flex-shrink: 0;
		width: 80px;
		height: 60px;
		border-radius: 8px;
		overflow: hidden;
		cursor: pointer;
		transition: all 0.3s ease;
		border: 2px solid transparent;
		opacity: 0.3;

		&:hover {
			transform: scale(1.05);
			opacity: 0.8;
		}

		&.active {
			border-color: var(--white);
			transform: scale(1.1);
			opacity: 1;
		}

		img {
			width: 100%;
			height: 100%;
			object-fit: cover;
		}
	}
}

// Responsive design for carousel
@media (max-width: $br-mobile) {
	.image-carousel-modal {
		width: 100%;
		height: 100%;
	}

	.carousel-header {
		padding: 8px 12px;

		.close-button,
		.action-button {
			width: 32px;
			height: 32px;
		}

		.image-counter {
			font-size: 12px;
			padding: 4px 8px;
		}

		.carousel-actions {
			gap: 4px;
		}
	}

	.carousel-main-image {
		padding: 12px;

		.nav-button {
			width: 36px;
			height: 36px;

			&.nav-button-left {
				left: 8px;
			}

			&.nav-button-right {
				right: 8px;
			}
		}
	}

	.carousel-thumbnails {
		padding: 8px 12px;
		gap: 4px;

		.thumbnail {
			width: 50px;
			height: 38px;
		}
	}
}

@media (min-width: $br-mobile) and (max-width: $br-tablet) {
	.image-carousel-modal {
		width: 100%;
		height: 100%;
	}

	.carousel-header {
		padding: 12px 16px;

		.close-button,
		.action-button {
			width: 36px;
			height: 36px;
		}

		.image-counter {
			font-size: 14px;
			padding: 6px 12px;
		}
	}

	.carousel-main-image {
		padding: 16px;

		.nav-button {
			width: 44px;
			height: 44px;

			&.nav-button-left {
				left: 12px;
			}

			&.nav-button-right {
				right: 12px;
			}
		}
	}

	.carousel-thumbnails {
		padding: 12px 16px;
		gap: 6px;

		.thumbnail {
			width: 60px;
			height: 45px;
		}
	}
}

@media (min-width: $br-tablet) and (max-width: $br-desktop) {
	.carousel-thumbnails {
		display: flex;
	}
}
</style>