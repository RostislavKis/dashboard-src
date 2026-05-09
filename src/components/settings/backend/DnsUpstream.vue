<template>
  <div class="flex w-full flex-col gap-3">
    <div class="join w-96 max-w-full max-sm:w-full">
      <TextInput
        v-model="upstreamIp"
        placeholder="192.168.1.1"
        :clearable="true"
      />
      <button
        class="btn join-item btn-sm"
        :disabled="isTesting"
        @click="handleTest"
      >
        <span
          v-if="isTesting"
          class="loading loading-spinner loading-xs"
        ></span>
        Проверить
      </button>
      <button
        class="btn join-item btn-sm btn-neutral"
        :disabled="isSaving"
        @click="handleSave"
      >
        <span
          v-if="isSaving"
          class="loading loading-spinner loading-xs"
        ></span>
        Сохранить
      </button>
    </div>
    <div
      v-if="testResult !== null"
      class="flex items-center gap-2 text-xs"
      :class="testResult.ok ? 'text-success' : 'text-error'"
    >
      <span v-if="testResult.ok">
        {{ upstreamIp }} доступен — {{ testResult.latency_ms }} мс
      </span>
      <span v-else>
        Недоступен: {{ testResult.error || 'нет ответа' }}
      </span>
    </div>
    <div
      v-if="saveMessage"
      class="text-success text-xs"
    >
      {{ saveMessage }}
    </div>
  </div>
</template>

<script lang="ts" setup>
import { getDnsUpstreamAPI, patchDnsUpstreamAPI, testDnsUpstreamAPI } from '@/api'
import { onMounted, ref } from 'vue'
import TextInput from '../../common/TextInput.vue'

const upstreamIp = ref('')
const isTesting = ref(false)
const isSaving = ref(false)
const saveMessage = ref('')
const testResult = ref<{ ok: boolean; latency_ms?: number; error?: string } | null>(null)

onMounted(async () => {
  try {
    const { data } = await getDnsUpstreamAPI()
    upstreamIp.value = data.ip
  } catch {
    // бэкенд не поддерживает — поле остаётся пустым
  }
})

const handleTest = async () => {
  if (isTesting.value) return
  isTesting.value = true
  testResult.value = null
  try {
    const { data } = await testDnsUpstreamAPI()
    testResult.value = data
  } catch {
    testResult.value = { ok: false, error: 'запрос не выполнен' }
  } finally {
    isTesting.value = false
  }
}

const handleSave = async () => {
  if (isSaving.value) return
  isSaving.value = true
  saveMessage.value = ''
  try {
    await patchDnsUpstreamAPI(upstreamIp.value)
    saveMessage.value = 'Сохранено, применяется без перезагрузки'
    setTimeout(() => {
      saveMessage.value = ''
    }, 3000)
  } finally {
    isSaving.value = false
  }
}
</script>
