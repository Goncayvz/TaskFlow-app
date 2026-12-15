import { useId } from "react";

const palettes: Record<string, { light: string; mid: string; deep: string }> = {
  "icon-moon": { light: "#e9e7ff", mid: "#a5a4df", deep: "#4b4b86" },
  "icon-star": { light: "#fff1bd", mid: "#f5be61", deep: "#9b6127" },
  "icon-sun": { light: "#fff0b1", mid: "#f7a94f", deep: "#b65342" },
  "icon-constellation": { light: "#d8ecff", mid: "#8bbce7", deep: "#4c5ca1" },
  "icon-amethyst": { light: "#f0d9ff", mid: "#ba83ed", deep: "#6544b5" },
  "icon-geode": { light: "#e6d6ff", mid: "#9b79d7", deep: "#473d79" },
  "icon-leaf": { light: "#d6efbb", mid: "#79b982", deep: "#326553" },
  "icon-mushroom": { light: "#ffe2bd", mid: "#dc9276", deep: "#87536b" },
  "icon-dragon-head": { light: "#ffd4a1", mid: "#dc744e", deep: "#76374b" },
  "icon-dragon-wing": { light: "#f8c69d", mid: "#bd6c5a", deep: "#583c62" },
  "icon-dragon-claw": { light: "#ffe1ba", mid: "#d9845e", deep: "#733d4e" },
  "icon-potion": { light: "#c6f3e7", mid: "#5fbda9", deep: "#3e6784" },
  "icon-wand": { light: "#ffe9a5", mid: "#d49aed", deep: "#6555a2" },
  "icon-spellbook": { light: "#ffdba4", mid: "#bc7658", deep: "#633c56" },
  "icon-clockwork": { light: "#ffe3a0", mid: "#c79150", deep: "#64506d" },
};

