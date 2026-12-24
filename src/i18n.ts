import dayjs from "dayjs"
import "dayjs/locale/cs"
import "dayjs/locale/de"
import "dayjs/locale/en"
import "dayjs/locale/es"
import "dayjs/locale/fr"
import "dayjs/locale/it"
import "dayjs/locale/lt"
import "dayjs/locale/nl"
import "dayjs/locale/pl"
import "dayjs/locale/ro"
import "dayjs/locale/ru"
import "dayjs/locale/zh-cn"
import i18n from "i18next"
import { initReactI18next } from "react-i18next"
import LanguageDetector from "i18next-browser-languagedetector"
import HttpBackend from "i18next-http-backend"

const DAYJS_LOCALE_MAP: Record<string, string> = {
  "zh-Hans": "zh-cn",
}

const syncDayjsLocale = (lng?: string) => {
  if (!lng) return
  dayjs.locale(DAYJS_LOCALE_MAP[lng] ?? lng.toLowerCase())
}

i18n.on("languageChanged", syncDayjsLocale)

i18n
  .use(HttpBackend) // Load translations from JSON files
  .use(LanguageDetector) // Detect browser language
  .use(initReactI18next) // Bind with React
  .init({
    fallbackLng: "en", // Default language
    supportedLngs: [
      "cs",
      "de",
      "en",
      "es",
      "fr",
      "it",
      "lt",
      "nl",
      "pl",
      "ro",
      "ru",
      "zh-Hans",
    ], // List of supported languages
    debug: true, // Enable debug mode
    interpolation: {
      escapeValue: false, // React already handles escaping
    },
  })

export default i18n
