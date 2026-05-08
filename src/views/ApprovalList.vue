<template>
  <div>
    <h2 class="text-h4 font-weight-bold mb-2">결재 처리</h2>
    <div class="text-body-2 text-grey-darken-1 mb-4">팀장(PM) 검토 → IT/AI 관리 부서 최종 승인 (US-05)</div>

    <v-data-table :headers="headers" :items="items" :loading="loading" density="comfortable" class="elevation-1">
      <template #item.statusLabel="{ item }">
        <v-chip :color="statusColor(item.status)" size="small">{{ item.statusLabel }}</v-chip>
      </template>
      <template #item.monthlyCost="{ item }">
        ₩ {{ Number(item.monthlyCost || 0).toLocaleString() }}
      </template>
      <template #item.actions="{ item }">
        <v-btn size="small" variant="text" color="primary" @click="open(item)">상세</v-btn>
      </template>
    </v-data-table>

    <v-dialog v-model="dialog" max-width="640">
      <v-card v-if="selected">
        <v-card-title>신청 #{{ selected.id }} - {{ selected.applicantName }}</v-card-title>
        <v-card-text>
          <v-row>
            <v-col cols="6"><div class="text-caption text-grey">부서</div>{{ selected.department }}</v-col>
            <v-col cols="6"><div class="text-caption text-grey">도구</div>{{ selected.toolTypeLabel }}</v-col>
            <v-col cols="6"><div class="text-caption text-grey">월 비용</div>₩ {{ Number(selected.monthlyCost || 0).toLocaleString() }}</v-col>
            <v-col cols="6"><div class="text-caption text-grey">결제 방식</div>{{ selected.paymentMethodLabel }}</v-col>
            <v-col cols="12"><div class="text-caption text-grey">활용 시나리오</div>{{ selected.purpose }}</v-col>
            <v-col cols="12"><div class="text-caption text-grey">기대 효과</div>{{ selected.expectedEffect || '-' }}</v-col>
          </v-row>
          <v-divider class="my-3" />
          <v-text-field v-model="reviewer" label="검토자" />
          <v-textarea v-if="action === 'REJECTED'" v-model="reason" label="반려 사유 *" rows="3" />
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="tonal" color="warning" @click="action = 'HOLD'; submit()">보류</v-btn>
          <v-btn variant="tonal" color="error" @click="action = 'REJECTED'">반려 작성</v-btn>
          <v-btn variant="flat" color="success" @click="action = 'APPROVED'; submit()">승인</v-btn>
          <v-btn v-if="action === 'REJECTED'" color="error" :disabled="!reason" @click="submit">반려 확정</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar v-model="snack" :color="snackColor" timeout="3500">{{ snackText }}</v-snackbar>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { applicationApi } from '../api'

const items = ref([])
const loading = ref(false)
const dialog = ref(false)
const selected = ref(null)
const reviewer = ref('관리자')
const reason = ref('')
const action = ref(null)
const snack = ref(false)
const snackText = ref('')
const snackColor = ref('success')

const headers = [
  { title: '#', key: 'id', width: 60 },
  { title: '신청자', key: 'applicantName' },
  { title: '부서', key: 'department' },
  { title: '도구', key: 'toolTypeLabel' },
  { title: '월 비용', key: 'monthlyCost', align: 'end' },
  { title: '결제 방식', key: 'paymentMethodLabel' },
  { title: '상태', key: 'statusLabel' },
  { title: '관리', key: 'actions', sortable: false, align: 'center' }
]

function statusColor(s) {
  switch (s) {
    case 'SUBMITTED': return 'info'
    case 'UNDER_REVIEW': return 'warning'
    case 'ACTIVE':
    case 'APPROVED': return 'success'
    case 'REJECTED':
    case 'REVOKED': return 'error'
    case 'HOLD': return 'grey'
    default: return 'primary'
  }
}

async function load() {
  loading.value = true
  try {
    const r = await applicationApi.list()
    items.value = r.data
  } finally { loading.value = false }
}

function open(item) {
  selected.value = item
  reason.value = ''
  action.value = null
  dialog.value = true
}

async function submit() {
  if (!selected.value || !action.value) return
  if (action.value === 'REJECTED' && !reason.value) return
  try {
    await applicationApi.updateStatus(selected.value.id, {
      status: action.value, reviewer: reviewer.value, rejectionReason: reason.value || null
    })
    dialog.value = false
    showSnack('결재 처리 완료', 'success')
    await load()
  } catch (e) {
    showSnack(e.message, 'error')
  }
}

function showSnack(t, c) { snackText.value = t; snackColor.value = c; snack.value = true }

onMounted(load)
</script>
