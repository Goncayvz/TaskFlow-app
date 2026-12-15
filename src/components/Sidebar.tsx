import { useEffect, useRef, useState } from "react";
import { NavLink } from "react-router-dom";
import { useUser } from "../context/UserContext";

import { useBadge } from "../context/BadgeContext";
import { useNotification } from "../context/NotificationContext";
import { useLanguage } from "../context/LanguageContext";
import { activateFocusScope } from "../utils/focusScope";

function Sidebar({ mobileOpen = false, onClose }: { mobileOpen?: boolean; onClose?: () => void }) {
  const { user } = useUser();
  const { getEarnedBadgesList } = useBadge();
  const { addNotification } = useNotification();
  const { language, setLanguage, t } = useLanguage();
  const badgeCount = getEarnedBadgesList().length;

  const prevBadgeCountRef = useRef(badgeCount);

  useEffect(() => {
    // sadece sayım artışında bildirim bas
    if (badgeCount > prevBadgeCountRef.current) {
      addNotification(`${t("Rozetler", "Badges")}: ${badgeCount}`, "info", 3500);
    }
    prevBadgeCountRef.current = badgeCount;
  }, [badgeCount, addNotification, t]);

  const [profileOpen, setProfileOpen] = useState(true);
  const [collapsed, setCollapsed] = useState(false);
  const sidebarRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const syncMobileInert = () => {
      if (sidebarRef.current) {
        sidebarRef.current.inert = window.matchMedia("(max-width: 639px)").matches && !mobileOpen;
      }
    };
    syncMobileInert();
    window.addEventListener("resize", syncMobileInert);
    return () => window.removeEventListener("resize", syncMobileInert);
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen || !sidebarRef.current) return;
    return activateFocusScope(sidebarRef.current, () => onClose?.(), closeButtonRef.current);
  }, [mobileOpen, onClose]);

  const navItems = [
    { to: "/", label: t("Gösterge Paneli", "Dashboard"), icon: "🏠" },
    { to: "/tasks", label: t("Görevler", "Tasks"), icon: "✅" },
    { to: "/focus", label: t("Odak", "Focus"), icon: "🎯" },
    { to: "/analytics", label: t("Analizler", "Analytics"), icon: "📊" },
    { to: "/badges", label: t("Rozetler", "Badges"), icon: "🏅" },
    { to: "/store", label: t("Mağaza", "Store"), icon: "🛍️" }
  ];

  const profileContent = (
    <div className={`flex min-w-0 items-center gap-3 ${collapsed ? "justify-center" : ""}`}>
      {user.avatar?.startsWith("data:image") ? (
        <img
          src={user.avatar}
          alt={t("Profil avatarı", "Profile avatar")}
          className="h-10 w-10 shrink-0 rounded-full object-cover"
        />
      ) : (
        <div className="app-sidebar-avatar flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-2xl">
          {user.avatar}
        </div>
      )}

      {!collapsed && (
        <div className="min-w-0 max-w-[180px] overflow-hidden">
          <p className="app-sidebar-user-name truncate font-semibold">{user.name}</p>
          <p className="app-sidebar-muted truncate text-xs">{user.email}</p>
        </div>
      )}
    </div>
  );

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          className="app-sidebar-overlay fixed inset-0 z-40 sm:hidden"
          aria-label={t("Menüyü kapat", "Close menu")}
          onClick={() => onClose?.()}
        />
      )}

      <aside
        id="app-sidebar-navigation"
        ref={sidebarRef}
        aria-label={t("Navigasyon menüsü", "Navigation menu")}
        aria-modal={mobileOpen ? "true" : undefined}
        role={mobileOpen ? "dialog" : undefined}
        className={`app-sidebar fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r p-3 transition-transform duration-300 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } sm:translate-x-0 sm:static sm:z-auto sm:h-screen sm:w-auto ${
          collapsed ? "sm:w-20" : "sm:w-72"
        }`}
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {collapsed && <div className="app-brand text-xl font-bold">TF</div>}
            {!collapsed && (
              <div className="app-brand text-2xl font-bold">TaskFlow</div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              ref={closeButtonRef}
              aria-label={t("Menüyü kapat", "Close menu")}
              onClick={() => onClose?.()}
              className="app-sidebar-control rounded-full border px-2 py-1 text-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 sm:hidden"
              title={t("Menüyü kapat", "Close menu")}
            >
              ✕
            </button>

            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              className="app-sidebar-control hidden rounded-full border px-2 py-1 text-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 sm:inline-flex"
              title={collapsed ? t("Menüyü aç", "Open menu") : t("Menüyü kapat", "Close menu")}
            >
              {collapsed ? "➡" : "⬅"}
            </button>
          </div>
        </div>

        <div
          className={`app-sidebar-profile mb-6 overflow-hidden rounded-xl border transition-all duration-300 ${
            collapsed ? "max-h-[58px] p-2" : profileOpen ? "max-h-[240px] p-3" : "max-h-[58px] p-2"
          }`}
        >
          <button
            type="button"
            onClick={() => setProfileOpen((prev) => !prev)}
            className={`app-sidebar-user-toggle flex w-full min-w-0 items-center text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${collapsed ? "justify-center" : ""}`}
          >
            {profileContent}
          </button>

          {!collapsed && profileOpen && (
            <div className="app-sidebar-tertiary mt-4 text-sm">
              <div className="flex min-w-0 flex-col gap-3">
                <p className="break-words leading-5">
                  {user.jobTitle || t("Görev tutkunu", "Task enthusiast")}
                </p>
                <NavLink
                  to="/profile"
                  onClick={() => onClose?.()}
                  className="app-sidebar-profile-link inline-flex min-h-10 w-full items-center justify-center rounded-lg border px-3 py-2 font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  {t("Profili aç", "Open profile")}
                </NavLink>
              </div>
            </div>
          )}
        </div>

        <nav className="flex-1 flex flex-col gap-2">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => onClose?.()}
              className="app-sidebar-nav-link flex items-center gap-3 rounded-xl px-3 py-2 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              title={item.label}
            >
              <span className="app-sidebar-nav-icon text-lg">{item.icon}</span>
              {!collapsed && <span>{item.label}</span>}

              {item.to === "/badges" && badgeCount > 0 && !collapsed && (
                <span
                  className="app-sidebar-badge ml-auto select-none rounded-full px-2 py-1 text-xs font-bold"
                  aria-label={`${t("Rozet sayısı", "Badge count")}: ${badgeCount}`}
                  title={`${t("Rozet sayısı", "Badge count")}: ${badgeCount}`}
                >
                  {badgeCount}
                </span>
              )}

              {item.to === "/badges" && badgeCount > 0 && collapsed && (
                <span
                  className="app-sidebar-badge ml-auto select-none rounded-full px-2 py-1 text-[10px] font-bold"
                  aria-label={`${t("Rozet sayısı", "Badge count")}: ${badgeCount}`}
                  title={`${t("Rozet sayısı", "Badge count")}: ${badgeCount}`}
                >
                  {badgeCount}
                </span>
              )}
            </NavLink>
          ))}

          {!collapsed && (
            <label className="app-sidebar-language mt-3 flex items-center justify-between gap-3 rounded-xl border px-3 py-2 text-sm">
              <span>{t("Dil", "Language")}</span>
              <select
                value={language}
                onChange={(event) => {
                  const selectedLanguage = event.currentTarget.value
                  if (selectedLanguage === "tr" || selectedLanguage === "en") {
                    setLanguage(selectedLanguage)
                  }
                }}
                aria-label={t("Dil seçin", "Choose language")}
                className="app-sidebar-language-select rounded-lg border px-2 py-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <option value="tr">Türkçe</option>
                <option value="en">English</option>
              </select>
            </label>
          )}

          {/* Boşta kalan alt alanı doldur (responsive) */}
          <div className="mt-auto pb-2 flex items-end justify-center overflow-hidden w-full">
            <div
              className="w-full"
              style={{ height: collapsed ? 92 : 168, maxHeight: "100%" }}
            >
              {/* Sidebar animation removed (DotLottieReact) */}
              <div className="w-full h-full" aria-hidden="true" />

            </div>
          </div>
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;

