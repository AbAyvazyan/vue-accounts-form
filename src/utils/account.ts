import type { Account, AccountType, LabelItem } from '../stores/accounts'
import { ACCOUNTS_STORAGE_KEY, MAX_LABEL_LENGTH, MAX_LOGIN_LENGTH, MAX_PASSWORD_LENGTH } from '../config/accountConfig'

/**
 * Safely load accounts from localStorage.
 * - Returns an empty array on any error.
 * - In dev, logs a warning when data is malformed or inaccessible.
 * - Resets the storage key when JSON is malformed or not an array.
 */
export function loadAccountsFromStorage(key: string = ACCOUNTS_STORAGE_KEY): Account[] {
  if (typeof window === 'undefined' || !window.localStorage) return []

  let raw: string | null
  try {
    raw = window.localStorage.getItem(key)
  } catch (error) {
    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.warn('[accounts] Failed to read from localStorage', error)
    }
    return []
  }

  if (!raw) return []

  const resetStorage = () => {
    try {
      window.localStorage.removeItem(key)
    } catch (error) {
      if (import.meta.env.DEV) {
        // eslint-disable-next-line no-console
        console.warn('[accounts] Failed to reset localStorage key', error)
      }
    }
  }

  try {
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      if (import.meta.env.DEV) {
        // eslint-disable-next-line no-console
        console.warn('[accounts] Malformed data in localStorage, expected an array')
      }
      resetStorage()
      return []
    }
    return parsed as Account[]
  } catch (error) {
    if (import.meta.env.DEV) {
      // eslint-disable-next-line no-console
      console.warn('[accounts] Failed to parse accounts from localStorage', error)
    }
    resetStorage()
    return []
  }
}

/**
 * Generates a reasonably unique id for new accounts.
 * Uses `crypto.randomUUID` when available and falls back to a
 * timestamp + random suffix in older environments.
 */
export function generateId(): string {
  if (typeof window !== 'undefined' && window.crypto && 'randomUUID' in window.crypto) {
    return window.crypto.randomUUID()
  }

  const randomPart = Math.random().toString(36).slice(2, 10)
  const timePart = Date.now().toString(36)
  return `${timePart}-${randomPart}`
}

export interface DraftValidationInput {
  labelText: string
  accountType: AccountType
  login: string
  password: string
}

export interface DraftValidationErrors {
  label?: string
  login?: string
  password?: string
}

export function parseLabels(labelText: string): LabelItem[] {
  return labelText
    .split(';')
    .map((part) => part.trim())
    .filter((part) => part.length > 0)
    .map((text) => ({ text }))
}

export function validateDraft(values: DraftValidationInput): DraftValidationErrors {
  const errors: DraftValidationErrors = {}

  if (values.labelText.length > MAX_LABEL_LENGTH) {
    errors.label = `Максимум ${MAX_LABEL_LENGTH} символов`
  }

  if (!values.login.trim()) {
    errors.login = 'Обязательное поле'
  } else if (values.login.length > MAX_LOGIN_LENGTH) {
    errors.login = `Максимум ${MAX_LOGIN_LENGTH} символов`
  }

  if (values.accountType === 'LOCAL') {
    if (!values.password.trim()) {
      errors.password = 'Обязательное поле'
    } else if (values.password.length > MAX_PASSWORD_LENGTH) {
      errors.password = `Максимум ${MAX_PASSWORD_LENGTH} символов`
    }
  }

  return errors
}



