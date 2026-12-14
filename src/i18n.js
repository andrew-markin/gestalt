import Vue from 'vue'

const messages = {}
const locales = require.context('./locales', true, /[A-Za-z0-9-_,\s]+\.json$/i)
locales.keys().forEach((key) => {
  const matched = key.match(/([A-Za-z0-9-_]+)\./i)
  if (matched && (matched.length > 1)) {
    const locale = matched[1]
    messages[locale] = locales(key)
  }
})

const trimLocale = (locale) => locale && locale.trim().split(/-|_/)[0]
const navigatorLocale = trimLocale(
  navigator.languages !== undefined
    ? navigator.languages[0]
    : navigator.language
)

const LOCALE_KEY = 'locale'

export const preferLocale = (value) => {
  if (value !== navigatorLocale) localStorage.setItem(LOCALE_KEY, value)
  else localStorage.removeItem(LOCALE_KEY)
}

// A tiny stand-in for vue-i18n (dropped over its unpatchable in Vue 2
// prototype pollution advisory): the app only needs flat dictionaries, the
// current locale and the list of available ones
const state = Vue.observable({
  locale: localStorage.getItem(LOCALE_KEY) || navigatorLocale || 'en'
})

const i18n = {
  get locale () {
    return state.locale
  },
  set locale (value) {
    state.locale = value
  },
  get availableLocales () {
    return Object.keys(messages)
  },
  t (key, locale) {
    const dictionary = messages[locale || state.locale] || messages.en
    return dictionary[key] !== undefined ? dictionary[key] : key
  }
}

Vue.prototype.$i18n = i18n
// Like vue-i18n did, expose $t directly on the prototype for templates
Vue.prototype.$t = i18n.t

export default i18n
