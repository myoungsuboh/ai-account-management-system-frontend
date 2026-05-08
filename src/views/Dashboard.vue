<template>
  <div>
    <div class="d-flex align-center justify-space-between mb-4">
      <div>
        <h2 class="text-h4 font-weight-bold">대시보드</h2>
        <div class="text-body-2 text-grey-darken-1">전사 AI 사용량 모니터링 및 비용 KPI</div>
      </div>
      <div class="d-flex ga-2">
        <v-text-field v-model="start" type="date" density="compact" label="시작일" hide-details
                      style="max-width:160px" @update:modelValue="reload" />
        <v-text-field v-model="end" type="date" density="compact" label="종료일" hide-details
                      style="max-width:160px" @update:modelValue="reload" />
        <v-btn color="primary" prepend-icon="mdi-refresh" :loading="loading" @click="reload">새로고침</v-btn>
      </div>
    </div>

    <v-row>
      <v-col v-for="kpi in kpis" :key="kpi.label" cols="12" sm="6" md="3">
        <v-card variant="elevated">
          <v-card-text>
            <div class="d-flex align-center mb-2">
              <v-avatar :color="kpi.color" size="40" variant="tonal" class="mr-3">
                <v-icon>{{ kpi.icon }}</v-icon>
              </v-avatar>
              <div class="text-caption text-grey">{{ kpi.label }}</div>
            </div>
            <div class="text-h4 font-weight-bold">{{ kpi.value }}</div>
            <div class="text-caption text-grey-darken-1">{{ kpi.hint }}</div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-row class="mt-2">
      <v-col cols="12" md="6">
        <v-card>
          <v-card-title>부서별 토큰 사용량</v-card-title>
          <v-card-text style="height: 320px">
            <Bar v-if="deptData" :data="deptData" :options="chartOptions" />
            <div v-else class="text-center text-grey">데이터 없음</div>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="12" md="6">
        <v-card>
          <v-card-title>도구별 비용 분포</v-card-title>
          <v-card-text style="height: 320px">
            <Doughnut v-if="toolData" :data="toolData" :options="chartOptions" />
            <div v-else class="text-center text-grey">데이터 없음</div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-row class="mt-2">
      <v-col cols="12">
        <v-card>
          <v-card-title>일자별 사용 추이</v-card-title>
          <v-card-text style="height: 320px">
            <Line v-if="trendData" :data="trendData" :options="chartOptions" />
            <div v-else class="text-center text-grey">데이터 없음</div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { Bar, Doughnut, Line } from 'vue-chartjs'
import {
  Chart, BarElement, CategoryScale, LinearScale, ArcElement,
  PointElement, LineElement, Tooltip, Legend, Title, Filler
} from 'chart.js'
import { dashboardApi } from '../api'

Chart.register(BarElement, CategoryScale, LinearScale, ArcElement, PointElement, LineElement, Tooltip, Legend, Title, Filler)

const today = new Date().toISOString().slice(0, 10)
const monthAgo = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10)

const start = ref(monthAgo)
const end = ref(today)
const loading = ref(false)
const stats = ref(null)

const palette = ['#1E40AF', '#0EA5E9', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899']

const kpis = computed(() => {
  if (!stats.value) return []
  const s = stats.value
  return [
    { label: '활성 사용자', value: s.totalUsers + '명', hint: '집계 기간 내 사용 인원', icon: 'mdi-account-multiple', color: 'primary' },
    { label: '사용 중 계정', value: s.activeApplications + '건', hint: `대기 ${s.pendingApplications}건`, icon: 'mdi-key-chain', color: 'success' },
    { label: '총 비용 (USD)', value: '$' + Number(s.totalCost || 0).toFixed(2), hint: `절감률 ${s.costSavingPercent}%`, icon: 'mdi-cash-multiple', color: 'warning' },
    { label: '총 토큰', value: Number(s.totalTokens || 0).toLocaleString(), hint: `호출 ${Number(s.totalCalls || 0).toLocaleString()}회`, icon: 'mdi-chart-areaspline', color: 'info' }
  ]
})

const chartOptions = { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }

const deptData = computed(() => {
  if (!stats.value?.byDepartment?.length) return null
  return {
    labels: stats.value.byDepartment.map(d => d.department),
    datasets: [{
      label: '토큰',
      data: stats.value.byDepartment.map(d => d.tokens),
      backgroundColor: palette
    }]
  }
})

const toolData = computed(() => {
  if (!stats.value?.byTool?.length) return null
  return {
    labels: stats.value.byTool.map(t => t.toolLabel),
    datasets: [{
      data: stats.value.byTool.map(t => Number(t.cost)),
      backgroundColor: palette
    }]
  }
})

const trendData = computed(() => {
  if (!stats.value?.dailyTrend?.length) return null
  return {
    labels: stats.value.dailyTrend.map(d => d.date),
    datasets: [{
      label: '토큰 사용량',
      data: stats.value.dailyTrend.map(d => d.tokens),
      borderColor: '#1E40AF',
      backgroundColor: 'rgba(30,64,175,0.15)',
      fill: true,
      tension: 0.3
    }]
  }
})

async function reload() {
  loading.value = true
  try {
    const r = await dashboardApi.stats({ start: start.value, end: end.value })
    stats.value = r.data
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

onMounted(reload)
</script>