function IconMotif({ visualKey, light, mid, deep }: { visualKey: string; light: string; mid: string; deep: string }) {
  const outline = { fill: "none", stroke: light, strokeWidth: 2.4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

  switch (visualKey) {
    case "icon-moon":
      return <g {...outline}><path d="M79 17c-4 25 8 42 29 45-12 25-42 34-63 18C21 61 37 24 67 17c4-1 8-1 12 0Z" fill={mid} stroke={light} /><path d="m87 69 3 7 7 3-7 3-3 7-3-7-7-3 7-3Zm-42-9 2 4 4 2-4 2-2 4-2-4-4-2 4-2Z" fill={light} stroke="none"/><circle cx="68" cy="88" r="2" fill={light} stroke="none"/></g>;
    case "icon-star":
      return <g {...outline}><path d="m64 12 13 34 36 2-28 23 10 35-31-20-31 20 10-35-28-23 36-2Z" fill={mid} /><path d="m64 29 8 24 25 2-19 15 7 24-21-14-21 14 7-24-19-15 25-2Z" fill={light} opacity=".48"/><path d="m103 24 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" fill={light}/></g>;
    case "icon-sun":
      return <g {...outline}><circle cx="64" cy="64" r="25" fill={mid}/><circle cx="64" cy="64" r="16" fill={light} opacity=".68" stroke="none"/><path d="M64 10v18m0 72v18M10 64h18m72 0h18M26 26l13 13m50 50 13 13m0-76L89 39m-50 50L26 102" strokeWidth="4"/><path d="M64 45v38M45 64h38" opacity=".55"/></g>;
    case "icon-constellation":
      return <g {...outline}><path d="m23 86 23-38 21 15 18-32 21 40-30 26-26-11-27 0Z" stroke={mid} strokeWidth="2"/><g fill={light} stroke={deep} strokeWidth="2"><circle cx="23" cy="86" r="6"/><circle cx="46" cy="48" r="7"/><circle cx="67" cy="63" r="5"/><circle cx="85" cy="31" r="8"/><circle cx="106" cy="71" r="6"/><circle cx="76" cy="97" r="5"/></g><path d="m46 37 3 7 7 3-7 3-3 7-3-7-7-3 7-3Zm39-19 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill={light}/></g>;
    case "icon-amethyst":
      return <g {...outline}><path d="m64 13 32 24-8 58-24 20-24-20-8-58Z" fill={mid}/><path d="m64 13 0 102-24-20-8-58Zm0 0 32 24-32 11-32-11Zm0 35 24-11-8 58-16 20Z" fill={light} opacity=".38"/><path d="m48 40 16-15 16 15M47 91l17 14 17-14" opacity=".7"/></g>;
    case "icon-geode":
      return <g {...outline}><path d="M24 44 45 20h38l21 24-9 52-31 17-31-17Z" fill={deep}/><path d="m34 48 15-20 13 20-4 42-17-7Zm29-1 14-25 15 25-8 47-19-5Zm-8 5 11-18 11 18-5 48-12 0Z" fill={mid}/><path d="m34 48 14 8 14-8m1-1 14 8 15-8m-38 5 12 9 11-9" fill="none" stroke={light}/><path d="m49 28 8 15-8 13-8-13Zm28-5 9 17-9 15-9-15Z" fill="#69c7cc" stroke={light}/><path d="m64 43 10 19-9 18-10-18Z" fill="#d49be8" stroke={light}/><circle cx="91" cy="82" r="3" fill="#f2d68a" stroke="none"/></g>;
    case "icon-leaf":
      return <g {...outline}><path d="M28 99C27 45 57 17 108 19c3 48-22 79-68 83" fill={mid}/><path d="M25 111c20-34 42-55 74-76M51 86 48 56l25 12m-4 1 29-1-12 24" stroke={light}/><path d="M47 58q-11-16 4-25 11 14-4 25Zm25 10q4-21 23-20 1 18-23 20Zm-20 18q-17-10-11-25 17 5 11 25Z" fill={light} opacity=".68"/></g>;
    case "icon-mushroom":
      return <g {...outline}><path d="M17 60c0-25 21-43 47-43s47 18 47 43H17Z" fill={mid}/><path d="M46 60h36l8 45H38Z" fill={light} opacity=".7"/><path d="M17 60c0-25 21-43 47-43s47 18 47 43H17Z"/><path d="M46 60h36l8 45H38Z"/><path d="M32 44q7-14 19-14m43 6 7 10M54 73v8m18-8v8M63 19v10" stroke={deep}/><circle cx="63" cy="41" r="5" fill={light}/><circle cx="89" cy="51" r="3" fill={light}/></g>;
    case "icon-tree":
      return <g {...outline}><path d="M59 107V67m10 40V61M47 106l12 8 11-8 12 8 11-8" strokeWidth="5"/><path d="M63 17 40 48h14L32 70h24L39 91h50L74 70h22L75 48h14Z" fill={mid}/><path d="m63 17-9 31h14l-12 22h10L52 91h37L74 70h22L75 48h14Z" fill={light} opacity=".45"/><path d="M64 34v48m-14-8 14-13 16 13"/><circle cx="45" cy="55" r="3" fill={light}/><circle cx="82" cy="62" r="3" fill={light}/><circle cx="65" cy="89" r="3" fill={light}/></g>;
    case "icon-dragon-head":
      return <g {...outline}><path d="m30 34-11-18 27 13q18-9 38 0l26-13-8 25 9 24-18 30-29 17-28-18-15-30Z" fill={mid}/><path d="m30 34 17 10 17-4 20 6 18-5-9 24-17 10-29-2-20-13Z" fill={deep}/><path d="m46 29-5-14 19 14m25 1 17-15-5 20"/><path d="m45 53 15 5m22 0 12-6" stroke={light} strokeWidth="4"/><circle cx="52" cy="53" r="3" fill={light}/><circle cx="84" cy="53" r="3" fill={light}/><path d="m64 63 6 5-6 5-6-5Zm-17 23 17-4 18 5-18 13Z" fill={light} opacity=".75"/></g>;
    case "icon-dragon-wing":
      return <g {...outline}><path d="M64 105 25 94l9-21-17-7 20-12-13-20 29 11 11-27 10 29 29-13-12 24 20 12-19 8 10 20Z" fill={mid}/><path d="M64 105V45M64 74 35 51m29 39L27 73m37 5 38-27M64 98l40-25" stroke={light}/><path d="M64 45 53 18l11 8 11-8Zm-29 6-27-16 29 8m61 8 22-16-25 8" fill={light} opacity=".58"/></g>;
    case "icon-dragon-claw":
      return <g {...outline}><path d="M29 108c5-18 14-30 26-39l-5-35c-1-10 12-14 17-5l8 20 7-29c3-10 17-8 17 3l-1 30 10-20c5-9 17-3 13 7l-14 42c-5 15-16 24-31 26Z" fill={mid}/><path d="m50 37 7 30m25-42-1 38m23-7-14 27m-44 3 21-7 26 5" stroke={light}/><path d="m35 107 11-19 7 25m4-43 14 15m13-18 11 17" stroke={deep}/></g>;
    case "icon-potion":
      return <g {...outline}><path d="M49 16h30v13l-6 8v10c23 11 34 29 31 48-2 17-18 23-40 23s-38-6-40-23c-3-19 8-37 31-48V37l-6-8Z" fill={mid}/><path d="M40 72q24-12 48 0 10 12 8 28-2 10-32 10t-32-10q-2-16 8-28Z" fill={light} opacity=".55"/><path d="M49 24h30M48 62q16-11 32-3M52 16v-5h24v5"/><circle cx="54" cy="83" r="4" fill={light} stroke="none"/><circle cx="76" cy="92" r="3" fill={light} stroke="none"/><path d="m94 51 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" fill={light}/></g>;
    case "icon-wand":
      return <g {...outline}><path d="m31 98 55-57 12 12-55 57Z" fill={mid}/><path d="m42 102 51-52m-62 48 12 12M93 41l7-11m-7 11 12-7m-12 7 1-13m-8 20 12 11" stroke={light}/><path d="m91 17 5 12 12 5-12 5-5 12-5-12-12-5 12-5Z" fill={light}/><path d="m32 25 2 5 5 2-5 2-2 5-2-5-5-2 5-2Zm75 58 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill={light}/></g>;
    case "icon-spellbook":
      return <g {...outline}><path d="M19 28q24-8 45 8 21-16 45-8v70q-25-8-45 9-20-17-45-9Z" fill={mid}/><path d="M64 36v71M29 43q17-4 27 5m-27 9q17-4 27 5m-27 9q17-4 27 5m43-33q-17-4-27 5m27 9q-17-4-27 5m27 9q-17-4-27 5" stroke={light}/><path d="m64 50 5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2Z" fill={light}/><path d="M19 28v70m90-70v70" stroke={deep} strokeWidth="4"/></g>;
    case "icon-clockwork":
      return <g {...outline}><path d="m64 13 10 8 13-3 5 12 13 4-1 14 9 10-8 11 2 14-13 6-5 13-14-2-11 9-10-9-14 2-5-13-13-6 2-14-8-11 9-10-1-14 13-4 5-12 13 3Z" fill={mid}/><circle cx="64" cy="61" r="28" fill={deep}/><circle cx="64" cy="61" r="20" fill={mid}/><path d="M64 46v16l12 8" stroke={light} strokeWidth="4"/><circle cx="64" cy="61" r="3" fill={light}/><path d="M35 92 22 105m71-13 13 13M64 18V8" stroke={light}/></g>;
    default:
      return null;
  }
}

export function CosmeticIconArtwork({ visualKey, className, label, x, y, width, height }: { visualKey: string; className?: string; label?: string; x?: number; y?: number; width?: number; height?: number }) {
  const reactId = useId();
  const id = reactId.replace(/:/g, "");
  const colors = palettes[visualKey] ?? palettes["icon-star"];

  return (
    <svg className={className} data-icon-key={visualKey} x={x} y={y} width={width} height={height} viewBox="0 0 128 128" role="img" aria-label={label ?? visualKey.replace("icon-", "").replace(/-/g, " ")} focusable="false">
      <defs>
        <radialGradient id={`icon-halo-${id}`} cx="38%" cy="28%" r="80%">
          <stop stopColor={colors.deep} />
          <stop offset="1" stopColor="#111827" />
        </radialGradient>
        <linearGradient id={`icon-metal-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor={colors.light} />
          <stop offset=".48" stopColor={colors.mid} />
          <stop offset="1" stopColor={colors.deep} />
        </linearGradient>
      </defs>
      <circle cx="64" cy="64" r="62" fill={`url(#icon-halo-${id})`} />
      <circle cx="64" cy="64" r="55" fill="none" stroke={colors.light} strokeOpacity=".38" strokeWidth="1.5" />
      <path d="M21 91Q64 113 107 91" fill="none" stroke={colors.light} strokeOpacity=".18" strokeWidth="1" />
      <IconMotif visualKey={visualKey} light={colors.light} mid={colors.mid} deep={colors.deep} />
    </svg>
  );
}
