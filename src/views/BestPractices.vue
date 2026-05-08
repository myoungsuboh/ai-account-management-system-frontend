<template>
  <div>
    <div class="d-flex justify-space-between align-center mb-3">
      <div>
        <h2 class="text-h4 font-weight-bold">Best Practice</h2>
        <div class="text-body-2 text-grey-darken-1">우수 사례 공유 및 ROI 기반 생산성 지표 (US-06)</div>
      </div>
      <v-btn color="primary" prepend-icon="mdi-lightbulb-on" @click="dialog = true">사례 등록</v-btn>
    </div>

    <v-text-field v-model="keyword" label="검색 (제목/내용/태그)" prepend-inner-icon="mdi-magnify"
                  density="comfortable" class="mb-3" @keyup.enter="reload" />

    <v-row>
      <v-col v-for="b in items" :key="b.id" cols="12" md="6" lg="4">
        <v-card height="100%">
          <v-card-title class="text-subtitle-1 font-weight-bold">{{ b.title }}</v-card-title>
          <v-card-subtitle>{{ b.author }} · {{ b.department }} · {{ b.toolType }}</v-card-subtitle>
          <v-card-text>
            <p class="mb-2 text-body-2">{{ b.content }}</p>
            <div class="d-flex ga-1 flex-wrap mb-2">
              <v-chip v-for="t in (b.tags || '').split(',').filter(Boolean)" :key="t" size="x-small" color="primary" variant="tonal">{{ t.trim() }}</v-chip>
            </div>
            <v-divider class="my-2" />
            <div class="d-flex justify-space-between text-caption">
              <span>주당 절감: <strong>{{ b.savedHoursPerWeek }}h</strong></span>
              <span>예상 ROI: <strong>₩ {{ Number(b.estimatedRoi || 0).toLocaleString() }}</strong></span>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-dialog v-model="dialog" max-width="700">
      <v-card>
        <v-card-title>Best Practice 등록</v-card-title>
        <v-card-text>
          <v-text-field v-model="form.title" label="제목 *" />
          <v-textarea v-model="form.content" label="활용 내용 *" rows="4" />
          <v-row>
            <v-col cols="6"><v-text-field v-model="form.author" label="작성자 *" /></v-col>
            <v-col cols="6"><v-text-field v-model="form.department" label="부서 *" /></v-col>
            <v-col cols="6"><v-select v-model="form.toolType" :items="tools" item-title="label" item-value="code" label="도구 *" /></v-col>
            <v-col cols="6"><v-text-field v-model="form.tags" label="태그 (쉼표 구분)" /></v-col>
            <v-col cols="6"><v-text-field v-model.number="form.savedHoursPerWeek" type="number" label="주당 절감 시간" suffix="h" /></v-col>
            <v-col cols="6"><v-text-field v-model.number="form.estimatedRoi" type="number" label="예상 ROI (KRW)" prefix="₩" /></v-col>
          </v-row>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="dialog = false">취소</v-btn>
          <v-btn color="primary" :loading="saving" @click="save">등록</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-snackbar v-model="snack" :color="snackColor" timeout="3000">{{ snackText }}</v-snackbar>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { bestPracticeApi, toolApi } from '../api'

const items = ref([])
const tools = ref([])
const keyword = ref('')
const dialog = ref(false)
const saving = ref(false)
const snack = ref(false)
const snackText = ref('')
const snackColor = ref('success')
const blank = () => ({ title: '', content: '', author: '', department: '', toolType: null, tags: '', savedHoursPerWeek: 0, estimatedRoi: 0 })
const form = ref(blank())

async function reload() {
  const r = await bestPracticeApi.list({ keyword: keyword.value || undefined, page: 0, size: 30 })
  items.value = r.data.content
}

async function save() {
  saving.value = true
  try {
    await bestPracticeApi.create(form.value)
    dialog.value = false
    form.value = blank()
    snackText.value = '등록 완료'; snackColor.value = 'success'; snack.value = true
    await reload()
  } catch (e) {
    snackText.value = e.message; snackColor.value = 'error'; snack.value = true
  } finally { saving.value = false }
}

onMounted(async () => {
  const t = await toolApi.list(); tools.value = t.data
  await reload()
})
</script>
