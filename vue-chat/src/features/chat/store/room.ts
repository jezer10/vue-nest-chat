import { http } from '@/shared/services/http/client'
import { defineStore } from 'pinia'
import { useUserStore } from './user'

const LS_KEY = 'roomId'

export const useRoomStore = defineStore('room', {
  state: (): {
    name: string | null
    id: string | null
    code: string | null

    error: string
  } => ({
    name: null,
    code: null,
    id: null,
    error: '',
  }),

  actions: {
    hydrate() {
      const { id, code, name } = this.userInfo
      this.id = id || null
      this.code = code || null
      this.name = name || null
    },
    async createRoom(code: string, name: string) {
      try {
        const userStore = useUserStore()
        if (!userStore.id) {
          userStore.hydrate()
        }
        if (!userStore.id) {
          this.error = 'Debe iniciar sesion'
          return 401
        }
        const { data, status } = await http.post(
          '/chats/room',
          {
            name,
            code,
          },
          {
            headers: {
              'user-id': userStore.id,
            },
          },
        )

        if (status !== 201) {
          if (status === 401) {
            console.log('hello')
            userStore.logout()
            return 401
          }

          this.error = 'No fue posible continuar'
          return status
        }
        this.setRoom(data)
        return status
      } catch (error) {
        const status = error?.response?.status
        if (status === 401) {
          const userStore = useUserStore()
          userStore.logout()
          return 401
        }
        this.error = 'No fue posible continuar'
      }
    },
    setRoom({ name, code, id }: { id: string; name: string; code: string }) {
      this.id = id
      this.name = name
      this.code = code
      localStorage.setItem(LS_KEY, this.id)
      localStorage.setItem(
        this.id,
        JSON.stringify({
          name,
          code,
        }),
      )
    },

    logout() {
      this.id = null
      localStorage.removeItem(LS_KEY)
    },
  },
  getters: {
    isLogged: (state) => !!state.id,

    userInfo() {
      const id = localStorage.getItem(LS_KEY) ?? ''
      const { name, code } = JSON.parse(localStorage.getItem(id) ?? '{}')
      return {
        id,
        name,
        code,
      }
    },
  },
})
