import { useState } from "react";
import { DRONE_TOURS, type DroneTourPreset } from "../data/chinaGeographyMeta";
import { useLang } from "../lib/i18n";

export interface TopBarProps {
  crossOpen: boolean;
  onToggleCross: () => void;
  drone: DroneTourPreset | null;
  onStartDrone: (t: DroneTourPreset) => void;
  onStopDrone: () => void;
  divShowcase: boolean;
  onToggleDivShowcase: () => void;
  onReset: () => void;
}

function Btn({ active, onClick, children, hint }: { active?: boolean; onClick: () => void; children: React.ReactNode; hint?: string }) {
  return (
    <button
      onClick={onClick}
      title={hint}
      className={
        "whitespace-nowrap rounded-xl px-3.5 py-2 text-[12.5px] font-medium transition active:scale-95 " +
        (active ? "bg-gradient-to-br from-amber-300/90 to-orange-400/90 text-slate-900 shadow-[0_0_20px_rgba(255,180,80,0.4)]" : "text-slate-200 hover:bg-white/10")
      }
    >
      {children}
    </button>
  );
}

export default function TopBar(p: TopBarProps) {
  const [menu, setMenu] = useState(false);
  const { lang, toggleLang, t } = useLang();

  return (
    <div className="pointer-events-auto absolute left-1/2 top-5 z-20 -translate-x-1/2 max-md:hidden">
      <div className="glass flex items-center gap-1 rounded-2xl p-1.5">
        <Btn active={p.crossOpen} onClick={p.onToggleCross} hint={t("沿预设或自定义两点切开地形，查看真实 DEM 高程剖面", "Slice terrain along presets or two custom points to inspect DEM elevation profile")}>
          {t("⛰ 地形剖面", "⛰ Profile")}
        </Btn>
        <div className="relative">
          <Btn active={!!p.drone} onClick={() => (p.drone ? p.onStopDrone() : setMenu((v) => !v))} hint={t("电影级无人机航线巡游", "Cinematic drone flyover tours")}>
            {p.drone ? t("■ 停止巡游", "■ Stop Tour") : t("✈ 航线巡游", "✈ Drone Tour")}
          </Btn>
          {menu && !p.drone && (
            <div className="glass absolute left-0 top-full z-30 mt-1.5 w-72 overflow-hidden rounded-xl">
              {DRONE_TOURS.map((tour) => (
                <button
                  key={tour.id}
                  onClick={() => {
                    setMenu(false);
                    p.onStartDrone(tour);
                  }}
                  className="block w-full px-3.5 py-2.5 text-left transition hover:bg-white/10"
                >
                  <div className="text-[12.5px] font-medium text-white">{tour.name}</div>
                  <div className="mt-0.5 line-clamp-1 text-[10.5px] text-slate-400">{tour.subtitle}</div>
                </button>
              ))}
            </div>
          )}
        </div>
        <Btn active={p.divShowcase} onClick={p.onToggleDivShowcase} hint={t("一键叠加四大地理分界线", "Overlay major geographic dividing lines")}>
          {t("◫ 分界线展", "◫ Divides")}
        </Btn>
        <Btn onClick={p.onReset} hint={t("返回全国视角 (Esc)", "Reset camera to national view (Esc)")}>
          {t("⌂ 全国", "⌂ Reset")}
        </Btn>
        <div className="mx-0.5 h-4 w-px bg-white/15" />
        <button
          onClick={toggleLang}
          title={t("Switch UI language to English", "切换界面语言为简体中文")}
          className="whitespace-nowrap rounded-xl bg-white/[0.08] px-2.5 py-1.5 text-[11.5px] font-semibold text-cyan-200 ring-1 ring-cyan-300/30 transition hover:bg-white/15"
        >
          {lang === "zh" ? "EN" : "中文"}
        </button>
      </div>
    </div>
  );
}
