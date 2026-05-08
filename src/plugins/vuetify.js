import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import { aliases, mdi } from 'vuetify/iconsets/mdi'

const harnessTheme = {
  dark: false,
  colors: {
    primary: '#1E40AF',
    secondary: '#475569',
    accent: '#0EA5E9',
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6',
    background: '#F8FAFC',
    surface: '#FFFFFF'
  }
}

export default createVuetify({
  icons: {
    defaultSet: 'mdi',
    aliases,
    sets: { mdi }
  },
  theme: {
    defaultTheme: 'harnessTheme',
    themes: { harnessTheme }
  },
  defaults: {
    VBtn: { class: 'text-none' },
    VCard: { rounded: 'lg' }
  }
})
