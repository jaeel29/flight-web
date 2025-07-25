<template>
  <div class="logo-demo-page">
    <div class="demo-container">
      <h1>🎨 Animated Logo Demo</h1>
      <p>Interactive demonstration of the animated travel logo component</p>

      <!-- Main Demo Section -->
      <div class="demo-section">
        <h2>Main Demo</h2>
        <div class="logo-showcase">
          <AnimatedLogo 
            ref="mainLogo"
            :duration="3000"
            :show-controls="true"
            :show-dots="true"
            :loop="false"
            class="size-xl color-primary"
          />
        </div>
      </div>

      <!-- Size Variants -->
      <div class="demo-section">
        <h2>Size Variants</h2>
        <div class="size-grid">
          <div class="size-item">
            <AnimatedLogo 
              :auto-start="false"
              :duration="2000"
              class="size-sm color-primary"
            />
            <span>Small (24px)</span>
          </div>
          <div class="size-item">
            <AnimatedLogo 
              :auto-start="false"
              :duration="2000"
              class="size-md color-primary"
            />
            <span>Medium (41px)</span>
          </div>
          <div class="size-item">
            <AnimatedLogo 
              :auto-start="false"
              :duration="2000"
              class="size-lg color-primary"
            />
            <span>Large (64px)</span>
          </div>
          <div class="size-item">
            <AnimatedLogo 
              :auto-start="false"
              :duration="2000"
              class="size-xl color-primary"
            />
            <span>Extra Large (82px)</span>
          </div>
        </div>
      </div>

      <!-- Color Variants -->
      <div class="demo-section">
        <h2>Color Variants</h2>
        <div class="color-grid">
          <div class="color-item">
            <AnimatedLogo 
              :auto-start="false"
              :duration="2000"
              class="size-lg color-primary"
            />
            <span>Primary</span>
          </div>
          <div class="color-item">
            <AnimatedLogo 
              :auto-start="false"
              :duration="2000"
              class="size-lg color-success"
            />
            <span>Success</span>
          </div>
          <div class="color-item">
            <AnimatedLogo 
              :auto-start="false"
              :duration="2000"
              class="size-lg color-warning"
            />
            <span>Warning</span>
          </div>
          <div class="color-item dark-bg">
            <AnimatedLogo 
              :auto-start="false"
              :duration="2000"
              class="size-lg color-white"
            />
            <span>White</span>
          </div>
        </div>
      </div>

      <!-- Auto-play Demo -->
      <div class="demo-section">
        <h2>Auto-play & Loop Demo</h2>
        <div class="autoplay-demo">
          <AnimatedLogo 
            :auto-start="true"
            :duration="2500"
            :loop="true"
            :show-dots="true"
            class="size-lg color-success"
          />
          <p>This logo automatically starts and loops continuously</p>
        </div>
      </div>

      <!-- Usage Examples -->
      <div class="demo-section">
        <h2>Usage Examples</h2>
        <div class="usage-examples">
          
          <!-- Loading State -->
          <div class="usage-item">
            <h3>Loading State</h3>
            <div class="loading-example">
              <AnimatedLogo 
                :auto-start="true"
                :duration="1500"
                :loop="true"
                :show-dots="false"
                class="size-md color-primary"
              />
              <span>Loading your travel plans...</span>
            </div>
          </div>

          <!-- Header Logo -->
          <div class="usage-item">
            <h3>Header Logo</h3>
            <div class="header-example">
              <AnimatedLogo 
                :auto-start="false"
                :duration="2000"
                class="size-md"
                style="color: #1a1a1a;"
              />
              <span>TravelSite</span>
            </div>
          </div>

          <!-- Confirmation Success -->
          <div class="usage-item">
            <h3>Success Animation</h3>
            <div class="success-example">
              <AnimatedLogo 
                ref="successLogo"
                :auto-start="false"
                :duration="2000"
                class="size-lg color-success"
              />
              <button @click="triggerSuccess" class="trigger-btn">
                Trigger Success
              </button>
            </div>
          </div>

        </div>
      </div>

      <!-- Control Panel -->
      <div class="demo-section">
        <h2>Animation Controls</h2>
        <div class="control-panel">
          <button @click="startAllAnimations" class="control-button primary">
            🎬 Start All Animations
          </button>
          <button @click="resetAllAnimations" class="control-button">
            🔄 Reset All
          </button>
        </div>
      </div>

      <!-- Code Examples -->
      <div class="demo-section">
        <h2>Code Examples</h2>
        <div class="code-examples">
          <div class="code-block">
            <h4>Basic Usage</h4>
            <pre><code>&lt;AnimatedLogo 
  :auto-start="true"
  :duration="3000"
  class="size-lg color-primary"
/&gt;</code></pre>
          </div>
          
          <div class="code-block">
            <h4>With Controls</h4>
            <pre><code>&lt;AnimatedLogo 
  ref="logo"
  :show-controls="true"
  :loop="true"
  @animation-complete="onComplete"
/&gt;</code></pre>
          </div>

          <div class="code-block">
            <h4>Programmatic Control</h4>
            <pre><code>const logo = ref()

const startAnimation = () => {
  logo.value?.startAnimation()
}

const resetAnimation = () => {
  logo.value?.resetAnimation()
}</code></pre>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import AnimatedLogo from '~/components/shared/AnimatedLogo.vue'

