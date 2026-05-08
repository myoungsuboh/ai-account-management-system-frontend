<template>
  <div>
  <v-stepper v-model="step" :items="['신청자 정보', '도구 정보', '활용 계획', '보안 서약', '완료']" hide-actions>
    <template #item.1>
      <v-card flat>
        <v-card-title>신청자 정보</v-card-title>
        <v-card-text>
          <v-row>
            <v-col cols="12" md="6"><v-text-field v-model="form.applicantName" label="성명 *" /></v-col>
            <v-col cols="12" md="6"><v-text-field v-model="form.department" label="소속 부서 *" /></v-col>
            <v-col cols="12" md="6"><v-text-field v-model="form.position" label="직책" /></v-col>
            <v-col cols="12" md="6"><v-text-field v-model="form.applicantEmail" label="사내 이메일 *" type="email" /></v-col>
          </v-row>
        </v-card-text>
        <v-card-actions class="justify-end">
          <v-btn color="primary" @click="step = 2" :disabled="!form.applicantName || !form.applicantEmail || !form.department">다음</v-btn>
        </v-card-actions>
      </v-card>
    </template>

    <template #item.2>
      <v-card flat>
        <v-card-title>도구 정보</v-card-title>
        <v-card-text>
          <v-row>
            <v-col cols="12" md="6">
              <v-select v-model="form.toolType" :items="tools" item-title="label" item-value="code" label="신청 AI 도구 *" @update:modelValue="loadAuthFields" />
            </v-col>
            <v-col cols="12" md="6">
              <v-select v-model="form.billingCycle" :items="['MONTHLY','YEARLY']" label="결제 주기 *" />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model.number="form.monthlyCost" type="number" label="예상 월 구독료 (KRW) *" prefix="₩" />
            </v-col>
            <v-col cols="12" md="6">
              <v-text-field v-model="form.desiredStartDate" type="date" label="희망 시작일" />
            </v-col>
            <v-col cols="12" md="6">
              <v-select v-model="form.paymentMethod" :items="paymentOptions" item-title="label" item-value="value" label="결제 방식 *" />
            </v-col>
          </v-row>

          <v-card v-if="authFields.length" variant="outlined" class="mt-4">
            <v-card-title class="text-subtitle-1">선택한 도구의 인증 정보 (사후 자동 채움)</v-card-title>
            <v-card-text>
              <v-row>
                <v-col v-for="f in authFields" :key="f.key" cols="12" md="6">
                  <v-text-field :model-value="''" :label="f.label + (f.required ? ' *' : '')"
                                :placeholder="f.placeholder" :type="f.type" disabled hint="자격 증명 등록 시 입력합니다" persistent-hint />
                </v-col>
              </v-row>
            </v-card-text>
          </v-card>
        </v-card-text>
        <v-card-actions class="justify-space-between">
          <v-btn variant="text" @click="step = 1">이전</v-btn>
          <v-btn color="primary" @click="step = 3" :disabled="!form.toolType || !form.billingCycle || !form.paymentMethod">다음</v-btn>
        </v-card-actions>
      </v-card>
    </template>

    <template #item.3>
      <v-card flat>
        <v-card-title>업무 활용 계획</v-card-title>
        <v-card-text>
          <v-text-field v-model="form.jobCategory" label="주요 활용 직무" placeholder="개발/코딩, 기획, 디자인 등" class="mb-3" />
          <v-textarea v-model="form.purpose" label="구체적 활용 시나리오 *" rows="4"
                      placeholder="예: 기존 레거시 코드의 MSA 전환을 위한 리팩토링 및 테스트 코드 자동 생성 업무에 활용 예정" />
          <v-textarea v-model="form.expectedEffect" label="기대 효과" rows="3"
                      placeholder="예: 단순 반복 코딩 시간 30% 단축 및 코드 리뷰 프로세스 효율화" />
        </v-card-text>
        <v-card-actions class="justify-space-between">
          <v-btn variant="text" @click="step = 2">이전</v-btn>
          <v-btn color="primary" @click="step = 4" :disabled="!form.purpose">다음</v-btn>
        </v-card-actions>
      </v-card>
    </template>

    <template #item.4>
      <v-card flat>
        <v-card-title>5대 보안 서약 (필수 동의)</v-card-title>
        <v-card-text>
          <v-alert type="info" variant="tonal" class="mb-4">
            모든 항목에 동의해야 신청 버튼이 활성화됩니다 (POL-04).
          </v-alert>
          <v-list>
            <v-list-item v-for="p in pledgeItems" :key="p.key">
              <template #prepend>
                <v-checkbox v-model="pledge[p.key]" hide-details color="primary" />
              </template>
              <v-list-item-title class="font-weight-bold">{{ p.title }}</v-list-item-title>
              <v-list-item-subtitle class="text-wrap">{{ p.desc }}</v-list-item-subtitle>
            </v-list-item>
          </v-list>
        </v-card-text>
        <v-card-actions class="justify-space-between">
          <v-btn variant="text" @click="step = 3">이전</v-btn>
          <v-btn color="primary" :disabled="!allAgreed || submitting" :loading="submitting" @click="submit">신청 제출</v-btn>
        </v-card-actions>
      </v-card>
    </template>

    <template #item.5>
      <v-card flat>
        <v-card-text class="text-center pa-10">
          <v-icon size="80" color="success">mdi-check-circle</v-icon>
          <h2 class="text-h4 mt-4">신청이 완료되었습니다</h2>
          <p class="text-body-1 mt-2">신청서 ID: <strong>{{ result?.id }}</strong> · 상태: {{ result?.statusLabel }}</p>
          <v-btn class="mt-6" color="primary" to="/applications">결재 진행 상황 확인</v-btn>
          <v-btn class="mt-6 ml-2" variant="tonal" @click="reset">새로 작성</v-btn>
        </v-card-text>
      </v-card>
    </template>
  </v-stepper>

  <v-snackbar v-model="snack" :color="snackColor" timeout="4000">{{ snackText }}</v-snackbar>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { applicationApi, pledgeApi, toolApi } from '../api'

