<script setup lang="ts">
import { computed, ref } from 'vue'
import { Delete, View } from '@element-plus/icons-vue'
import type { AccountType } from '../stores/accounts'

interface RowErrors {
  label?: string
  login?: string
  password?: string
}

interface Row {
  id: string
  labelText: string
  accountType: AccountType
  login: string
  password: string
  errors: RowErrors
}

const props = defineProps<{
  row: Row
}>()

const emit = defineEmits<{
  (e: 'update-field', payload: { field: 'labelText' | 'accountType' | 'login' | 'password'; value: string | AccountType }): void
  (e: 'blur-fields'): void
  (e: 'change-type', value: AccountType): void
  (e: 'delete'): void
}>()

const hasPasswordField = computed(() => props.row.accountType === 'LOCAL')
const showPassword = ref(false)

function onBlur() {
  emit('blur-fields')
}

function onTypeChange(value: AccountType) {
  emit('change-type', value)
}

function onDelete() {
  emit('delete')
}

function toggleShowPassword() {
  showPassword.value = !showPassword.value
}
</script>

<template>
  <div class="row">
    <ElFormItem class="cell" :error="row.errors.label">
      <ElInput
        v-model="row.labelText"
        placeholder="Метка"
        aria-label="Метка учетной записи"
        @blur="onBlur"
        @input="emit('update-field', { field: 'labelText', value: row.labelText })"
      />
    </ElFormItem>

    <ElFormItem class="cell">
      <ElSelect
        :model-value="row.accountType"
        placeholder="Тип"
        aria-label="Тип учетной записи"
        @change="onTypeChange"
      >
        <ElOption label="Локальная" value="LOCAL" />
        <ElOption label="LDAP" value="LDAP" />
      </ElSelect>
    </ElFormItem>

    <ElFormItem class="cell" :error="row.errors.login">
      <ElInput
        v-model="row.login"
        placeholder="Логин"
        aria-label="Логин учетной записи"
        @blur="onBlur"
        @input="emit('update-field', { field: 'login', value: row.login })"
      />
    </ElFormItem>

    <ElFormItem class="cell" :error="row.errors.password">
      <template v-if="hasPasswordField">
        <ElInput
          v-model="row.password"
          placeholder="Пароль"
          :type="showPassword ? 'text' : 'password'"
          aria-label="Пароль учетной записи"
          @blur="onBlur"
          @input="emit('update-field', { field: 'password', value: row.password })"
        >
          <template #suffix>
            <button
              type="button"
              class="password-toggle"
              :aria-pressed="showPassword"
              :aria-label="showPassword ? 'Скрыть пароль' : 'Показать пароль'"
              @click="toggleShowPassword"
            >
              <View class="icon" />
            </button>
          </template>
        </ElInput>
      </template>
    </ElFormItem>

    <div class="cell cell-actions">
      <ElButton
        :icon="Delete"
        circle
        text
        type="danger"
        @click="onDelete"
        aria-label="Удалить учетную запись"
      />
    </div>
  </div>
</template>

<style scoped>
.row {
  display: grid;
  grid-template-columns: 2.2fr 1.4fr 2.2fr 2.2fr 40px;
  gap: 8px;
  align-items: center;
}

.cell {
  margin: 0;
}

.cell-actions {
  display: flex;
  justify-content: center;
}

.password-toggle {
  border: none;
  background: transparent;
  padding: 0;
  display: inline-flex;
  align-items: center;
  cursor: pointer;
}
</style>


