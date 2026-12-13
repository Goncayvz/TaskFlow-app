import { useState } from "react";
import { useLanguage } from "../context/LanguageContext";
import { useProgression } from "../context/ProgressionContext";
import {
  getStoreItemStatus,
  getStoreItemsByCategory,
  isStoreItemAffordable,
  type StoreItemStatus,
} from "./storeHelpers";
import { STORE_ITEMS, type StoreCategory, type StoreItem } from "../data/storeItems";

const previewBackgrounds: Record<string, string> = {
  "theme-midnight": "linear-gradient(135deg, #dce8ff, #e8ddfb)",
  "theme-violet": "linear-gradient(135deg, #f8dce8, #e8ddfb)",
  "background-aurora": "linear-gradient(135deg, #d9effc, #e8ddfb)",
  "background-forest": "linear-gradient(135deg, #d8f3e5, #e7f2ce)",
  "icon-celestial": "linear-gradient(135deg, #fff1b8, #e8ddfb)",
  "icon-nature": "linear-gradient(135deg, #d8f3e5, #d9effc)",
  "decoration-golden-frame": "linear-gradient(135deg, #fff1b8, #f8dce8)",
  "decoration-sparkle": "linear-gradient(135deg, #f8dce8, #d9effc)",
};

const statusClasses: Record<StoreItemStatus, string> = {
  available: "border-violet-200 bg-violet-100 text-violet-900",
  owned: "border-emerald-200 bg-emerald-100 text-emerald-900",
  active: "border-amber-200 bg-amber-100 text-amber-900",
};

