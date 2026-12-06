import type { GeoDividingLine, MountainRangeData, RiverSystemData, LakeAndSeaData } from "../data/chinaGeographyMeta";
import { useLang } from "../lib/i18n";

export type InspectedFeature =
  | { type: "mountain"; data: MountainRangeData }
  | { type: "river"; data: RiverSystemData }
  | { type: "lake_sea"; data: LakeAndSeaData }
  | { type: "dividing_line"; data: GeoDividingLine }
  | null;

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex gap-2 text-[12px] leading-relaxed">
      <span className="w-16 shrink-0 text-slate-500">{k}</span>
      <span className="text-slate-200">{v}</span>
    </div>
  );
}

export default function FeatureCard({ f, onClose, onFly }: { f: NonNullable<InspectedFeature>; onClose: () => void; onFly: (lon: number, lat: number, dist: number) => void }) {
  const { lang, t } = useLang();
  let title = "", en = "", tag = "", color = "#ffd27a", desc = "";
  let rows: [string, string][] = [];
  let target: [number, number] = [105, 35];
  let dist = 14;

  if (f.type === "mountain") {
    const d = f.data;
    title = lang === "en" ? d.enName : d.name;
    en = lang === "en" ? d.name : d.enName;
    tag = lang === "en" ? "Mountain Range" : d.category;
    color = "#e0a070"; desc = d.description;
    rows = [[t("主峰", "Peak"), `${d.peakName} · ${d.peakElevation.toLocaleString()} m`], [t("走向", "Trend"), d.orientation]];
    target = d.peakCoord; dist = 12;
  } else if (f.type === "river") {
    const d = f.data;
    title = lang === "en" ? d.enName : d.name;
    en = lang === "en" ? d.name : d.enName;
    tag = t("江河水系", "River System");
    color = d.color; desc = d.description;
    rows = [[t("长度", "Length"), `${d.lengthKm.toLocaleString()} km`], [t("流域", "Basin"), d.basinAreaKm2], [t("源头", "Source"), d.source], [t("归宿", "Mouth"), d.estuary]];
    target = d.points[Math.floor(d.points.length / 2)]; dist = 22;
  } else if (f.type === "lake_sea") {
    const d = f.data;
    title = lang === "en" ? d.enName : d.name;
    en = lang === "en" ? d.name : d.enName;
    tag = lang === "en" ? (d.kind === "lake" ? "Lake" : d.kind === "sea" ? "Sea" : "Strait") : d.subType;
    color = "#7fe9ff"; desc = d.description;
    rows = [[t("规模", "Scale"), d.areaOrDepth], [d.kind === "lake" ? t("湖面海拔", "Elev.") : t("水深", "Depth"), `${d.elevationOrDepthM.toLocaleString()} m`]];
    target = d.coord; dist = d.kind === "lake" ? 8 : 26;
  } else {
    const d = f.data;
    title = d.name; en = d.subtitle; tag = t("地理分界线", "Geographic Divide"); color = d.color; desc = d.description;
    rows = [[t("沿线", "Route"), d.subtitle]];
    target = d.points[Math.floor(d.points.length / 2)]; dist = 30;
  }

  return (
    <div className="glass anim-in pointer-events-auto flex max-h-full flex-col overflow-hidden rounded-2xl">
      <div className="px-5 pb-3 pt-4">
        <div className="flex items-center gap-2 text-[10.5px] tracking-[0.2em] text-cyan-200/80">
          <span className="h-px w-5 bg-cyan-200/60" />
          {t("FEATURE · 地理检视", "FEATURE INSPECTOR")}
        </div>
        <div className="mt-1 flex items-start justify-between gap-2">
          <h2 className="serif text-[22px] font-bold leading-tight tracking-wide text-white">{title}</h2>
          <button onClick={onClose} className="shrink-0 rounded-full bg-white/10 px-2.5 py-1 text-[11px] text-slate-200 transition hover:bg-white/20">
            ✕
          </button>
        </div>
        <div className="mt-1 text-[11px] text-slate-400">{en}</div>
        <div className="mt-2">
          <span className="rounded-full px-2.5 py-0.5 text-[11px] ring-1" style={{ color, background: color + "22", borderColor: color + "55" }}>
            {tag}
          </span>
        </div>
      </div>
      <div className="scrollbar-thin flex-1 space-y-2 overflow-y-auto px-5 pb-4">
        {rows.map(([k, v]) => (
          <Row key={k} k={k} v={v} />
        ))}
        <p className="pt-1 text-[12.5px] leading-relaxed text-slate-300">{desc}</p>
      </div>
      <div className="border-t border-white/10 px-4 py-2.5">
        <button onClick={() => onFly(target[0], target[1], dist)} className="w-full rounded-xl bg-gradient-to-br from-amber-300/90 to-orange-400/90 py-2 text-[12.5px] font-semibold text-slate-900 transition active:scale-95">
          {t("✈ 飞抵此处", "✈ Fly to Feature")}
        </button>
      </div>
    </div>
  );
}
