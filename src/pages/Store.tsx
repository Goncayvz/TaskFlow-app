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
import "../styles/store.css";

const previewBackgrounds: Record<string, string> = {
  "theme-midnight": "linear-gradient(135deg, #0f172a, #1e3a8a, #38bdf8)",
  "theme-violet": "linear-gradient(135deg, #1f1235, #6d28d9, #e879f9)",
  "theme-abyssal": "linear-gradient(135deg, #062a3a, #20b8c5, #104d74)",
  "theme-steampunk": "linear-gradient(135deg, #5c3220, #d69a45, #3a251f)",
  "theme-atlantis": "linear-gradient(135deg, #0b657e, #52d6c8, #d9af52)",
  "theme-alchemist": "linear-gradient(135deg, #17664a, #8e59b5, #385044)",
  "theme-eldergrove": "linear-gradient(135deg, #28422b, #a1a45c, #66513d)",
  "theme-crystal-cave": "linear-gradient(135deg, #6d4ba3, #72d6ec, #d1c5ff)",
  "theme-dragon-realm": "linear-gradient(135deg, #310f18, #d94535, #efac36)",
  "theme-enchanted-library": "linear-gradient(135deg, #4a1f2b, #8b5236, #d8b15a)",
  "theme-moon-palace": "linear-gradient(135deg, #182c50, #b8c6df, #b5a2de)",
  "theme-astral-observatory": "linear-gradient(135deg, #15113f, #6554c0, #f0c64f)",
  "background-aurora": "linear-gradient(135deg, #d9effc, #e8ddfb)",
  "background-forest": "linear-gradient(135deg, #d8f3e5, #e7f2ce)",
  "icon-celestial": "linear-gradient(135deg, #fff1b8, #e8ddfb)",
  "icon-nature": "linear-gradient(135deg, #d8f3e5, #d9effc)",
  "decoration-golden-frame": "linear-gradient(135deg, #fff1b8, #f8dce8)",
  "decoration-sparkle": "linear-gradient(135deg, #f8dce8, #d9effc)",
};

const statusClasses: Record<StoreItemStatus, string> = {
  available: "store-item-status--available",
  owned: "store-item-status--owned",
  active: "store-item-status--active",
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
    <div className="store-page relative min-h-full overflow-hidden bg-transparent px-4 py-6 sm:p-8">
      <div className="relative z-10 mx-auto max-w-7xl">
        <header className="store-header mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="store-header-kicker mb-2 text-sm font-semibold uppercase tracking-[0.18em]">
              {t("Kişiselleştirme", "Personalization")}
            </p>
            <h1 className="text-3xl font-bold sm:text-4xl">
              🛍️ {t("Mağaza", "Store")}
            </h1>
            <p className="store-header-subtitle mt-2">
              {t("XP bakiyeniz", "Your XP balance")}
            </p>
          </div>
          <div className="store-xp-balance flex items-center gap-3 self-start rounded-2xl px-5 py-3 shadow-lg sm:self-auto">
            <span className="text-2xl" aria-hidden="true">⭐</span>
            <div>
              <p className="store-xp-label text-xs">
                {t("Kullanılabilir XP", "Available XP")}
              </p>
              <p className="store-xp-value text-xl font-bold">{availableXp} XP</p>
            </div>
          </div>
        </header>

        {feedback && (
          <div
            role={feedback.type === "error" ? "alert" : "status"}
            className={`store-feedback mb-5 rounded-xl border px-4 py-3 text-sm store-feedback--${feedback.type}`}
          >
            {feedback.message}
          </div>
        )}

        <div
          className="store-category-list mb-7 flex flex-wrap gap-2"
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
              className="store-category-button inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition"
            >
              <span aria-hidden="true">{category.icon}</span>
              {category.label}
            </button>
          ))}
        </div>

        <div className="store-item-grid grid gap-5">
          {visibleItems.map((item) => {
            const isOwned = isStoreItemOwned(item.id);
            const isActive = isStoreItemActive(item.id);
            const status = getStoreItemStatus(isOwned, isActive);

            return (
              <article
                key={item.id}
                className="store-item-card group flex min-w-0 flex-col overflow-hidden rounded-2xl border shadow-xl transition hover:-translate-y-1"
              >
                <div
                  className={`store-item-preview relative flex items-center justify-center border-b ${
                    item.category === "themes"
                      ? "store-item-preview--theme"
                      : "h-36"
                  }`}
                  style={{ background: previewBackgrounds[item.id] }}
                >
                  {item.category === "themes" ? (
                    <img
                      className="store-item-preview-image"
                      src={`/images/themes/${item.id}.webp`}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      onError={(event) => {
                        event.currentTarget.hidden = true;
                      }}
                    />
                  ) : (
                    <span
                      className="store-item-preview-icon flex h-20 w-20 items-center justify-center rounded-2xl border text-5xl shadow-lg backdrop-blur-sm"
                      aria-hidden="true"
                    >
                      {item.preview}
                    </span>
                  )}
                  <span
                    className={`store-item-status absolute right-3 top-3 rounded-full border px-3 py-1 text-xs font-semibold ${statusClasses[status]}`}
                  >
                    {getStatusLabel(status)}
                  </span>
                </div>

                <div className="store-item-content flex flex-1 flex-col p-5">
                  <h2 className="store-item-title text-lg font-bold">
                    {item.name[language]}
                  </h2>
                  <p className="store-item-description mt-1 min-h-10 text-sm leading-5">
                    {item.description[language]}
                  </p>

                  <div className="store-item-footer mt-5 flex items-center justify-between gap-3 border-t pt-4">
                    <p className="store-item-price shrink-0 text-sm font-bold">
                      ⭐ {item.price} XP
                    </p>

                    {status === "active" ? (
                      <button
                        type="button"
                        disabled
                        className="store-action-button store-action-button--active min-h-10 rounded-xl border px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-70"
                      >
                        {t("Aktif", "Active")}
                      </button>
                    ) : status === "owned" ? (
                      <button
                        type="button"
                        onClick={() => handleActivation(item)}
                        className="store-action-button store-action-button--activate min-h-10 rounded-xl px-4 py-2 text-sm font-bold transition"
                      >
                        {t("Ücretsiz Etkinleştir", "Activate for Free")}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handlePurchase(item)}
                        className="store-action-button store-action-button--purchase min-h-10 rounded-xl px-4 py-2 text-sm font-bold transition"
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
