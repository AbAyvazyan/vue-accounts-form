<script setup lang="ts">
import { computed, reactive, h } from 'vue'
import { ElMessage } from 'element-plus'
import 'element-plus/es/components/message/style/css'
import { useAccountsStore, type AccountType } from '../stores/accounts'
import { generateId, parseLabels, validateDraft } from '../utils/account'
import AccountRow from './AccountRow.vue'

export interface RowErrors {
  label?: string
  login?: string
  password?: string
}

export interface RowDraft {
  id: string
  labelText: string
  accountType: AccountType
  login: string
  password: string
  errors: RowErrors
}

const accountsStore = useAccountsStore()
accountsStore.loadFromStorage()

const drafts = reactive<RowDraft[]>([])

const existingAccounts = computed(() => accountsStore.accounts)

function ensureDraftsFromStore() {
  drafts.splice(
    0,
    drafts.length,
    ...existingAccounts.value.map<RowDraft>((acc) => ({
      id: acc.id,
      labelText: acc.labels.map((l) => l.text).join('; '),
      accountType: acc.accountType,
      login: acc.login,
      password: acc.password ?? '',
      errors: {},
    })),
  )
}

ensureDraftsFromStore()

function addAccount() {
  drafts.push({
    id: generateId(),
    labelText: '',
    accountType: 'LOCAL',
    login: '',
    password: '',
    errors: {},
  })
}

function handleRowChange(id: string, field: keyof Omit<RowDraft, 'id' | 'errors'>, value: string | AccountType) {
  const row = drafts.find((d) => d.id === id)
  if (!row) return
  ;(row as any)[field] = value
  if (field === 'accountType' && value === 'LDAP') {
    row.password = ''
    delete row.errors.password
  }
}

function validateRow(row: RowDraft): boolean {
  const errors = validateDraft({
    labelText: row.labelText,
    accountType: row.accountType,
    login: row.login,
    password: row.password,
  })

  row.errors = errors
  return Object.keys(errors).length === 0
}

function persistRowIfValid(id: string) {
  const row = drafts.find((d) => d.id === id)
  if (!row) return
  const valid = validateRow(row)
  if (!valid) return

  accountsStore.upsertAccount({
    id: row.id,
    labels: parseLabels(row.labelText),
    accountType: row.accountType,
    login: row.login.trim(),
    password: row.accountType === 'LOCAL' ? row.password : null,
  })
}

function handleTextBlur(id: string) {
  persistRowIfValid(id)
}

function handleTypeChange(id: string, value: AccountType) {
  handleRowChange(id, 'accountType', value)
  persistRowIfValid(id)
}

let lastDeletedRow: RowDraft | null = null

function restoreDeletedRow() {
  if (!lastDeletedRow) return
  const row = lastDeletedRow
  lastDeletedRow = null

  drafts.push(row)
  accountsStore.upsertAccount({
    id: row.id,
    labels: parseLabels(row.labelText),
    accountType: row.accountType,
    login: row.login.trim(),
    password: row.accountType === 'LOCAL' ? row.password : null,
  })
}

function showUndoDeleteMessage() {
  if (!lastDeletedRow) return

  ElMessage({
    type: 'warning',
    duration: 5000,
    showClose: true,
    message: h('div', { class: 'undo-delete-message' }, [
      'Учетная запись удалена.',
      h(
        'button',
        {
          type: 'button',
          class: 'undo-button',
          onClick: () => {
            restoreDeletedRow()
          },
          'aria-label': 'Отменить удаление учетной записи',
        },
        'Отменить',
      ),
    ]),
  })
}

function deleteRow(id: string) {
  const index = drafts.findIndex((d) => d.id === id)
  const row = drafts[index]

  if (row) {
    lastDeletedRow = { ...row, errors: { ...row.errors } }
    drafts.splice(index, 1)
  }
  accountsStore.deleteAccount(id)
  showUndoDeleteMessage()
}
</script>

<template>
  <section class="accounts-form">
    <header class="accounts-header">
      <h2 class="section-title">Учетные записи</h2>
      <ElButton
        type="primary"
        circle
        aria-label="Добавить учетную запись"
        @click="addAccount"
      >
        +
      </ElButton>
    </header>

    <ElAlert
      class="hint"
      type="info"
      show-icon
      :closable="false"
      description="Для указания нескольких меток для одной пары логин/пароль используйте разделитель ;"
    />

    <div class="table-header">
      <div class="col col-label">Метки</div>
      <div class="col col-type">Тип записи</div>
      <div class="col col-login">Логин</div>
      <div class="col col-password">Пароль</div>
      <div class="col col-actions" />
    </div>

    <div class="rows">
      <AccountRow
        v-for="row in drafts"
        :key="row.id"
        :row="row"
        @update-field="handleRowChange(row.id, $event.field, $event.value)"
        @blur-fields="handleTextBlur(row.id)"
        @change-type="handleTypeChange(row.id, $event)"
        @delete="deleteRow(row.id)"
      />
    </div>
  </section>
</template>

<style scoped>
.accounts-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.accounts-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.section-title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.hint {
  margin-top: 4px;
}

.table-header {
  display: grid;
  grid-template-columns: 2.2fr 1.4fr 2.2fr 2.2fr 40px;
  padding: 8px 12px;
  font-size: 13px;
  color: #6b7280;
}

.col {
  padding: 0 4px;
}

.rows {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
</style>
