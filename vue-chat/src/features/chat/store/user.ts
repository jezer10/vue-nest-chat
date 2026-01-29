import { http } from '@/shared/services/http/client'
import { defineStore } from 'pinia'

const LS_KEY = 'userId'

export const useUserStore = defineStore('user', {
  state: (): {
    nickname: string | null
    id: string | null
    displayName: string | null
    error: string
  } => ({
    nickname: null,
    id: null,
    displayName: null,
    error: '',
  }),

  actions: {
    hydrate() {
      const { id, displayName, nickname } = this.userInfo
      this.id = id || null
      this.displayName = displayName || null
      this.nickname = nickname || null
    },
    async login(username: string, displayName: string) {
      const {
        data: { existing, user },
        status,
      } = await http.post('/chats/user', {
        username,
        displayName,
      })

      if (status !== 201) {
        this.error = 'No fue posible continuar'
      }
      this.setUser(user)
    },
    setUser({ displayName, username, id }: { id: string; displayName: string; username: string }) {
      this.id = id
      this.displayName = displayName
      this.nickname = username
      localStorage.setItem(LS_KEY, this.id)
      localStorage.setItem(
        this.id,
        JSON.stringify({
          displayName,
          nickname: username,
        }),
      )
    },

    logout() {
      this.id = null
      const id = localStorage.getItem(LS_KEY)
      localStorage.removeItem(LS_KEY)
      localStorage.removeItem(id ?? '')
    },
  },
  getters: {
    isLogged: (state) => !!state.id,

    userInfo() {
      const id = localStorage.getItem(LS_KEY) ?? ''
      const { displayName, nickname } = JSON.parse(localStorage.getItem(id) ?? '{}')
      return {
        id,
        displayName,
        nickname,
      }
    },
  },
})