function Store() {
  const { t, language } = useLanguage();
  const {
    availableXp,
    purchaseStoreItem,
    activateStoreItem,
    isStoreItemOwned,
    isStoreItemActive,
  } = useProgression();
  const [activeCategory, setActiveCategory] = useState<StoreCategory>("themes");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const categories: { id: StoreCategory; label: string; icon: string }[] = [
    { id: "themes", label: t("Temalar", "Themes"), icon: "🎨" },
    { id: "backgrounds", label: t("Arka Planlar", "Backgrounds"), icon: "🖼️" },
    { id: "icons", label: t("İkonlar", "Icons"), icon: "✨" },
    {
      id: "profile-decorations",
      label: t("Profil Süslemeleri", "Profile Decorations"),
      icon: "🏅",
    },
  ];

  const visibleItems = getStoreItemsByCategory(STORE_ITEMS, activeCategory);

  function handlePurchase(item: StoreItem) {
    setFeedback(null);

    if (isStoreItemOwned(item.id)) {
      setFeedback({
        type: "error",
        message: t(
          "Bu ürüne zaten sahipsiniz.",
          "You already own this item."
        ),
      });
      return;
    }

    if (!isStoreItemAffordable(availableXp, item.price)) {
      setFeedback({
        type: "error",
        message: t(
          `Yetersiz XP. Bu ürün için ${item.price} XP gerekiyor.`,
          `Not enough XP. This item costs ${item.price} XP.`
        ),
      });
      return;
    }

    if (!purchaseStoreItem(item.id)) {
      setFeedback({
        type: "error",
        message: t(
          "Satın alma tamamlanamadı. XP bakiyeniz değiştirilmedi.",
          "Purchase failed. Your XP balance was not changed."
        ),
      });
      return;
    }

    setFeedback({
      type: "success",
      message: t(
        `${item.name.tr} satın alındı.`,
        `${item.name.en} purchased.`
      ),
    });
  }

  function handleActivation(item: StoreItem) {
    setFeedback(null);

    if (!isStoreItemOwned(item.id)) {
      setFeedback({
        type: "error",
        message: t(
          "Etkinleştirmek için önce bu ürünü satın almalısınız.",
          "Purchase this item before activating it."
        ),
      });
      return;
    }

    if (isStoreItemActive(item.id)) return;

    if (!activateStoreItem(item.id)) {
      setFeedback({
        type: "error",
        message: t(
          "Ürün etkinleştirilemedi. Lütfen tekrar deneyin.",
          "The item could not be activated. Please try again."
        ),
      });
      return;
    }

    setFeedback({
      type: "success",
      message: t(
        `${item.name.tr} etkinleştirildi.`,
        `${item.name.en} activated.`
      ),
    });
  }

  function getStatusLabel(status: StoreItemStatus) {
    if (status === "active") return t("Aktif", "Active");
    if (status === "owned") return t("Sahip Olundu", "Owned");
    return t("Mağazada", "Available");
  }

  return (
    <div className="relative min-h-full overflow-hidden bg-transparent px-4 py-6 sm:p-8">
      <div className="relative z-10 mx-auto max-w-7xl">
        <header className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-violet-300">
              {t("Kişiselleştirme", "Personalization")}
            </p>
            <h1 className="text-3xl font-bold sm:text-4xl">
              🛍️ {t("Mağaza", "Store")}
            </h1>
            <p className="mt-2 text-zinc-400">
              {t("XP bakiyeniz", "Your XP balance")}
            </p>
          </div>
          <div className="flex items-center gap-3 self-start rounded-2xl border border-amber-200/20 bg-amber-200/10 px-5 py-3 text-amber-100 shadow-lg shadow-amber-950/10 sm:self-auto">
            <span className="text-2xl" aria-hidden="true">⭐</span>
            <div>
              <p className="text-xs text-amber-100/70">
                {t("Kullanılabilir XP", "Available XP")}
              </p>
              <p className="text-xl font-bold">{availableXp} XP</p>
            </div>
          </div>
        </header>

        {feedback && (
          <div
            role={feedback.type === "error" ? "alert" : "status"}
            className={`mb-5 rounded-xl border px-4 py-3 text-sm ${
              feedback.type === "error"
                ? "border-rose-300/30 bg-rose-400/10 text-rose-100"
                : "border-emerald-300/30 bg-emerald-400/10 text-emerald-100"
            }`}
          >
            {feedback.message}
          </div>
        )}

        <div
          className="mb-7 flex flex-wrap gap-2"
          role="group"
          aria-label={t("Mağaza kategorileri", "Store categories")}
        >
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              aria-pressed={activeCategory === category.id}
              onClick={() => {
                setActiveCategory(category.id);
                setFeedback(null);
              }}
              className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300 ${
                activeCategory === category.id
                  ? "bg-violet-400 text-violet-950 shadow-lg shadow-violet-950/20"
                  : "border border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10"
              }`}
            >
              <span aria-hidden="true">{category.icon}</span>
              {category.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visibleItems.map((item) => {
            const isOwned = isStoreItemOwned(item.id);
            const isActive = isStoreItemActive(item.id);
            const status = getStoreItemStatus(isOwned, isActive);

            return (
              <article
                key={item.id}
                className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-slate-900/70 shadow-xl shadow-black/10 transition hover:-translate-y-1 hover:border-violet-200/30 hover:shadow-violet-950/20"
              >
                <div
                  className="relative flex h-36 items-center justify-center border-b border-black/5"
                  style={{ background: previewBackgrounds[item.id] }}
                >
                  <span
                    className="flex h-20 w-20 items-center justify-center rounded-2xl border border-white/70 bg-white/45 text-5xl shadow-lg shadow-slate-900/10 backdrop-blur-sm"
                    aria-hidden="true"
                  >
                    {item.preview}
                  </span>
                  <span
                    className={`absolute right-3 top-3 rounded-full border px-3 py-1 text-xs font-semibold ${statusClasses[status]}`}
                  >
                    {getStatusLabel(status)}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h2 className="text-lg font-bold text-white">
                    {item.name[language]}
                  </h2>
                  <p className="mt-1 min-h-10 text-sm leading-5 text-zinc-400">
                    {item.description[language]}
                  </p>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
                    <p className="shrink-0 text-sm font-bold text-amber-200">
                      ⭐ {item.price} XP
                    </p>

                    {status === "active" ? (
                      <button
                        type="button"
                        disabled
                        className="min-h-10 rounded-xl border border-amber-200/20 bg-amber-200/10 px-4 py-2 text-sm font-semibold text-amber-100 disabled:cursor-not-allowed disabled:opacity-70"
                      >
                        {t("Aktif", "Active")}
                      </button>
                    ) : status === "owned" ? (
                      <button
                        type="button"
                        onClick={() => handleActivation(item)}
                        className="min-h-10 rounded-xl bg-emerald-300 px-4 py-2 text-sm font-bold text-emerald-950 transition hover:bg-emerald-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-200"
                      >
                        {t("Ücretsiz Etkinleştir", "Activate for Free")}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handlePurchase(item)}
                        className="min-h-10 rounded-xl bg-violet-300 px-4 py-2 text-sm font-bold text-violet-950 transition hover:bg-violet-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-200"
                      >
                        {t("XP ile Satın Al", "Buy with XP")}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default Store;
