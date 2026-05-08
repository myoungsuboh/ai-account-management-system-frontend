<template>
  <v-app>
    <v-app-bar color="primary" elevation="2" density="comfortable">
      <v-app-bar-nav-icon variant="text" @click.stop="drawer = !drawer" />
      <v-app-bar-title>
        <span class="text-h6 font-weight-bold">harness · AI 계정 관리 시스템</span>
      </v-app-bar-title>
      <v-spacer />
      <v-chip color="white" variant="outlined" prepend-icon="mdi-shield-check" class="mr-2">
        AX 추진팀
      </v-chip>
      <v-btn icon variant="text">
        <v-icon>mdi-account-circle</v-icon>
      </v-btn>
    </v-app-bar>

    <v-navigation-drawer v-model="drawer" :rail="rail" permanent>
      <v-list density="compact" nav>
        <v-list-item v-for="item in nav" :key="item.to" :to="item.to" :prepend-icon="item.icon" :title="item.title" />
      </v-list>
      <template #append>
        <div class="pa-2">
          <v-btn block variant="tonal" :prepend-icon="rail ? 'mdi-chevron-right' : 'mdi-chevron-left'"
                 @click="rail = !rail">
            {{ rail ? '' : '접기' }}
          </v-btn>
        </div>
      </template>
    </v-navigation-drawer>

    <v-main>
      <v-container fluid class="pa-6">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup>
import { ref } from 'vue'

const drawer = ref(true)
const rail = ref(false)

const nav = [
  { to: '/', title: '대시보드', icon: 'mdi-view-dashboard' },
  { to: '/applications/new', title: 'AI 도구 신청', icon: 'mdi-plus-box' },
  { to: '/applications', title: '결재 처리', icon: 'mdi-check-decagram' },
  { to: '/ledger', title: '관리 대장', icon: 'mdi-file-table-box-multiple' },
  { to: '/credentials', title: '자격 증명', icon: 'mdi-key-variant' },
  { to: '/best-practices', title: 'Best Practice', icon: 'mdi-lightbulb-on' },
  { to: '/anomalies', title: '이상 탐지', icon: 'mdi-alert-octagon' },
  { to: '/security/verify', title: '보안 증빙', icon: 'mdi-shield-lock' }
]
</script>

<style>
.fade-enter-active,
.fade-leave-active { transition: opacity 0.18s ease; }
.fade-enter-from,
.fade-leave-to { opacity: 0; }
html, body { background: #F8FAFC; }
</style>
