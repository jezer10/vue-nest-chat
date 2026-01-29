<script lang="ts">
import { mapActions, mapState } from 'pinia'
import { getChatSocket } from '../services/chatSocket'
import { useRoomStore } from '../store/room'
import { useUserStore } from '../store/user'

export default {
  name: 'HomeView',
  data: () => ({
    showCreateRoom: false,
    showSearchRoom: false,
    room: {
      name: '',
      code: '',
      maxUsers: 5,
      error: '',
      maxLength: 20,
    },
    search: {
      code: '',
      error: '',
      maxLength: 10,
    },
  }),
  methods: {
    configurateRoom() {
      this.showCreateRoom = true
    },

    searchRoom() {
      this.showSearchRoom = true
    },
    async performRoomCreation() {
      const { code, name } = this.room
      if (code.trim().length === 0) {
        this.search.error = 'Please enter a room code to join.'
        return
      }
      if (name.trim().length === 0) {
        this.search.error = 'Please enter a room code to join.'
        return
      }
      const response = await this.createRoom(code, name)
      console.log(response)
      if (response === 401) {
        console.log('hello')
        this.$router.push({ name: 'home' })
        return
      }

      this.joinRoom(code)
    },

    joinRoom(code: string) {
      if (code.trim().length === 0) {
        this.error = 'Please enter a room code to join.'
        return
      }
      const userStore = useUserStore()
      if (!userStore.id) {
        userStore.hydrate()
      }
      if (!userStore.id) {
        this.$router.push({ name: 'home' })
        return
      }

      const socket = getChatSocket(userStore.id)
      socket.emit('chat.join', { code }, (ack: { ok: boolean; roomId?: string }) => {
        if (!ack?.ok || !ack.roomId) {
          this.search.error = 'No fue posible unirse al room.'
          return
        }
        this.setRoom({ id: ack.roomId, code, name: code })
        this.$router.push({ name: 'chat' })
      })
    },
    ...mapActions(useRoomStore, ['createRoom', 'setRoom']),
  },
  computed: { ...mapState(useRoomStore, ['error']) },
}
</script>

<template>
  <div class="h-screen flex items-center justify-center">
    <div class="flex flex-col gap-4 w-72">
      <!-- <label class="flex flex-col text-center font-medium gap-2">
        <span class="text-gray-400"> Nickname </span>
        <div class="relative flex items-center justify-center">
          <div class="absolute text-4xl font-light opacity-10 -z-10 select-none">
            {{ nickname.length }}/{{ maxLength }}
          </div>
          <input
            @input="error = ''"
            v-model="nickname"
            :maxlength="maxLength"
            class="w-full max-w-full focus:outline-none border-2 border-gray-200 px-4 py-2 rounded-lg text-center text-2xl font-light focus:border-b-violet-400"
          />
        </div>
        <div v-if="error" class="text-red-500 text-sm">{{ error }}</div>
      </label> -->
      <template v-if="!showCreateRoom && !showSearchRoom">
        <button
          @click="configurateRoom()"
          class="bg-violet-400 text-white py-2 px-4 rounded-lg text-xl font-light shadow-2xl active:scale-95"
        >
          Configurate Room
        </button>
        <button
          @click="searchRoom()"
          class="bg-violet-200 text-gray-600 py-2 px-4 rounded-lg text-xl font-light shadow-2xl active:scale-95"
        >
          Search One
        </button>
      </template>

      <template v-if="showCreateRoom">
        <label class="flex flex-col text-center font-medium gap-2">
          <span class="text-gray-400"> Code </span>
          <div class="relative flex items-center justify-center">
            <div class="absolute text-4xl font-light opacity-10 -z-10 select-none">
              {{ room.code.length }}/{{ room.maxLength }}
            </div>
            <input
              @input="room.error = ''"
              v-model="room.code"
              :maxlength="room.maxLength"
              class="w-full max-w-full focus:outline-none border-2 border-gray-200 px-4 py-2 rounded-lg text-center text-2xl font-light focus:border-b-violet-400"
            />
          </div>
        </label>
        <label class="flex flex-col text-center font-medium gap-2">
          <span class="text-gray-400"> Name </span>
          <div class="relative flex items-center justify-center">
            <div class="absolute text-4xl font-light opacity-10 -z-10 select-none">
              {{ room.name.length }}/{{ room.maxLength }}
            </div>
            <input
              @input="room.error = ''"
              v-model="room.name"
              :maxlength="room.maxLength"
              class="w-full max-w-full focus:outline-none border-2 border-gray-200 px-4 py-2 rounded-lg text-center text-2xl font-light focus:border-b-violet-400"
            />
          </div>
        </label>
        <div v-if="room.error" class="text-red-500 text-sm">{{ room.error }}</div>

        <div class="flex gap-2">
          <button
            @click="showCreateRoom = false"
            class="bg-violet-200 text-gray-600 py-2 px-4 rounded-lg text-xl font-light shadow-2xl active:scale-95"
          >
            Back
          </button>
          <button
            @click="performRoomCreation()"
            class="bg-violet-400 w-full text-white py-2 px-4 rounded-lg text-xl font-light shadow-2xl active:scale-95"
          >
            Create
          </button>
        </div>
      </template>
      <template v-if="showSearchRoom">
        <label class="flex flex-col text-center font-medium gap-2">
          <span class="text-gray-400"> Room Code </span>
          <div class="relative flex items-center justify-center">
            <div class="absolute text-4xl font-light opacity-10 -z-10 select-none">
              {{ search.code.length }}/{{ search.maxLength }}
            </div>
            <input
              @input="search.error = ''"
              v-model="search.code"
              :maxlength="search.maxLength"
              class="w-full max-w-full focus:outline-none border-2 border-gray-200 px-4 py-2 rounded-lg text-center text-2xl font-light focus:border-b-violet-400"
            />
          </div>
          <div v-if="search.error" class="text-red-500 text-sm">{{ search.error }}</div>
        </label>

        <div class="flex gap-2">
          <button
            @click="showSearchRoom = false"
            class="bg-violet-400 text-white py-2 px-4 rounded-lg text-xl font-light shadow-2xl active:scale-95"
          >
            Back
          </button>
          <button
            @click="joinRoom(search.code)"
            class="bg-violet-200 w-full text-gray-600 py-2 px-4 rounded-lg text-xl font-light shadow-2xl active:scale-95"
          >
            Join
          </button>
        </div>
      </template>
    </div>
  </div>
</template>
