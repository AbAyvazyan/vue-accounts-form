import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useAccountsStore, type Account } from '../stores/accounts'
import { ACCOUNTS_STORAGE_KEY } from '../config/accountConfig'

describe('accounts store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    window.localStorage.clear()
  })

  it('upserts and deletes accounts', () => {
    const store = useAccountsStore()
    const account: Account = {
      id: '1',
      labels: [{ text: 'label' }],
      accountType: 'LOCAL',
      login: 'user',
      password: 'secret',
    }

    store.upsertAccount(account)
    expect(store.accounts).toHaveLength(1)

    const updated: Account = { ...account, login: 'updated' }
    store.upsertAccount(updated)
    expect(store.accounts).toHaveLength(1)
    const updatedAccount = store.accounts.find((a) => a.id === '1')
    expect(updatedAccount).toBeDefined()
    expect(updatedAccount?.login).toBe('updated')

    store.deleteAccount('1')
    expect(store.accounts).toHaveLength(0)
  })

  it('loads accounts from well-formed localStorage', () => {
    const stored: Account[] = [
      {
        id: '1',
        labels: [{ text: 'x' }],
        accountType: 'LOCAL',
        login: 'user',
        password: 'secret',
      },
    ]
    window.localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(stored))

    const store = useAccountsStore()
    store.loadFromStorage()

    expect(store.loaded).toBe(true)
    expect(store.accounts).toEqual(stored)
  })

  it('handles malformed JSON in localStorage gracefully', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    window.localStorage.setItem(ACCOUNTS_STORAGE_KEY, 'not-json')
    const removeSpy = vi.spyOn(Storage.prototype, 'removeItem')

    const store = useAccountsStore()
    store.loadFromStorage()

    expect(store.loaded).toBe(true)
    expect(store.accounts).toEqual([])
    expect(removeSpy).toHaveBeenCalledWith(ACCOUNTS_STORAGE_KEY)

    warnSpy.mockRestore()
  })
})
