<template>
  <div>
    <div class="d-flex justify-space-between align-center mb-3">
      <div>
        <h2 class="text-h4 font-weight-bold">자격 증명 관리</h2>
        <div class="text-body-2 text-grey-darken-1">AWS KMS Envelope Encryption (POL-01) · 90일 자동 회전 (POL-02)</div>
      </div>
      <v-btn color="primary" prepend-icon="mdi-key-plus" @click="dialog = true">자격 증명 등록</v-btn>
    </div>

    <v-data-table :headers="headers" :items="items" :loading="loading" class="elevation-1">
      <template #item.maskedKey="{ item }">
        <v-chip size="small" prepend-icon="mdi-shield-key">{{ item.maskedKey }}</v-chip>
      </template>
      <template #item.rotationDue="{ item }">
        <v-chip :color="item.rotationDue ? 'warning' : 'success'" size="small">
          {{ item.rotationDue ? '회전 필요' : '정상' }}
        </v-chip>
      </template>
    </v-data-table>

    <v-dialog v-model="dialog" max-width="600">
      <v-card>
        <v-card-title>자격 증명 등록</v-card-title>
        <v-card-text>
          <v-alert type="info" variant="tonal" class="mb-4">
            입력된 API 키는 AWS KMS Envelope Encryption (AES-256-GCM)으로 암호화되어 저장됩니다.
          </v-alert>
          <v-select v-model="form.toolType" :items="tools" item-title="label" item-value="code" label="대상 도구 *" @update:modelValue="loadFields" />
          <v-text-field v-model="form.label" label="레이블 (예: Claude-Production) *" />
          <v-text-field v-model="form.apiKey" label="API Key *" type="password" />
          <div v-if="fields.length" class="mt-2">
            <v-alert variant="tonal" color="grey-lighten-2" density="compact">
              필요 필드: {{ fields.map(f => f.label).join(', ') }}
            </v-alert>
          </div>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="dialog = false">취소</v-btn>
          <v-btn color="primary" :loading="saving" :disabled="!form.toolType || !form.label || !form.apiKey" @click="save">암호화 저장</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-snackbar v-model="snack" :color="snackColor" timeout="3500">{{ snackText }}</v-snackbar>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { credentialApi, toolApi } from '../api'

const items = ref([])
const tools = ref([])
const fields = ref([])
const loading = ref(false)
const saving = ref(false)
const dialog = ref(false)
const form = ref({ toolType: null, label: '', apiKey: '' })
const snack = ref(false)
const snackText = ref('')
const snackColor = ref('success')

const headers = [
  { title: '#', key: 'id', width: 50 },
  { title: '도구', key: 'toolType' },
  { title: '레이블', key: 'label' },
  { title: 'KMS Alias', key: 'kmsKeyAlias' },
  { title: 'DEK ID', key: 'maskedKey' },
  { title: '등록일', key: 'createdAt' },
  { title: '회전 상태', key: 'rotationDue' }
]

async function load() {
  loading.value = true
  try {
    const r = await credentialApi.list()
    items.value = r.data
  } finally { loading.value = false }
}

async function loadTools() {
  const r = await toolApi.list(); tools.value = r.data
}

async function loadFields() {
  if (!form.value.toolType) return
  const r = await toolApi.authFields(form.value.toolType)
  fields.value = r.data
}

async function save() {
  saving.value = true
  try {
    await credentialApi.create(form.value)
    dialog.value = false
    form.value = { toolType: null, label: '', apiKey: '' }
    fields.value = []
    snackText.value = '암호화 저장 완료'; snackColor.value = 'success'; snack.value = true
    await load()
  } catch (e) {
    snackText.value = e.message; snackColor.value = 'error'; snack.value = true
  } finally { saving.value = false }
}

onMounted(() => { load(); loadTools() })
</script>
