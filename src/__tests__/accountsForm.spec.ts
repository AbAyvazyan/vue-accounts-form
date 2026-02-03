/// <reference types="vitest" />
import { describe, it, expect } from 'vitest'
import {
  MAX_LABEL_LENGTH,
  MAX_LOGIN_LENGTH,
  MAX_PASSWORD_LENGTH,
} from '../config/accountConfig'
import {
  parseLabels,
  validateDraft,
  type DraftValidationInput,
} from '../utils/account'

function makeDraft(overrides: Partial<DraftValidationInput> = {}): DraftValidationInput {
  return {
    labelText: '',
    accountType: 'LOCAL',
    login: '',
    password: '',
    ...overrides,
  }
}

describe('parseLabels', () => {
  it('returns empty array for empty string', () => {
    expect(parseLabels('')).toEqual([])
  })

  it('trims parts and filters out empties', () => {
    const result = parseLabels('  one ; ; two;  ')
    expect(result).toEqual([{ text: 'one' }, { text: 'two' }])
  })
})

describe('validateRow', () => {
  it('requires login for all account types', () => {
    const values = makeDraft()
    const errors = validateDraft(values)

    expect(errors.login).toBe('Обязательное поле')
  })

  it('enforces maximum label length', () => {
    const values = makeDraft({
      login: 'user',
      labelText: 'x'.repeat(MAX_LABEL_LENGTH + 1),
    })

    const errors = validateDraft(values)
    expect(errors.label).toBe(`Максимум ${MAX_LABEL_LENGTH} символов`)
  })

  it('enforces maximum login length', () => {
    const values = makeDraft({
      login: 'x'.repeat(MAX_LOGIN_LENGTH + 1),
    })

    const errors = validateDraft(values)
    expect(errors.login).toBe(`Максимум ${MAX_LOGIN_LENGTH} символов`)
  })

  it('requires password for LOCAL accounts and enforces maximum length', () => {
    const missingPassword = makeDraft({
      login: 'user',
      password: '   ',
    })
    const errorsMissing = validateDraft(missingPassword)
    expect(errorsMissing.password).toBe('Обязательное поле')

    const tooLongPassword = makeDraft({
      login: 'user',
      password: 'x'.repeat(MAX_PASSWORD_LENGTH + 1),
    })
    const errorsTooLong = validateDraft(tooLongPassword)
    expect(errorsTooLong.password).toBe(`Максимум ${MAX_PASSWORD_LENGTH} символов`)
  })

  it('does not require password for LDAP accounts', () => {
    const values = makeDraft({
      accountType: 'LDAP',
      login: 'user',
      password: '',
    })

    const errors = validateDraft(values)
    expect(errors.password).toBeUndefined()
  })
})



