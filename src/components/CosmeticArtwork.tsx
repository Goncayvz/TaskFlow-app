import type { CSSProperties } from "react";
import type { StoreItem } from "../data/storeItems";
import { CosmeticIconArtwork } from "./CosmeticIconArtwork";
import "../styles/cosmetic-art.css";

const rarityColors = {
  common: ["#94a3b8", "#475569"],
  rare: ["#60a5fa", "#1d4ed8"],
  epic: ["#c084fc", "#6d28d9"],
  legendary: ["#fbbf24", "#c2410c"],
} as const;

export function CosmeticArtwork({ item }: { item: StoreItem }) {
  const rarity = item.rarity ?? "common";
  const [light, deep] = rarityColors[rarity];
  const style = { "--art-light": light, "--art-deep": deep } as CSSProperties;
  const key = item.visualKey ?? item.id;
  const isFrame = item.category === "profile-decorations";

  return (
    <div className={`cosmetic-art cosmetic-art--${item.category}`} data-artwork-key={key} style={style} aria-hidden="true">
      <svg viewBox="0 0 320 160" preserveAspectRatio="xMidYMid slice" focusable="false">
        <defs>
          <linearGradient id={`art-${item.id}`} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor={light} stopOpacity=".72" />
            <stop offset="1" stopColor={deep} stopOpacity=".88" />
          </linearGradient>
          <filter id={`glow-${item.id}`} x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <rect width="320" height="160" fill={`url(#art-${item.id})`} />
        <circle cx="260" cy="28" r="70" fill="white" opacity=".09" />
        <path d="M0 132 Q76 78 148 131 T320 112 V160 H0Z" fill="white" opacity=".1" />
        {isFrame ? (
          <g transform="translate(160 80)" fill="none" stroke="white" strokeWidth="2" filter={`url(#glow-${item.id})`}>
            <circle r="48" strokeOpacity=".35" strokeDasharray="4 5" />
            <circle r="37" strokeOpacity=".8" />
            {key.includes("crystal") && <g fill="#dbeafe"><path d="M0-57 9-42 0-31-9-42Z"/><path d="M57 0 42 9 31 0 42-9Z"/><path d="M0 57-9 42 0 31 9 42Z"/><path d="M-57 0-42-9-31 0-42 9Z"/></g>}
            {key.includes("forest") && <g fill="#bbf7d0" stroke="#166534"><path d="M-50-22q-22-14-11-28 20 8 11 28Z"/><path d="M48 20q22 14 11 28-20-8-11-28Z"/><path d="M-49 24q-22 12-25-5 18-11 25 5Z"/><path d="M48-24q22-12 25 5-18 11-25-5Z"/></g>}
            {key.includes("celestial") && <g fill="#fff7c2" stroke="#fef3c7"><path d="M0-61l3 9 9 3-9 3-3 9-3-9-9-3 9-3z"/><path d="M60 0l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/><path d="M-58 0l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/></g>}
            {key.includes("dragon") && <g stroke="#fed7aa" strokeWidth="3"><path d="M-32-37q19 4 25 24M32 37q-19-4-25-24M32-37Q13-33 7-13M-32 37q19-4 25-24"/><path d="M-4-47l6 10 9 2-8 5 1 10-8-6-8 6 1-10-8-5 9-2z" fill="#fb923c"/></g>}
            {!key.includes("crystal") && !key.includes("forest") && !key.includes("celestial") && !key.includes("dragon") && <path d="M-34-34Q-58 0-34 34M34-34Q58 0 34 34" stroke="#fff" strokeOpacity=".8" strokeDasharray="3 5" />}
          </g>
        ) : item.category === "profile-backgrounds" ? (
          <g fill="none" stroke="white" strokeWidth="2" opacity=".76">
            {key.includes("galaxy") || key.includes("moon") ? <><circle cx="230" cy="55" r="28"/><path d="M213 43q22 4 30 26"/><path d="M32 27h40M52 7v40M92 96h42M113 75v42"/></> : null}
            {key.includes("cavern") ? <><path d="m40 160 34-106 24 106m102 0 34-106 24 106M72 67l24 31m125-31-22 32"/><path d="M78 56 73 42l9 7 7-10 2 16"/></> : null}
            {key.includes("grove") ? <><path d="M57 160q-5-62 38-102m-8 26Q48 69 51 44q30 0 36 40Zm21-22q30-23 52-6-10 27-43 28Zm76 76q3-62-38-100m7 25q39-15 37-40-28-1-36 39Z"/></> : null}
            {key.includes("dragon") ? <><path d="M62 132q-2-76 55-95 8 29-10 49 35-22 71-5-20 56-78 61"/><path d="m115 53 10 17 19 1-15 11 5 18-16-11-16 11 5-18-15-11 19-1z"/></> : null}
          </g>
        ) : item.category === "icons" && key.startsWith("icon-") ? (
          <g>
            <circle cx="160" cy="80" r="72" fill="white" opacity=".07" />
            <CosmeticIconArtwork visualKey={key} className="cosmetic-art__icon-glyph" x={96} y={16} width={128} height={128} />
          </g>
        ) : (
          <g fill="none" stroke="white" strokeWidth="2" opacity=".8">
            <path d="M30 111Q87 26 151 89t137-30" />
            <path d="M45 131Q99 62 153 111t114-31" strokeOpacity=".45" />
            <circle cx="88" cy="57" r="17" />
            <path d="M213 43l7 15 16 2-12 10 4 15-15-8-14 8 4-15-12-10 16-2z" fill="white" fillOpacity=".35" />
            {item.category === "cursor-effects" && <path d="M32 142q32-54 68-17t75-37" strokeDasharray="3 7" />}
            {item.category === "task-labels" && <><rect x="45" y="47" width="72" height="24" rx="12"/><rect x="127" y="47" width="92" height="24" rx="12" opacity=".55"/></>}
            {item.category === "card-styles" && <><rect x="55" y="30" width="76" height="100" rx="12"/><rect x="145" y="47" width="111" height="68" rx="9" opacity=".55"/></>}
            {item.category === "xp-effects" && <><circle cx="160" cy="80" r="28"/><circle cx="160" cy="80" r="47" strokeDasharray="2 7"/><path d="m160 51 6 20 20 9-20 8-6 20-8-20-20-8 20-9z" fill="white" fillOpacity=".35"/></>}
            {item.category === "special-badges" && <><path d="m160 34 13 27 30 4-22 21 6 30-27-15-27 15 6-30-22-21 30-4z"/><circle cx="160" cy="80" r="55" strokeDasharray="3 5"/></>}
          </g>
        )}
        <g className="cosmetic-art__motif" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" opacity=".9">
          {key === "dust" && <g fill="white" stroke="none"><circle cx="66" cy="42" r="2"/><circle cx="82" cy="55" r="1.5"/><circle cx="104" cy="35" r="1.2"/><circle cx="119" cy="69" r="2.2"/><circle cx="140" cy="51" r="1.4"/><circle cx="163" cy="78" r="1.8"/><circle cx="185" cy="54" r="1.2"/><circle cx="205" cy="91" r="1.8"/><circle cx="227" cy="70" r="1.3"/></g>}
          {key === "stars" && <g><path d="M48 122Q108 38 166 103t111-41" strokeDasharray="3 7"/><path d="m89 49 3 8 8 3-8 3-3 8-3-8-8-3 8-3zm94 44 2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="white"/></g>}
          {key === "sparkle" && <g><path d="M54 114Q106 70 158 104t106-27" strokeDasharray="1 8"/><path d="m94 47 4 10 10 4-10 4-4 10-4-10-10-4 10-4zm91 47 3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/></g>}
          {item.category === "cursor-effects" && key === "arcane" && <g><path d="M46 111Q68 45 126 72t77 34q39 10 65-49"/><circle cx="72" cy="67" r="3"/><circle cx="121" cy="75" r="2"/><circle cx="171" cy="102" r="3"/><circle cx="225" cy="84" r="2"/></g>}
          {key === "prism" && <g><path d="M36 125Q100 111 146 84T260 35" strokeWidth="5" strokeOpacity=".25"/><path d="M44 132Q107 111 150 82T255 34"/><circle cx="255" cy="34" r="7" fill="white"/><path d="m224 43 18-13m-27 5 16-12m-19 25 12-8"/></g>}
          {key === "galaxy" && <g><circle cx="227" cy="48" r="2" fill="white"/><circle cx="250" cy="84" r="3" fill="white"/><circle cx="205" cy="102" r="1.5" fill="white"/><circle cx="278" cy="55" r="1.5" fill="white"/><path d="M202 102 227 48l23 36 28-29" strokeOpacity=".45"/></g>}
          {key === "cavern" && <g><path d="m46 150 29-80 19 80m147 0-24-84-27 84M84 91l17 18m110-21-18 22"/><path d="m74 72 8-15 8 15m109 7 9-16 8 16" fill="white" fillOpacity=".2"/></g>}
          {key === "grove" && <g><path d="M69 141q-4-62 39-99m-9 22q-32-12-37-38 31-3 43 33Zm17 4q31-25 54-8-11 29-47 31Zm62 57q2-54-34-91m10 25q33-14 35-38-31 0-39 38Z"/></g>}
          {item.category === "profile-backgrounds" && key === "dragon" && <g><path d="M56 129q1-73 59-94 10 29-8 50 35-22 74-3-21 58-82 63"/><path d="m114 51 10 16 18 2-14 11 4 18-18-10-17 10 4-18-15-11 19-2z"/></g>}
          {key === "moon" && <g><path d="M240 22a30 30 0 1 0 25 49 26 26 0 1 1-25-49Z" fill="white" fillOpacity=".25"/><path d="M28 116Q105 92 162 117t130-5" strokeOpacity=".45"/></g>}
          {key === "glass" && <g><rect x="45" y="24" width="230" height="112" rx="22" strokeOpacity=".85"/><path d="M63 116 119 42m-35 76 70-74" strokeOpacity=".4"/></g>}
          {key === "paper" && <g><path d="M50 38h216M50 49h180M50 120h220M50 129h155" strokeDasharray="1 5"/><path d="M72 82q35-36 70 0t68 0" strokeOpacity=".55"/></g>}
          {key === "neon" && <g filter={`url(#glow-${item.id})`}><rect x="43" y="25" width="234" height="110" rx="18"/><path d="M63 108h78m18 0h28m18 0h45"/></g>}
          {key === "parchment" && <g><path d="M61 28q-12 5-7 18v68q7 18 20 11 76-14 168 0 15 1 18-13V46q-4-18-19-12-80 12-160-6Z"/><path d="M85 61h150M85 76h123M85 91h137" strokeOpacity=".55"/></g>}
          {key === "facets" && <g><path d="m160 24 67 37-16 66-51 19-53-27-10-61Z"/><path d="m160 24 0 122m-63-88 130 69m0-66L97 118m130-57-67 63-53-27 46-73" strokeOpacity=".6"/></g>}
          {key === "linen" && <g><rect x="42" y="46" width="94" height="26" rx="13"/><rect x="148" y="46" width="126" height="26" rx="13"/><rect x="79" y="87" width="166" height="26" rx="13"/><path d="M55 59h48m60 0h75m-145 41h100" strokeOpacity=".55"/></g>}
          {key === "botanical" && <g><rect x="42" y="53" width="108" height="29" rx="14"/><path d="M64 68q-10-15 4-19 8 10-4 19Zm0 0q11 2 12 13-12 2-12-13Zm94-4q22-30 43-4-12 20-43 4Zm40 10q18-14 32 4-15 13-32-4Z"/></g>}
          {key === "celestial" && <g><rect x="54" y="52" width="212" height="54" rx="27"/><path d="m84 65 3 7 7 3-7 3-3 7-3-7-7-3 7-3zm155 0 3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="white"/><path d="M106 79h109" strokeOpacity=".45"/></g>}
          {item.category === "task-labels" && key === "arcane" && <g><path d="M51 47h218v66H51z"/><path d="m65 80 12-20 12 20-12 20zm160 0 12-20 12 20-12 20z"/><path d="M110 65v30m12-36v42m75-36v30m-12-36v42" strokeOpacity=".5"/></g>}
          {key === "seals" && <g><circle cx="160" cy="80" r="43"/><circle cx="160" cy="80" r="34" strokeDasharray="2 4"/><path d="M135 78q25-26 50 0-25 28-50 0Zm25-17v37m-17-19h34"/><path d="m130 117-7 25 37-17 37 17-7-25" fill="white" fillOpacity=".15"/></g>}
          {key === "starfall" && <g><path d="M54 120 111 48m16 77 54-71m16 68 53-74"/><path d="m111 37 3 9 9 3-9 3-3 9-3-9-9-3 9-3zm70 23 2 7 7 2-7 2-2 7-2-7-7-2 7-2z" fill="white"/></g>}
          {key === "shards" && <g><path d="m90 44 12 20-12 21-12-21Zm66 39 15 25-15 24-15-24Zm69-54 11 20-11 20-11-20Z" fill="white" fillOpacity=".16"/></g>}
          {key === "burst" && <g><circle cx="160" cy="80" r="22"/><circle cx="160" cy="80" r="39" strokeDasharray="1 5"/><path d="M160 24v21m0 70v21M104 80h22m68 0h22m-96-40 15 15m42 50 15 15m0-80-15 15m-42 50-15 15"/></g>}
          {key === "ascension" && <g><path d="M160 130V42m-28 29 28-30 28 30M112 130h96"/><path d="m160 23 3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="white"/></g>}
          {key === "resonance" && <g><ellipse cx="160" cy="80" rx="96" ry="33" transform="rotate(-18 160 80)"/><ellipse cx="160" cy="80" rx="96" ry="33" transform="rotate(18 160 80)"/><circle cx="160" cy="80" r="9" fill="white"/><circle cx="252" cy="50" r="3" fill="white"/></g>}
          {key === "collector" && <g><circle cx="160" cy="80" r="48"/><circle cx="160" cy="80" r="38" strokeDasharray="2 5"/><path d="M135 80h50m-25-25v50m-18-43 36 36m0-36-36 36"/></g>}
          {key === "focus" && <g><path d="M160 25q32 22 68 19v36q-5 45-68 61-63-16-68-61V44q36 3 68-19Z"/><path d="M160 48v63m-22-42 22-22 22 22"/><circle cx="160" cy="85" r="12"/></g>}
          {key === "sigil" && <g><path d="m160 25 48 28v54l-48 28-48-28V53Z"/><path d="m160 45 10 25 27 2-21 16 7 26-23-14-23 14 7-26-21-16 27-2z"/></g>}
          {key === "medallion" && <g><circle cx="160" cy="80" r="53"/><circle cx="160" cy="80" r="42"/><path d="M160 38q30 42 0 84-30-42 0-84Zm-42 42q42-30 84 0-42 30-84 0Z"/><circle cx="160" cy="80" r="8" fill="white"/></g>}
          {key === "laureate" && <g><path d="M129 122q-47-35-28-75 27 17 36 50-15-50 5-67 19 35 12 65m37 27q47-35 28-75-27 17-36 50 15-50-5-67-19 35-12 65M130 124q30 12 60 0"/><path d="m160 43 4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="white"/></g>}
        </g>
      </svg>
      {item.category === "themes" && <img className="cosmetic-art__source" src={`/images/themes/${item.id}.webp`} alt="" loading="lazy" onError={(event) => { event.currentTarget.hidden = true; }} />}
      {item.category === "backgrounds" && !["background-aurora", "background-forest"].includes(item.id) && <img className="cosmetic-art__source" src={`/images/backgrounds/${item.id}.svg`} alt="" loading="lazy" />}
    </div>
  );
}

export function ProfileFrameArtwork({ visualKey }: { visualKey: string }) {
  return <svg className="profile-frame-artwork" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
    <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="1.3" strokeDasharray={visualKey.includes("crystal") ? "2 2" : "1 4"} />
    {visualKey.includes("crystal") && <g fill="#bfdbfe" stroke="#dbeafe" strokeWidth=".7"><path d="M50 1 56 12 50 20 44 12Z"/><path d="M99 50 88 56 80 50 88 44Z"/><path d="M50 99 44 88 50 80 56 88Z"/><path d="M1 50 12 44 20 50 12 56Z"/><path d="m80 15 4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z"/></g>}
    {visualKey.includes("forest") && <g fill="#86efac" stroke="#166534" strokeWidth=".8"><path d="M17 25Q2 7 23 5q8 15-6 20Zm64 50q15 18-6 20-8-15 6-20ZM25 82Q5 96 6 75q15-8 19 7Zm50-64Q95 3 94 24q-15 8-19-6Z"/><path d="M10 30Q2 50 12 68m76-38q10 20 0 38" fill="none"/></g>}
    {visualKey.includes("celestial") && <g fill="#fef3c7" stroke="#fde68a" strokeWidth=".6"><path d="M50 2l3 9 9 3-9 3-3 9-3-9-9-3 9-3z"/><path d="M94 48l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/><path d="M7 48l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/><path d="M75 78a12 12 0 1 1-15-16 10 10 0 1 0 15 16Z"/></g>}
    {visualKey.includes("dragon") && <g fill="none" stroke="#fb923c" strokeWidth="2"><path d="M13 31Q4 17 20 11q2 17 14 18m53 40q9 14-7 20-2-17-14-18M28 12q12 5 17 17m27 42q-12-5-17-17"/><path d="m50 25 6 13 14 2-11 9 3 14-12-7-12 7 3-14-11-9 14-2z" fill="#9a3412"/></g>}
  </svg>;
}
