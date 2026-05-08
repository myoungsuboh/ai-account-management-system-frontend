<template>
  <div>
    <h2 class="text-h4 font-weight-bold mb-2">이상 사용 탐지</h2>
    <div class="text-body-2 text-grey-darken-1 mb-4">3시그마 알고리즘 기반 비정상 토큰 사용 패턴 (US-09)</div>

    <v-card class="mb-3">
      <v-card-text class="d-flex ga-3 align-center flex-wrap">
        <v-text-field v-model="start" type="date" label="시작일" density="compact" hide-details style="max-width:170px" />
        <v-text-field v-model="end" type="date" label="종료일" density="compact" hide-details style="max-width:170px" />
        <v-btn color="primary" :loading="loading" @click="reload">탐지 재실행</v-btn>
      </v-card-text>
    </v-card>

    <v-alert v-if="!loading && items.length === 0" type="success" variant="tonal" class="mb-3">
      <v-icon class="mr-2">mdi-check-circle</v-icon>
      현재 기간에 이상 징후가 발견되지 않았습니다.
    </v-alert>

    <v-data-table v-else :headers="headers" :items="items" :loading="loading" class="elevation-1">
      <template #item.severity="{ item }">
        <v-chip :color="item.severity === 'CRITICAL' ? 'error' : 'warning'" size="small">{{ item.severity }}</v-chip>
      </template>
      <template #item.zScore="{ item }">{{ item.zScore.toFixed(2) }}</template>
      <template #item.observedTokens="{ item }">{{ item.observedTokens.toLocaleString() }}</template>
      <template #item.cost="{ item }">$ {{ Number(item.cost || 0).toFixed(2) }}</template>
    </v-data-table>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { monitoringApi } from '../api'

const today = new Date().toISOString().slice(0, 10)
const monthAgo = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10)
const start = ref(monthAgo)
const end = ref(today)
const items = ref([])
const loading = ref(false)

const headers = [
  { title: '심각도', key: 'severity' },
  { title: '사용자', key: 'userEmail' },
  { title: '부서', key: 'department' },
  { title: '도구', key: 'toolType' },
  { title: '날짜', key: 'metricDate' },
  { title: '관측 토큰', key: 'observedTokens', align: 'end' },
  { title: 'Z-Score', key: 'zScore', align: 'end' },
  { title: '비용', key: 'cost', align: 'end' },
  { title: '사유', key: 'reason' }
]

async function reload() {
  loading.value = true
  try {
    const r = await monitoringApi.anomalies({ start: start.value, end: end.value })
    items.value = r.data
  } finally { loading.value = false }
}

onMounted(reload)
</script>
