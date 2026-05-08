<template>
  <div>
    <h2 class="text-h4 font-weight-bold mb-2">관리 대장</h2>
    <div class="text-body-2 text-grey-darken-1 mb-4">전사 AI 자원 통합 관리 대장 (US-10)</div>

    <v-card class="mb-3">
      <v-card-text class="d-flex ga-3 flex-wrap">
        <v-select v-model="filters.status" :items="statusOptions" item-title="label" item-value="value" label="상태" clearable density="compact" hide-details style="max-width:200px" />
        <v-text-field v-model="filters.department" label="부서" density="compact" hide-details style="max-width:200px" />
        <v-text-field v-model="filters.keyword" label="키워드 (이름/사용목적)" density="compact" hide-details style="max-width:280px" />
        <v-spacer />
        <v-btn color="primary" prepend-icon="mdi-magnify" @click="reload">조회</v-btn>
      </v-card-text>
    </v-card>

    <v-data-table-server
      :headers="headers" :items="items" :items-length="totalItems" :loading="loading"
      :items-per-page="size" :page="page + 1"
      @update:options="onOptions" density="comfortable" class="elevation-1">
      <template #item.statusLabel="{ item }">
        <v-chip :color="statusColor(item.statusLabel)" size="small">{{ item.statusLabel }}</v-chip>
      </template>
      <template #item.appliedAt="{ item }">
        {{ formatDate(item.appliedAt) }}
      </template>
    </v-data-table-server>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ledgerApi } from '../api'

const items = ref([])
const totalItems = ref(0)
const page = ref(0)
const size = ref(10)
const loading = ref(false)

const filters = ref({ status: null, department: '', keyword: '' })

const statusOptions = [
  { value: 'SUBMITTED', label: '제출 완료' },
  { value: 'UNDER_REVIEW', label: '검토 중' },
  { value: 'APPROVED', label: '승인' },
  { value: 'REJECTED', label: '반려' },
  { value: 'HOLD', label: '보류' },
  { value: 'ACTIVE', label: '사용 중' },
  { value: 'REVOKED', label: '해지' }
]

const headers = [
  { title: '#', key: 'id', width: 60 },
  { title: '신청일', key: 'appliedAt' },
  { title: '부서', key: 'department' },
  { title: '성명', key: 'applicantName' },
  { title: '신청 도구', key: 'toolTypeLabel' },
  { title: '사용 목적', key: 'purpose' },
  { title: '결제 방식', key: 'paymentMethodLabel' },
  { title: '상태', key: 'statusLabel' }
]

function statusColor(label) {
  if (['승인', '사용 중'].includes(label)) return 'success'
  if (['반려', '해지'].includes(label)) return 'error'
  if (label === '보류') return 'grey'
  if (label === '검토 중') return 'warning'
  return 'info'
}

function formatDate(d) {
  if (!d) return ''
  return d.replace('T', ' ').slice(0, 16)
}

async function reload() {
  loading.value = true
  try {
    const r = await ledgerApi.search({ ...filters.value, page: page.value, size: size.value })
    items.value = r.data.content
    totalItems.value = r.data.totalElements
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

function onOptions(opts) {
  page.value = (opts.page || 1) - 1
  size.value = opts.itemsPerPage
  reload()
}

onMounted(reload)
</script>
