import { createContext, useContext, useState, useEffect } from 'react'
import { translations } from '../i18n/translations.js'

const LangContext = createContext(null)

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(
    () => localStorage.getItem('siteiq_lang') || 'ar'
  )

  const setLang = (l) => {
    setLangState(l)
    localStorage.setItem('siteiq_lang', l)
  }

  const t = translations[lang] || translations.ar

  useEffect(() => {
    const root = document.getElementById('html-root')
    if (root) {
      root.setAttribute('lang', lang)
      root.setAttribute('dir', t.dir)
    }
  }, [lang, t.dir])

  return (
    <LangContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LangContext.Provider>
  )
}

export function useLang() {
  const ctx = useContext(LangContext)
  if (!ctx) throw new Error('useLang must be used within LangProvider')
  return ctx
}
