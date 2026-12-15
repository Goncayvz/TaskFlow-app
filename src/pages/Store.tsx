import { useEffect, useMemo, useRef, useState } from "react";
import { CosmeticArtwork } from "../components/CosmeticArtwork";
import { useLanguage } from "../context/LanguageContext";
import { useProgression } from "../context/ProgressionContext";
import { STORE_COLLECTIONS, STORE_CATEGORY_LABELS } from "../data/storeCatalogExtensions";
import { STORE_ITEMS, type StoreCategory, type StoreItem, type StoreRarity } from "../data/storeItems";
import { activateFocusScope } from "../utils/focusScope";
import { getStoreItemStatus, isStoreItemAffordable, type StoreItemStatus } from "./storeHelpers";
import "../styles/store.css";

const categories = Object.keys(STORE_CATEGORY_LABELS) as StoreCategory[];
const rarities: StoreRarity[] = ["common", "rare", "epic", "legendary"];
const statusClasses: Record<StoreItemStatus, string> = {
  available: "store-item-status--available",
  owned: "store-item-status--owned",
  active: "store-item-status--active",
};

function Store() {
  const { t, language } = useLanguage();
  const {
    availableXp, completedCollectionIds, ownedStoreItemIds,
    purchaseStoreItem, activateStoreItem, deactivateStoreItem,
    isStoreItemOwned, isStoreItemActive,
  } = useProgression();
  const [activeCategory, setActiveCategory] = useState<StoreCategory>("themes");
  const [rarityFilter, setRarityFilter] = useState<StoreRarity | "all">("all");
  const [ownershipFilter, setOwnershipFilter] = useState<"all" | "owned" | "unowned">("all");
  const [collectionFilter, setCollectionFilter] = useState("all");
  const [previewItemId, setPreviewItemId] = useState<string | null>(null);
  const [activationOfferItemId, setActivationOfferItemId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const previewOpenerRef = useRef<HTMLButtonElement>(null);

  const previewItem = STORE_ITEMS.find((item) => item.id === previewItemId) ?? null;
  const visibleItems = useMemo(() => STORE_ITEMS.filter((item) => {
    const owned = ownedStoreItemIds.includes(item.id);
    return item.category === activeCategory
      && (rarityFilter === "all" || item.rarity === rarityFilter)
      && (ownershipFilter === "all" || (ownershipFilter === "owned" ? owned : !owned))
      && (collectionFilter === "all" || item.collectionId === collectionFilter);
  }), [activeCategory, collectionFilter, ownedStoreItemIds, ownershipFilter, rarityFilter]);

  useEffect(() => {
    if (!previewItem || !dialogRef.current) return;
    return activateFocusScope(dialogRef.current, () => setPreviewItemId(null), closeRef.current);
  }, [previewItem]);

  function announce(type: "success" | "error", message: string) {
    setFeedback({ type, message });
  }

  function handlePurchase(item: StoreItem) {
    setFeedback(null);
    if (!isStoreItemAffordable(availableXp, item.price)) {
      announce("error", t(`Yetersiz XP. ${item.price} XP gerekiyor.`, `Not enough XP. This item costs ${item.price} XP.`));
      return;
    }
    if (!purchaseStoreItem(item.id)) {
      setActivationOfferItemId(null);
      announce("error", t("Satın alma tamamlanamadı.", "Purchase could not be completed."));
      return;
    }
    setActivationOfferItemId(item.id);
    announce("success", t(`${item.name.tr} satın alındı. Dilersen şimdi etkinleştirebilirsin.`, `${item.name.en} purchased. You can activate it now.`));
  }

  function handleActivation(item: StoreItem) {
    if (!isStoreItemOwned(item.id)) {
      announce("error", t("Etkinleştirmek için önce ürünü satın alın.", "Purchase this item before activating it."));
      return;
    }
    if (!activateStoreItem(item.id)) {
      announce("error", t("Ürün etkinleştirilemedi.", "The item could not be activated."));
      return;
    }
    setActivationOfferItemId(null);
    announce("success", t(`${item.name.tr} etkinleştirildi.`, `${item.name.en} activated.`));
  }

  function handleDeactivate(item: StoreItem) {
    if (!deactivateStoreItem(item.id)) return;
    announce("success", t("Varsayılan görünüm geri yüklendi.", "Default appearance restored."));
  }

  const rarityLabel = (rarity: StoreRarity) => t(
    ({ common: "Yaygın", rare: "Nadir", epic: "Destansı", legendary: "Efsanevi" })[rarity],
    ({ common: "Common", rare: "Rare", epic: "Epic", legendary: "Legendary" })[rarity],
  );

  return (
    <div className="store-page relative min-h-full bg-transparent px-4 py-6 sm:p-8">
      <div className="relative z-10 mx-auto max-w-7xl">
        <header className="store-header mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="store-header-kicker mb-2 text-sm font-semibold uppercase tracking-[0.18em]">{t("Kişiselleştirme", "Personalization")}</p>
            <h1 className="text-3xl font-bold sm:text-4xl">{t("Mağaza", "Store")}</h1>
            <p className="store-header-subtitle mt-2">{t("Kozmetiklerini seç, koleksiyonlarını tamamla.", "Choose your cosmetics and complete collections.")}</p>
          </div>
          <div className="store-xp-balance flex items-center gap-3 self-start rounded-2xl px-5 py-3 shadow-lg sm:self-auto">
            <span className="text-2xl" aria-hidden="true">✦</span>
            <div><p className="store-xp-label text-xs">{t("Kullanılabilir XP", "Available XP")}</p><p className="store-xp-value text-xl font-bold">{availableXp.toLocaleString()} XP</p></div>
          </div>
        </header>

        <section className="store-collections mb-7" aria-labelledby="store-collections-title">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
            <div><h2 id="store-collections-title" className="text-lg font-bold">{t("Tematik koleksiyonlar", "Themed collections")}</h2><p className="store-item-description text-sm">{t("Her koleksiyondan tüm ürünleri edinerek özel rozet kazan.", "Own every item in a collection to earn its badge.")}</p></div>
            <label className="store-filter-control">{t("Koleksiyon", "Collection")}
              <select aria-label={t("Koleksiyona göre filtrele", "Filter by collection")} value={collectionFilter} onChange={(event) => setCollectionFilter(event.target.value)}>
                <option value="all">{t("Tüm koleksiyonlar", "All collections")}</option>
                {STORE_COLLECTIONS.map((collection) => <option key={collection.id} value={collection.id}>{collection.name[language]}</option>)}
              </select>
            </label>
          </div>
          <div className="store-collection-grid">
            {STORE_COLLECTIONS.map((collection) => {
              const ownedCount = collection.itemIds.filter((id) => ownedStoreItemIds.includes(id)).length;
              const complete = completedCollectionIds.includes(collection.id);
              return <button key={collection.id} type="button" aria-pressed={collectionFilter === collection.id} onClick={() => setCollectionFilter(collectionFilter === collection.id ? "all" : collection.id)} className={`store-collection-card${complete ? " is-complete" : ""}`}>
                <span className="store-collection-card__mark" aria-hidden="true">{collection.badgeIcon}</span>
                <span className="store-collection-card__name">{collection.name[language]}</span>
                <span className="store-collection-card__count">{ownedCount}/{collection.itemIds.length} · {complete ? t("Tamamlandı", "Complete") : t("ürün", "items")}</span>
                <span className="store-collection-card__track" aria-hidden="true"><span style={{ width: `${ownedCount / collection.itemIds.length * 100}%` }} /></span>
              </button>;
            })}
          </div>
        </section>

        {feedback && <div role={feedback.type === "error" ? "alert" : "status"} className={`store-feedback mb-5 rounded-xl border px-4 py-3 text-sm store-feedback--${feedback.type}`}>{feedback.message}</div>}
        {activationOfferItemId && (() => { const item = STORE_ITEMS.find((candidate) => candidate.id === activationOfferItemId); return item ? <div className="mb-5 flex flex-wrap items-center gap-3"><span className="text-sm text-[var(--theme-text-secondary)]">{t("Satın alma tamamlandı.", "Purchase complete.")}</span><button type="button" className="store-action-button store-action-button--activate min-h-10 rounded-xl px-4 py-2 text-sm font-bold" onClick={() => handleActivation(item)}>{t("Şimdi etkinleştir", "Activate now")}</button></div> : null; })()}

        <nav className="store-category-list mb-5 flex flex-wrap gap-2" aria-label={t("Mağaza kategorileri", "Store categories")}>
          {categories.map((category) => <button key={category} type="button" aria-pressed={activeCategory === category} onClick={() => { setActiveCategory(category); setFeedback(null); }} className="store-category-button min-h-11 rounded-xl px-3 py-2 text-sm font-semibold transition sm:px-4">{STORE_CATEGORY_LABELS[category][language]}</button>)}
        </nav>

        <div className="store-filters mb-6">
          <label className="store-filter-control">{t("Nadirlik", "Rarity")}
            <select value={rarityFilter} onChange={(event) => setRarityFilter(event.target.value as StoreRarity | "all")} aria-label={t("Nadirliğe göre filtrele", "Filter by rarity")}>
              <option value="all">{t("Tüm seviyeler", "All rarities")}</option>{rarities.map((rarity) => <option key={rarity} value={rarity}>{rarityLabel(rarity)}</option>)}
            </select>
          </label>
          <label className="store-filter-control">{t("Sahiplik", "Ownership")}
            <select value={ownershipFilter} onChange={(event) => setOwnershipFilter(event.target.value as typeof ownershipFilter)} aria-label={t("Sahiplik durumuna göre filtrele", "Filter by ownership")}>
              <option value="all">{t("Tümü", "All items")}</option><option value="owned">{t("Sahip olduklarım", "Owned")}</option><option value="unowned">{t("Satın alınmamış", "Not owned")}</option>
            </select>
          </label>
          <p className="store-results-count" aria-live="polite">{t(`${visibleItems.length} ürün`, `${visibleItems.length} items`)}</p>
        </div>

        {visibleItems.length ? <div className="store-item-grid grid gap-5">
          {visibleItems.map((item) => {
            const owned = isStoreItemOwned(item.id);
            const active = isStoreItemActive(item.id);
            const status = getStoreItemStatus(owned, active);
            return <article key={item.id} className={`store-item-card store-rarity--${item.rarity ?? "common"} group flex min-w-0 flex-col overflow-hidden rounded-2xl border shadow-xl transition`}>
              <div className="store-item-preview relative h-36 border-b"><CosmeticArtwork item={item} />
                <span className={`store-item-status store-item-status--${item.rarity ?? "common"} absolute left-3 top-3 rounded-full border px-3 py-1 text-xs font-bold`}>{rarityLabel(item.rarity ?? "common")}</span>
                <span className={`store-item-status absolute right-3 top-3 rounded-full border px-3 py-1 text-xs font-semibold ${statusClasses[status]}`}>{status === "active" ? t("Aktif", "Active") : status === "owned" ? t("Sahip Olundu", "Owned") : t("Mağazada", "Available")}</span>
              </div>
              <div className="store-item-content flex flex-1 flex-col p-5">
                <h2 className="store-item-title text-lg font-bold">{item.name[language]}</h2>
                <p className="store-item-description mt-1 min-h-10 text-sm leading-5">{item.description[language]}</p>
                <p className="store-item-collection mt-2 text-xs">{item.collectionId ? STORE_COLLECTIONS.find((collection) => collection.id === item.collectionId)?.name[language] : t("Koleksiyonsuz", "Uncatalogued")}</p>
                <div className="store-item-footer mt-auto flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                  <p className="store-item-price shrink-0 text-sm font-bold">✦ {item.price} XP</p>
                  <div className="flex flex-wrap justify-end gap-2">
                    <button type="button" className="store-action-button store-action-button--preview min-h-10 rounded-xl border px-3 py-2 text-xs font-semibold" onClick={(event) => { previewOpenerRef.current = event.currentTarget; setPreviewItemId(item.id); }}>{t("Önizle", "Try preview")}</button>
                    {status === "active" ? <button type="button" onClick={() => handleDeactivate(item)} className="store-action-button store-action-button--reset min-h-10 rounded-xl border px-3 py-2 text-xs font-semibold">{t("Devre dışı", "Disable")}</button>
                      : status === "owned" ? <button type="button" onClick={() => handleActivation(item)} className="store-action-button store-action-button--activate min-h-10 rounded-xl px-3 py-2 text-xs font-bold">{t("Etkinleştir", "Activate")}</button>
                        : <button type="button" onClick={() => handlePurchase(item)} className="store-action-button store-action-button--purchase min-h-10 rounded-xl px-3 py-2 text-xs font-bold">{t("Satın al", "Buy")}</button>}
                  </div>
                </div>
              </div>
            </article>;
          })}
        </div> : <p className="store-empty-state">{t("Bu filtrelerde ürün bulunamadı.", "No items match these filters.")}</p>}
      </div>

      {previewItem && <div className="store-preview-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setPreviewItemId(null); }}>
        <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="store-preview-title" className="store-preview-dialog">
          <div className="flex items-start justify-between gap-4"><div><p className={`store-rarity-label store-rarity-label--${previewItem.rarity ?? "common"}`}>{rarityLabel(previewItem.rarity ?? "common")} · {previewItem.collectionId ? STORE_COLLECTIONS.find((collection) => collection.id === previewItem.collectionId)?.name[language] : t("Mağaza ürünü", "Store item")}</p><h2 id="store-preview-title" className="mt-1 text-xl font-bold">{previewItem.name[language]}</h2></div><button ref={closeRef} type="button" className="store-preview-close" aria-label={t("Önizlemeyi kapat", "Close preview")} onClick={() => setPreviewItemId(null)}>×</button></div>
          <div className="store-preview-stage"><CosmeticArtwork item={previewItem} /></div>
          <p className="store-item-description">{previewItem.description[language]}</p>
          <p className="store-preview-hint">{t("Bu deneme görünümü mevcut aktif kozmetiklerini değiştirmez.", "This try-on preview does not change your active cosmetics.")}</p>
          <div className="mt-5 flex justify-end gap-2"><button type="button" className="store-action-button store-action-button--preview min-h-10 rounded-xl border px-4 py-2" onClick={() => setPreviewItemId(null)}>{t("Kapat", "Close")}</button>{isStoreItemOwned(previewItem.id) ? <button type="button" className="store-action-button store-action-button--activate min-h-10 rounded-xl px-4 py-2" onClick={() => { handleActivation(previewItem); setPreviewItemId(null); }}>{t("Etkinleştir", "Activate")}</button> : <button type="button" className="store-action-button store-action-button--purchase min-h-10 rounded-xl px-4 py-2" onClick={() => handlePurchase(previewItem)}>{t(`Satın al · ${previewItem.price} XP`, `Buy · ${previewItem.price} XP`)}</button>}</div>
          <span className="sr-only">{t("Önizlemeyi açan kontrol", "Preview opened by the store item")}</span>
        </section>
      </div>}
    </div>
  );
}

export default Store;