// Template refs
const mainLogo = ref()
const successLogo = ref()

// Get all logo refs for batch operations
const getAllLogos = () => {
  const logos = []
  if (mainLogo.value) logos.push(mainLogo.value)
  if (successLogo.value) logos.push(successLogo.value)
  return logos
}

// Control functions
const startAllAnimations = () => {
  getAllLogos().forEach(logo => {
    if (logo && !logo.isAnimating) {
      logo.startAnimation()
    }
  })
}

const resetAllAnimations = () => {
  getAllLogos().forEach(logo => {
    if (logo) {
      logo.resetAnimation()
    }
  })
}

const triggerSuccess = () => {
  if (successLogo.value) {
    successLogo.value.startAnimation()
  }
}

// SEO Meta
useSeoMeta({
  title: 'Animated Logo Demo - Travel Website',
  description: 'Interactive demonstration of the animated travel logo component',
})
</script>

<style scoped lang="scss">
.logo-demo-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
  padding: 40px 20px;
}

.demo-container {
  max-width: 1200px;
  margin: 0 auto;

  h1 {
    text-align: center;
    font-size: 32px;
    font-weight: 700;
    color: #1a1a1a;
    margin-bottom: 8px;
  }

  > p {
    text-align: center;
    color: #6b7280;
    font-size: 18px;
    margin-bottom: 48px;
  }
}

.demo-section {
  background: white;
  border-radius: 16px;
  padding: 32px;
  margin-bottom: 32px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);

  h2 {
    font-size: 24px;
    font-weight: 600;
    color: #1a1a1a;
    margin-bottom: 24px;
    padding-bottom: 12px;
    border-bottom: 2px solid #f3f4f6;
  }

  h3 {
    font-size: 18px;
    font-weight: 600;
    color: #374151;
    margin-bottom: 16px;
  }

  h4 {
    font-size: 16px;
    font-weight: 600;
    color: #4b5563;
    margin-bottom: 8px;
  }
}

.logo-showcase {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 48px;
  background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
  border-radius: 12px;
  margin-bottom: 24px;
}

.size-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 24px;
  
  .size-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    padding: 24px;
    background: #f8fafc;
    border-radius: 12px;
    border: 1px solid #e5e7eb;
    transition: all 0.2s ease;

    &:hover {
      box-shadow: 0 4px 12px rgba(99, 102, 241, 0.15);
      transform: translateY(-2px);
    }

    span {
      font-size: 14px;
      color: #6b7280;
      font-weight: 500;
    }
  }
}

.color-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 20px;
  
  .color-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    padding: 20px;
    background: #f8fafc;
    border-radius: 12px;
    border: 1px solid #e5e7eb;
    transition: all 0.2s ease;

    &:hover {
      transform: translateY(-2px);
    }

    &.dark-bg {
      background: #1f2937;
      
      span {
        color: #d1d5db;
      }
    }

    span {
      font-size: 14px;
      color: #6b7280;
      font-weight: 500;
    }
  }
}

.autoplay-demo {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 32px;
  background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%);
  border-radius: 12px;

  p {
    color: #065f46;
    font-weight: 500;
    text-align: center;
  }
}

.usage-examples {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;

  .usage-item {
    padding: 24px;
    background: #f8fafc;
    border-radius: 12px;
    border: 1px solid #e5e7eb;
  }

  .loading-example,
  .header-example,
  .success-example {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 16px;
    background: white;
    border-radius: 8px;
    margin-top: 12px;

    span {
      font-weight: 500;
      color: #374151;
    }
  }

  .trigger-btn {
    padding: 8px 16px;
    background: #10b981;
    color: white;
    border: none;
    border-radius: 6px;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 0.2s;

    &:hover {
      background: #059669;
    }
  }
}

.control-panel {
  display: flex;
  justify-content: center;
  gap: 16px;
  padding: 24px;
  background: #f8fafc;
  border-radius: 12px;

  .control-button {
    padding: 12px 24px;
    border: 2px solid #d1d5db;
    background: white;
    color: #374151;
    border-radius: 8px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    }

    &.primary {
      background: #6366f1;
      color: white;
      border-color: #6366f1;

      &:hover {
        background: #4f46e5;
        border-color: #4f46e5;
      }
    }
  }
}

.code-examples {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 24px;

  .code-block {
    background: #1f2937;
    border-radius: 8px;
    overflow: hidden;

    h4 {
      background: #374151;
      color: white;
      padding: 12px 16px;
      margin: 0;
      font-size: 14px;
    }

    pre {
      margin: 0;
      padding: 16px;

      code {
        color: #e5e7eb;
        font-family: 'Monaco', 'Consolas', monospace;
        font-size: 13px;
        line-height: 1.5;
      }
    }
  }
}

// Responsive design
@media (max-width: 768px) {
  .demo-container {
    h1 {
      font-size: 24px;
    }

    > p {
      font-size: 16px;
    }
  }

  .demo-section {
    padding: 20px;
    margin-bottom: 20px;

    h2 {
      font-size: 20px;
    }
  }

  .logo-showcase {
    padding: 24px;
  }

  .size-grid,
  .color-grid {
    grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  }

  .usage-examples {
    grid-template-columns: 1fr;
  }

  .control-panel {
    flex-direction: column;
    align-items: center;
  }

  .code-examples {
    grid-template-columns: 1fr;
  }
}
</style>