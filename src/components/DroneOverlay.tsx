import type { DroneTourPreset } from "../data/chinaGeographyMeta";
import { useLang } from "../lib/i18n";

export default function DroneOverlay({ tour, idx, onStop }: { tour: DroneTourPreset; idx: number; onStop: () => void }) {
  const { t } = useLang();
  const wp = tour.waypoints[Math.min(idx, tour.waypoints.length - 1)];
  return (
    <div className="pointer-events-auto absolute bottom-5 left-1/2 z-20 w-[min(560px,calc(100vw-40px))] -translate-x-1/2">
      <div className="glass anim-up rounded-2xl px-5 py-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[10px] tracking-[0.25em] text-cyan-200/80">
              <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-red-400" />
              DRONE TOUR · {idx + 1} / {tour.waypoints.length}
            </div>
            <div className="serif mt-1 truncate text-[16px] font-bold text-white">{wp.title}</div>
            <div className="mt-0.5 line-clamp-2 text-[11.5px] leading-relaxed text-slate-300">{wp.caption}</div>
          </div>
          <button onClick={onStop} className="shrink-0 rounded-xl bg-white/10 px-3 py-2 text-[12px] text-slate-200 transition hover:bg-white/20">
            {t("■ 停止", "■ Stop")}
          </button>
        </div>
        <div className="mt-2.5 flex gap-1">
          {tour.waypoints.map((_, i) => (
            <div key={i} className={"h-1 flex-1 rounded-full transition-all duration-500 " + (i <= idx ? "bg-amber-300" : "bg-white/10")} />
          ))}
        </div>
      </div>
    </div>
  );
}
