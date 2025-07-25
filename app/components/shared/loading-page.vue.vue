<template>
  <div class="loading-display-section">
    <div class="loading-state-wrapper">
      <AnimatedLogo
        :auto-start="autoStart"
        :duration="duration"
        :loop="loop"
        :class="logoClasses"
      />
    </div>
  </div>
</template>

<script lang="ts" setup>
import AnimatedLogo from '~/components/shared/AnimatedLogo.vue';

interface Props {
  autoStart?: boolean;
  duration?: number;
  loop?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  color?: 'primary' | 'secondary' | 'neutral';
}

const props = withDefaults(defineProps<Props>(), {
  autoStart: true,
  duration: 2000,
  loop: true,
  size: 'xl',
  color: 'primary'
});

const logoClasses = computed(() => [
  `size-${props.size}`,
  `color-${props.color}`,
  'loading-logo'
]);
</script>

<style scoped lang="scss">
.loading-display-section {
  min-height: 100vh;
  height: 100vh;
  padding: 0;
  margin: 0;
  display: flex;
  justify-content: center;
  align-items: center;


  .loading-state-wrapper {
    display: flex;
    justify-content: center;
    align-items: center;

    .loading-logo {
      width: 82px;
      height: 80px;
    }

    .loading-spinner {
      width: 24px;
      height: 24px;
      border: 2px solid var(--neutral-300);
      border-top: 2px solid var(--primary-500);
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }
  }
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
</style>