import { LANG } from '@/constant'
import { language } from '@/store/settings'
import { createI18n } from 'vue-i18n'
import en from './en'
import ru from './ru'

export const i18n = createI18n({
  legacy: false,
  locale: language.value,
  messages: {
    [LANG.EN_US]: en,
    [LANG.RU_RU]: ru,
  },
})
