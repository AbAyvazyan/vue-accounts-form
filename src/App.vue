<script setup lang="ts">
import AccountsForm from './components/AccountsForm.vue'
</script>

<template>
  <div class="page">
    <div class="page-header">
      <h1 class="page-title">Учетные записи</h1>
    </div>
    <AccountsForm />
  </div>
</template>

<style scoped>
.page {
  max-width: 960px;
  margin: 48px auto;
  padding: 24px 32px 40px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.08);
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.page-title {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
}
</style>
