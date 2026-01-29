<script lang="ts">
import { mapActions, mapState } from 'pinia'
import { useUserStore } from '../store/user'
export default {
  name: 'HomeView',
  data: () => ({
    nickname: {
      maxLength: 20,
      value: '',
      error: '',
    },
    shortName: {
      maxLength: 20,
      value: '',
      error: '',
    },
  }),

  methods: {
    async goNext() {
      if (this.nickname.value.trim().length === 0) {
        this.nickname.error = 'Please enter a nickname to start chatting.'
        return
      }
      if (this.shortName.value.trim().length === 0) {
        this.shortName.error = 'Please enter a short name to start chatting.'
        return
      }
      await this.login(this.nickname.value, this.shortName.value)
      this.$router.push({ name: 'room' })
    },
    ...mapActions(useUserStore, ['login']),
  },
  computed: { ...mapState(useUserStore, ['error']) },
}
</script>

<template>
  <div class="h-screen flex items-center justify-center">
    <div class="flex flex-col gap-4 w-72">
      <label class="flex flex-col text-center font-medium gap-2">
        <span class="text-gray-400"> Nickname </span>
        <div class="relative flex items-center justify-center">
          <div class="absolute text-4xl font-light opacity-10 -z-10 select-none">
            {{ nickname.value.length }}/{{ nickname.maxLength }}
          </div>
          <input
            @input="nickname.error = ''"
            v-model="nickname.value"
            :maxlength="nickname.maxLength"
            class="w-full max-w-full focus:outline-none border-2 border-gray-200 px-4 py-2 rounded-lg text-center text-2xl font-light focus:border-b-violet-400"
          />
        </div>
        <div v-if="nickname.error" class="text-red-500 text-sm">{{ nickname.error }}</div>
      </label>
      <label class="flex flex-col text-center font-medium gap-2">
        <span class="text-gray-400"> Short Name </span>
        <div class="relative flex items-center justify-center">
          <div class="absolute text-4xl font-light opacity-10 -z-10 select-none">
            {{ shortName.value.length }}/{{ shortName.maxLength }}
          </div>
          <input
            @input="shortName.error = ''"
            v-model="shortName.value"
            :maxlength="shortName.maxLength"
            class="w-full max-w-full focus:outline-none border-2 border-gray-200 px-4 py-2 rounded-lg text-center text-2xl font-light focus:border-b-violet-400"
          />
        </div>
        <div v-if="shortName.error" class="text-red-500 text-sm">{{ shortName.error }}</div>
      </label>
      <button
        @click="goNext()"
        class="bg-violet-400 text-white py-2 px-4 rounded-lg text-xl font-light shadow-2xl active:scale-95"
      >
        Start
      </button>
      <div v-if="shortName.error" class="text-red-500 text-sm">{{ error }}</div>
    </div>
  </div>
</template>
