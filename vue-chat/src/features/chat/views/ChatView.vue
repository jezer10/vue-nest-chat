<script lang="ts">
import { EllipsisVerticalIcon, ChevronLeftIcon } from '@heroicons/vue/24/solid'
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/vue'
import { mapActions, mapState } from 'pinia'
import { http } from '@/shared/services/http/client'
import { getChatSocket } from '../services/chatSocket'
import { useRoomStore } from '../store/room'
import { useUserStore } from '../store/user'

export default {
  components: {
    EllipsisVerticalIcon,
    ChevronLeftIcon,
    Popover,
    PopoverButton,
    PopoverPanel,
  },
  data: () => ({
    message: '',
    messages: [] as {
      id: string
      roomId: string
      userId: string
      content: string
      createdAt: string
    }[],
    socket: null as ReturnType<typeof getChatSocket> | null,
    joinError: '',
  }),
  mounted() {
    this.$refs.input?.focus()
    this.initializeChat()
  },
  beforeUnmount() {
    if (this.socket) {
      this.socket.off('chat.message.new')
    }
  },
  methods: {
    goBack() {
      this.$router.push({ name: 'home' })
    },
    initializeChat() {
      const userStore = useUserStore()
      if (!userStore.id) {
        userStore.hydrate()
      }
      if (!userStore.id) {
        this.$router.push({ name: 'home' })
        return
      }

      const roomStore = useRoomStore()
      if (!roomStore.id || !roomStore.code || !roomStore.name) {
        roomStore.hydrate()
      }

      this.socket = getChatSocket(userStore.id)
      this.socket.off('chat.message.new')
      this.socket.on('chat.message.new', (message) => {
        this.messages.push(message)
      })

      if (roomStore.id) {
        this.loadMessages(roomStore.id)
        return
      }
      if (!roomStore.code) {
        this.$router.push({ name: 'room' })
        return
      }

      this.socket.emit(
        'chat.join',
        { code: roomStore.code },
        (ack: { ok: boolean; roomId?: string }) => {
          if (!ack?.ok || !ack.roomId) {
            this.joinError = 'No fue posible unirse al room.'
            return
          }
          this.setRoom({
            id: ack.roomId,
            code: roomStore.code,
            name: roomStore.name || roomStore.code,
          })
          this.loadMessages(ack.roomId)
        },
      )
    },
    async loadMessages(roomId: string) {
      const userStore = useUserStore()
      if (!userStore.id) {
        return
      }
      try {
        const { data } = await http.get(`/chats/room/${roomId}/messages`, {
          headers: { 'user-id': userStore.id },
          params: { limit: 50 },
        })
        this.messages = Array.isArray(data) ? data.slice().reverse() : []
      } catch (error) {
        this.joinError = 'No fue posible cargar los mensajes.'
      }
    },
    onSubmit() {
      const trimmed = this.message.trim()
      if (trimmed.length === 0) {
        return
      }
      if (!this.socket || !this.roomId) {
        this.joinError = 'No fue posible enviar el mensaje.'
        return
      }
      this.socket.emit('chat.message.send', {
        roomId: this.roomId,
        content: trimmed,
      })
      this.message = ''
    },
    formatTime(value: string) {
      return new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    },
    ...mapActions(useRoomStore, ['setRoom']),
  },
  computed: {
    ...mapState(useRoomStore, { roomId: 'id', roomName: 'name', roomCode: 'code' }),
    ...mapState(useUserStore, { userId: 'id' }),
    roomTitle() {
      return this.roomName || this.roomCode || 'Chat'
    },
  },
}
</script>

<template>
  <div class="h-screen flex flex-col bg-gray-100">
    <div class="bg-violet-500 p-4 text-white flex items-center gap-2">
      <button
        @click="goBack()"
        class="w-8 h-8 flex flex-none items-center justify-center rounded-full bg-violet-200 text-violet-400"
      >
        <ChevronLeftIcon class="w-6 h-6" />
      </button>
      <h1 class="text-2xl font-light w-full text-center">{{ roomTitle }}</h1>
      <Popover>
        <PopoverButton
          class="bg-violet-200 text-violet-400 rounded-full w-8 h-8 flex-none items-center justify-center flex"
        >
          <EllipsisVerticalIcon class="w-6 h-6" />
        </PopoverButton>
        <transition
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="translate-y-1 opacity-0"
          enter-to-class="translate-y-0 opacity-100"
          leave-active-class="transition duration-150 ease-in"
          leave-from-class="translate-y-0 opacity-100"
          leave-to-class="translate-y-1 opacity-0"
        >
          <PopoverPanel
            class="absolute left-1/2 z-10 mt-3 w-screen max-w-sm -translate-x-1/2 transform px-4 sm:px-0 lg:max-w-3xl"
          >
            <div class="overflow-hidden rounded-lg shadow-lg ring-1 ring-black/5">
              <div class="relative grid gap-8 bg-white p-7 lg:grid-cols-2">
                <a
                  v-for="(item, i) in 2"
                  :key="i"
                  class="-m-3 flex items-center rounded-lg p-2 transition duration-150 ease-in-out hover:bg-gray-50 focus:outline-none focus-visible:ring focus-visible:ring-orange-500/50"
                >
                  <div
                    class="flex h-10 w-10 shrink-0 items-center justify-center text-white sm:h-12 sm:w-12"
                  >
                    <div
                      class="w-full h-full shadow-2xl text-gray-200 rounded from-violet-600 to-violet-400 bg-linear-to-t font-semibold flex items-center justify-center"
                    >
                      JH
                    </div>
                  </div>
                  <div class="ml-4">
                    <p class="text-sm font-medium text-gray-900">Nombre Usuario</p>
                    <p class="text-sm text-gray-500">Hora Ultima Conexion</p>
                  </div>
                </a>
              </div>
            </div>
          </PopoverPanel>
        </transition>
      </Popover>
    </div>

    <div class="flex-1 flex flex-col gap-4 overflow-y-auto p-4">
      <div v-if="joinError" class="text-red-500 text-sm text-center">{{ joinError }}</div>
      <div
        v-for="(messageItem, i) in messages"
        :key="messageItem.id || i"
        class="px-4 py-2 rounded-3xl max-w-4/5"
        :class="
          messageItem.userId === userId
            ? 'text-right bg-violet-400 text-gray-200 place-self-end rounded-br-sm'
            : 'text-left bg-white text-gray-600 place-self-start rounded-bl-sm'
        "
      >
        <p class="">
          {{ messageItem.content }}
        </p>
        <span class="text-[10px] font-light">{{ formatTime(messageItem.createdAt) }}</span>
      </div>
    </div>
    <form novalidate @submit.prevent="onSubmit">
      <div class="p-4 flex gap-4 drop-shadow-2xl bg-white">
        <input
          ref="input"
          v-model="message"
          placeholder="Write a message"
          type="text"
          class="border px-4 py-2 w-full rounded-full border-gray-200 focus:outline-none"
        />
        <button v-if="message" class="bg-violet-800 text-white px-4 rounded-full">Send</button>
      </div>
    </form>
  </div>
</template>
