import { createContext, useContext, useEffect, useMemo, useState } from "react"
import type { PropsWithChildren } from "react"

export type Language = "tr" | "en"

type LanguageContextValue = {
  language: Language
  setLanguage: (language: Language) => void
  t: (turkish: string, english: string) => string
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

const getInitialLanguage = (): Language => {
  const savedLanguage = localStorage.getItem("taskflow-language")
  if (savedLanguage === "tr" || savedLanguage === "en") return savedLanguage

  return navigator.language.toLowerCase().startsWith("tr") ? "tr" : "en"
}

export function LanguageProvider({ children }: PropsWithChildren) {
  const [language, setLanguage] = useState<Language>(getInitialLanguage)

  useEffect(() => {
    localStorage.setItem("taskflow-language", language)
    document.documentElement.lang = language
  }, [language])

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      t: (turkish: string, english: string) => language === "tr" ? turkish : english
    }),
    [language]
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider")
  }
  return context
}

export function localizeBilingualText(text: string, language: Language) {
  const match = text.match(/^(.*?)\s+\(([^()]*)\)$/)
  if (!match) return text

  return language === "tr" ? match[1] : match[2]
}
