<template>
  <div>
    <h2 class="text-h4 font-weight-bold mb-2">보안 설정 증빙</h2>
    <div class="text-body-2 text-grey-darken-1 mb-4">학습 제외(Opt-out) 설정 화면 캡처 업로드 (US-08)</div>

    <v-row>
      <v-col cols="12" md="5">
        <v-card>
          <v-card-title>증빙 업로드</v-card-title>
          <v-card-text>
            <v-text-field v-model.number="form.applicationId" label="신청 ID *" type="number" />
            <v-text-field v-model="form.uploadedBy" label="업로드자 이메일 *" type="email" />
            <v-file-input v-model="form.file" label="캡처 이미지 / PDF *" accept="image/*,application/pdf"
                          prepend-icon="mdi-camera" show-size />
            <v-alert type="warning" variant="tonal" density="compact" class="mt-2">
              허용 형식: PNG/JPG/WEBP/PDF · 최대 10MB
            </v-alert>
          </v-card-text>
          <v-card-actions>
            <v-spacer />
            <v-btn color="primary" :loading="saving" :disabled="!canUpload" @click="upload">업로드</v-btn>
          </v-card-actions>
        </v-card>
      </v-col>

      <v-col cols="12" md="7">
        <v-card>
          <v-card-title class="d-flex align-center">
            <span>업로드 이력</span>
            <v-spacer />
            <v-text-field v-model.number="search.applicationId" label="신청 ID로 조회" density="compact" hide-details type="number"
                          style="max-width:160px" />
            <v-btn class="ml-2" variant="text" prepend-icon="mdi-magnify" @click="loadHistory">조회</v-btn>
          </v-card-title>
          <v-data-table :headers="headers" :items="logs" :loading="loading" density="comfortable">
            <template #item.fileSize="{ item }">{{ formatSize(item.fileSize) }}</template>
            <template #item.verified="{ item }">
              <v-chip :color="item.verified ? 'success' : 'grey'" size="small">{{ item.verified ? '확인 완료' : '대기' }}</v-chip>
            </template>
            <template #item.actions="{ item }">
              <v-btn v-if="!item.verified" size="x-small" variant="tonal" @click="verify(item)">확인</v-btn>
            </template>
          </v-data-table>
        </v-card>
      </v-col>
    </v-row>
    <v-snackbar v-model="snack" :color="snackColor" timeout="3500">{{ snackText }}</v-snackbar>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { verificationApi } from '../api'

const form = ref({ applicationId: 1, uploadedBy: '', file: null })
const search = ref({ applicationId: 1 })
const logs = ref([])
const loading = ref(false)
const saving = ref(false)
const snack = ref(false)
const snackText = ref('')
const snackColor = ref('success')

const headers = [
  { title: '#', key: 'id', width: 60 },
  { title: '파일', key: 'fileName' },
  { title: '크기', key: 'fileSize', align: 'end' },
  { title: '업로드자', key: 'uploadedBy' },
  { title: '상태', key: 'verified' },
  { title: '관리', key: 'actions', sortable: false }
]

const canUpload = computed(() => form.value.applicationId && form.value.uploadedBy && form.value.file)

function formatSize(b) {
  if (!b) return '-'
  if (b < 1024) return b + ' B'
  if (b < 1048576) return (b / 1024).toFixed(1) + ' KB'
  return (b / 1048576).toFixed(2) + ' MB'
}

async function loadHistory() {
  loading.value = true
  try {
    const r = await verificationApi.list(search.value.applicationId)
    logs.value = r.data
  } finally { loading.value = false }
}

async function upload() {
  saving.value = true
  try {
    const fd = new FormData()
    fd.append('applicationId', form.value.applicationId)
    fd.append('uploadedBy', form.value.uploadedBy)
    const file = Array.isArray(form.value.file) ? form.value.file[0] : form.value.file
    fd.append('file', file)
    await verificationApi.upload(fd)
    snackText.value = '업로드 완료'; snackColor.value = 'success'; snack.value = true
    form.value.file = null
    search.value.applicationId = form.value.applicationId
    await loadHistory()
  } catch (e) {
    snackText.value = e.message; snackColor.value = 'error'; snack.value = true
  } finally { saving.value = false }
}

async function verify(item) {
  try {
    await verificationApi.verify(item.id, '관리자 확인')
    snackText.value = '확인 처리'; snackColor.value = 'success'; snack.value = true
    await loadHistory()
  } catch (e) {
    snackText.value = e.message; snackColor.value = 'error'; snack.value = true
  }
}
</script>
