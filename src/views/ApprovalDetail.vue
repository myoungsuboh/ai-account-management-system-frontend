<template>
  <div v-if="data">
    <v-btn variant="text" prepend-icon="mdi-arrow-left" to="/applications" class="mb-3">목록</v-btn>
    <v-card>
      <v-card-title>신청 #{{ data.id }} · {{ data.applicantName }}</v-card-title>
      <v-card-text>
        <v-row>
          <v-col cols="6">부서: {{ data.department }}</v-col>
          <v-col cols="6">이메일: {{ data.applicantEmail }}</v-col>
          <v-col cols="6">도구: {{ data.toolTypeLabel }}</v-col>
          <v-col cols="6">상태: {{ data.statusLabel }}</v-col>
          <v-col cols="12">활용 계획: {{ data.purpose }}</v-col>
          <v-col cols="12">기대 효과: {{ data.expectedEffect }}</v-col>
        </v-row>
      </v-card-text>
    </v-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { applicationApi } from '../api'

const route = useRoute()
const data = ref(null)

onMounted(async () => {
  const r = await applicationApi.get(route.params.id)
  data.value = r.data
})
</script>
