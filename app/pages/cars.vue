<template>
  <div class="wrapper">
    <div class="home-content">
      <h1>Cars</h1>
      <div class="cars-grid">
        <div class="car-card">
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>

</script>

<style scoped lang="scss">
.wrapper {
  height: 100%;
  padding: 24px;
  transition: all 0.3s ease-out;
  min-height: 100vh;
  transition: all 0.6s ease-out;
  padding-bottom: 40px;
}

.home-content {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 40px;
}
</style>