const step = ref(1)
const submitting = ref(false)
const tools = ref([])
const authFields = ref([])
const result = ref(null)
const snack = ref(false)
const snackText = ref('')
const snackColor = ref('success')

const paymentOptions = [
  { value: 'CENTRAL_CARD', label: '법인카드 (중앙 관리형)' },
  { value: 'INDIVIDUAL_REIMBURSE', label: '개인 정산형' }
]

const blankForm = () => ({
  applicantName: '', applicantEmail: '', department: '', position: '',
  toolType: null, billingCycle: 'MONTHLY', monthlyCost: 27000,
  desiredStartDate: '', jobCategory: '', purpose: '', expectedEffect: '',
  paymentMethod: 'CENTRAL_CARD'
})
const blankPledge = () => ({
  confidentialDataPledge: false, personalInfoPledge: false, optOutPledge: false,
  resultResponsibilityPledge: false, accountSharingPledge: false
})

const form = ref(blankForm())
const pledge = ref(blankPledge())

const pledgeItems = [
  { key: 'confidentialDataPledge', title: '기밀 정보 입력 금지', desc: '회사 기밀, 고객사(HD Hyundai, HL Mando 등)의 소스 코드 및 영업 비밀을 프롬프트에 입력하지 않겠습니다.' },
  { key: 'personalInfoPledge', title: '개인정보 보호', desc: '이름, 연락처, 주민번호 등 식별 가능한 개인정보를 입력하지 않겠습니다.' },
  { key: 'optOutPledge', title: '학습 제외 설정', desc: "도구 내 '데이터 학습 방지(Opt-out)' 설정이 가능한 경우 반드시 활성화하겠습니다." },
  { key: 'resultResponsibilityPledge', title: '결과물 책임', desc: 'AI가 생성한 결과물(코드, 문서 등)의 최종 검토 및 책임은 본인에게 있음을 인지합니다.' },
  { key: 'accountSharingPledge', title: '계정 공유 금지', desc: '1인 1계정 원칙을 준수하며, 타인에게 대여하지 않겠습니다.' }
]

const allAgreed = computed(() => Object.values(pledge.value).every(Boolean))

async function loadTools() {
  try {
    const r = await toolApi.list()
    tools.value = r.data
  } catch (e) { console.error(e) }
}

async function loadAuthFields() {
  if (!form.value.toolType) { authFields.value = []; return }
  try {
    const r = await toolApi.authFields(form.value.toolType)
    authFields.value = r.data
  } catch (e) { authFields.value = [] }
}

async function submit() {
  submitting.value = true
  try {
    const payload = { ...form.value }
    if (!payload.desiredStartDate) delete payload.desiredStartDate
    const created = await applicationApi.create(payload)
    result.value = created.data
    await pledgeApi.submit({
      applicationId: created.data.id,
      userEmail: form.value.applicantEmail,
      ...pledge.value
    })
    step.value = 5
    showSnack('신청 및 보안 서약 완료', 'success')
  } catch (e) {
    showSnack(e.message, 'error')
  } finally {
    submitting.value = false
  }
}

function reset() {
  form.value = blankForm()
  pledge.value = blankPledge()
  result.value = null
  authFields.value = []
  step.value = 1
}

function showSnack(text, color) {
  snackText.value = text
  snackColor.value = color
  snack.value = true
}

onMounted(loadTools)
</script>
