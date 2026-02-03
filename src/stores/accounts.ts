import { defineStore } from 'pinia'
import { ACCOUNTS_STORAGE_KEY } from '../config/accountConfig'
import { loadAccountsFromStorage } from '../utils/account'

export type AccountType = 'LOCAL' | 'LDAP'

export interface LabelItem {
  text: string
}

export interface Account {
  id: string
  labels: LabelItem[]
  accountType: AccountType
  login: string
  password: string | null
}

export interface AccountsState {
  accounts: Account[]
  loaded: boolean
}

export const useAccountsStore = defineStore('accounts', {
  state: (): AccountsState => ({
    accounts: [],
    loaded: false,
  }),
  actions: {
    loadFromStorage() {
      if (this.loaded) return
      this.accounts = loadAccountsFromStorage(ACCOUNTS_STORAGE_KEY)
      this.loaded = true
    },
    persist() {
      window.localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(this.accounts))
    },
    setAccounts(accounts: Account[]) {
      this.accounts = accounts
      this.persist()
    },
    upsertAccount(account: Account) {
      const index = this.accounts.findIndex((a) => a.id === account.id)
      if (index === -1) {
        this.accounts.push(account)
      } else {
        this.accounts.splice(index, 1, account)
      }
      this.persist()
    },
    deleteAccount(id: string) {
      this.accounts = this.accounts.filter((a) => a.id !== id)
      this.persist()
    },
  },
})


