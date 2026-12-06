import { SPOTS } from "../data/meta";
import { useLang } from "../lib/i18n";

export default function Overview({ onSpot }: { onSpot: (i: number) => void }) {
  const { t } = useLang();
  return (
    <div className="glass anim-in pointer-events-auto flex max-h-full flex-col overflow-hidden rounded-2xl">
      <div className="px-5 pb-3 pt-4">
        <div className="flex items-center gap-2 text-[10.5px] tracking-[0.2em] text-cyan-200/80">
          <span className="h-px w-5 bg-cyan-200/60" />
          OVERVIEW
        </div>
        <h2 className="serif mt-1 text-[26px] font-bold tracking-wider text-white">{t("地形总览", "Terrain Overview")}</h2>
        <p className="mt-2 text-[12.5px] leading-relaxed text-slate-300">
          {t(
            "点击任意省份，镜头自动飞入并环绕；拖拽旋转、滚轮缩放（以光标为中心）、右键平移。",
            "Click any province to fly in and orbit. Drag to rotate, scroll to zoom toward cursor, right-drag to pan."
          )}
        </p>
        <div className="mt-3 grid grid-cols-4 gap-2 text-center">
          {[
            ["34", t("省级区划", "Regions")],
            [t("960万", "9.6M"), t("km² 陆地", "km² Land")],
            ["8849", t("m 最高", "m Peak")],
            ["−154", t("m 艾丁湖", "m Lowest")],
          ].map(([a, b]) => (
            <div key={b} className="rounded-xl bg-white/[0.05] py-2 ring-1 ring-white/[0.07]">
              <div className="text-[15px] font-semibold tabular-nums text-amber-200">{a}</div>
              <div className="mt-0.5 text-[9.5px] text-slate-400">{b}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="px-5 pb-1 text-[11px] tracking-wider text-slate-400">{t("地理之最 · 一键飞抵", "Landmarks · Quick Fly-To")}</div>
      <div className="scrollbar-thin grid flex-1 grid-cols-2 gap-2 overflow-y-auto px-4 pb-4 pt-1">
        {SPOTS.map((s, i) => (
          <button
            key={s.n}
            onClick={() => onSpot(i)}
            className="group rounded-xl bg-white/[0.045] px-3 py-2 text-left ring-1 ring-white/[0.07] transition hover:-translate-y-0.5 hover:bg-white/[0.1] hover:ring-amber-200/40"
          >
            <div className="flex items-center gap-1.5 text-[13px] font-medium text-white">
              <span className="text-amber-200/90 transition group-hover:scale-125">{s.icon}</span>
              {s.n}
            </div>
            <div className="mt-0.5 text-[10.5px] text-slate-400">{s.sub}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
