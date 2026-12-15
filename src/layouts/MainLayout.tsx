import { useEffect, useRef, useState } from "react"
import { Outlet } from "react-router-dom"
import Sidebar from "../components/Sidebar"
import NotificationContainer from "../components/NotificationContainer"
import { CursorEffectLayer, XpRewardEffect } from "../components/CosmeticEffects"
import { useLanguage } from "../context/LanguageContext"

function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const menuButtonRef = useRef<HTMLButtonElement | null>(null)
  const wasSidebarOpenRef = useRef(false)
  const { t } = useLanguage()

  useEffect(() => {
    if (wasSidebarOpenRef.current && !sidebarOpen) menuButtonRef.current?.focus()
    wasSidebarOpenRef.current = sidebarOpen
  }, [sidebarOpen])

  return (
    <div className="app-shell min-h-screen sm:flex">
      <header className="app-mobile-header sticky top-0 z-30 flex items-center justify-between border-b backdrop-blur px-4 py-3 sm:hidden">
        <button
          type="button"
          ref={menuButtonRef}
          aria-expanded={sidebarOpen}
          aria-controls="app-sidebar-navigation"
          aria-label={sidebarOpen ? t("Menüyü kapat", "Close menu") : t("Menüyü aç", "Open menu")}
          onClick={() => setSidebarOpen(true)}
          className="app-mobile-menu-button rounded-xl border px-3 py-2 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          {t("Menü", "Menu")}
        </button>
        <span className="app-brand font-bold">TaskFlow</span>
        <div className="w-[64px]" aria-hidden="true" />
      </header>

      <Sidebar mobileOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="app-main min-h-screen min-w-0 flex-1 overflow-x-hidden">
        <Outlet />
      </main>

      <NotificationContainer />
      <CursorEffectLayer />
      <XpRewardEffect />
    </div>
  )
}
export default MainLayout
