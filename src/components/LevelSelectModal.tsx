import { useMemo, useState } from 'react';
import { ArrowLeft, Crown, Lock, Star, Check, Zap, Shield } from 'lucide-react';
import {
  CAMPAIGN_LIMITS,
  getLevelConfig,
  MILESTONE_REWARDS,
  type ShipSkin,
} from '../game/campaign';
import type { HudSnapshot } from '../game/types';

interface LevelSelectModalProps {
  hud: HudSnapshot;
  onSelectLevel: (level: number) => void;
  onBack: () => void;
  onSelectSkin: (skin: ShipSkin) => void;
}

const RANGES = [
  { label: '1–20', start: 1, end: 20 },
  { label: '21–40', start: 21, end: 40 },
  { label: '41–60', start: 41, end: 60 },
  { label: '61–80', start: 61, end: 80 },
  { label: '81–100', start: 81, end: 100 },
] as const;

export function LevelSelectModal({
  hud,
  onSelectLevel,
  onBack,
  onSelectSkin,
}: LevelSelectModalProps) {
  const initialRange = Math.min(4, Math.floor((hud.highestUnlockedLevel - 1) / 20));
  const [tab, setTab] = useState<'levels' | 'upgrades'>('levels');
  const [rangeIdx, setRangeIdx] = useState<number>(initialRange);

  const allLevels = useMemo(() => {
    const { start, end } = RANGES[rangeIdx];
    const list = [];
    for (let i = start; i <= end; i++) {
      list.push(getLevelConfig(i));
    }
    return list;
  }, [rangeIdx]);

  const progressPct = Math.round((hud.completedCount / CAMPAIGN_LIMITS.TOTAL_LEVELS) * 100);

  return (
    <div className="safe-top safe-bottom absolute inset-0 z-30 flex flex-col bg-[#08091b]/95 px-3.5">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-2.5">
        <button
          type="button"
          onClick={onBack}
          className="pixel-btn-secondary flex h-9 w-9 shrink-0 items-center justify-center rounded-sm text-[#eef2ff] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ffd166]"
          aria-label="Back to title"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>

        <div className="text-center min-w-0">
          <h2 className="text-sm font-bold tracking-wider text-[#ffe49c] whitespace-nowrap">
            CAMPAIGN
          </h2>
          <div className="font-mono text-[10px] tabular-nums text-[#b7c3eb]">
            {hud.completedCount}/100 levels completed
          </div>
        </div>

        <div className="flex items-center gap-1 text-[10px] font-mono font-bold tabular-nums text-[#ffd166] shrink-0">
          <Star className="h-3.5 w-3.5 fill-[#ffd166] text-[#ffd166]" />
          <span>{hud.totalStars}</span>
        </div>
      </div>

      {/* Overall progress bar */}
      <div className="mb-3 h-2 w-full bg-[#151836] border border-[#3a4475]">
        <div
          className="h-full bg-[#ffd166] transition-[width] duration-200"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Tabs: Levels | Upgrades */}
      <div className="mb-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setTab('levels')}
          className={`rounded-sm py-2 text-[11px] font-bold tracking-wider cursor-pointer border-2 transition-colors ${
            tab === 'levels'
              ? 'bg-[#2a3366] border-[#ffd166] text-[#fff7e0]'
              : 'bg-[#131633] border-[#303966] text-[#8d9bd1]'
          }`}
        >
          LEVELS (100)
        </button>
        <button
          type="button"
          onClick={() => setTab('upgrades')}
          className={`rounded-sm py-2 text-[11px] font-bold tracking-wider cursor-pointer border-2 transition-colors ${
            tab === 'upgrades'
              ? 'bg-[#2a3366] border-[#ffd166] text-[#fff7e0]'
              : 'bg-[#131633] border-[#303966] text-[#8d9bd1]'
          }`}
        >
          UPGRADES ({hud.unlockedRewards.length})
        </button>
      </div>

      {tab === 'levels' ? (
        <div className="flex min-h-0 flex-1 flex-col">
          {/* Quick range selector */}
          <div className="mb-2.5 grid grid-cols-5 gap-1">
            {RANGES.map((r, i) => (
              <button
                key={r.label}
                type="button"
                onClick={() => setRangeIdx(i)}
                className={`rounded-sm py-1.5 font-mono text-[10px] font-bold cursor-pointer border transition-colors ${
                  rangeIdx === i
                    ? 'bg-[#f6b94c] border-[#ffe49c] text-[#171226]'
                    : 'bg-[#151836] border-[#353f70] text-[#b7c3eb]'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          {/* 5x4 Touch-Friendly Level Grid */}
          <div className="grid flex-1 grid-cols-4 gap-2 overflow-y-auto pb-2 pr-0.5 content-start">
            {allLevels.map((cfg) => {
              const unlocked = cfg.level <= hud.highestUnlockedLevel;
              const stars = hud.completedLevels[cfg.level] || 0;
              const completed = stars > 0;
              const isCurrent = cfg.level === hud.highestUnlockedLevel && !completed;

              return (
                <button
                  key={cfg.level}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => unlocked && onSelectLevel(cfg.level)}
                  aria-label={
                    unlocked
                      ? `Play Level ${cfg.level}${completed ? `, completed with ${stars} stars` : ''}`
                      : `Level ${cfg.level} locked`
                  }
                  className={`relative flex min-h-[64px] flex-col items-center justify-center rounded-sm border-2 px-1 py-1.5 transition-transform ${
                    !unlocked
                      ? 'bg-[#101228] border-[#252b4f] text-[#505a87] cursor-not-allowed opacity-70'
                      : completed
                        ? cfg.isFinalBoss
                          ? 'bg-[#36223b] border-[#ffd166] text-[#fff6d6] cursor-pointer active:scale-95'
                          : 'bg-[#1b2b4a] border-[#4ae3d1] text-[#e8fffb] cursor-pointer active:scale-95'
                        : isCurrent
                          ? 'bg-[#332919] border-[#ffd166] text-[#ffe49c] cursor-pointer active:scale-95'
                          : 'bg-[#1c2142] border-[#5969ab] text-[#eef2ff] cursor-pointer active:scale-95'
                  }`}
                >
                  {/* Top micro icon: Boss crown or Challenge bolt or Completed check */}
                  <div className="mb-0.5 flex h-3 items-center justify-center">
                    {!unlocked ? (
                      <Lock className="h-3 w-3" />
                    ) : cfg.isBoss ? (
                      <Crown
                        className={`h-3 w-3 ${
                          cfg.isFinalBoss ? 'text-[#ffd166] fill-[#ffd166]' : 'text-[#ff756b]'
                        }`}
                      />
                    ) : cfg.isChallenge ? (
                      <Zap className="h-3 w-3 text-[#ffd166]" />
                    ) : completed ? (
                      <Check className="h-3 w-3 text-[#4ae3d1]" />
                    ) : null}
                  </div>

                  {/* Level Number */}
                  <span className="font-mono text-sm font-bold tabular-nums leading-none">
                    {cfg.level}
                  </span>

                  {/* Stars row for completed levels or mini type tag */}
                  <div className="mt-1 flex h-2.5 items-center justify-center gap-0.5">
                    {completed ? (
                      [1, 2, 3].map((n) => (
                        <Star
                          key={n}
                          className={`h-2.5 w-2.5 ${
                            n <= stars ? 'fill-[#ffd166] text-[#ffd166]' : 'text-[#394266]'
                          }`}
                        />
                      ))
                    ) : unlocked ? (
                      <span className="text-[8px] tracking-tight text-[#b7c3eb]">
                        {cfg.isFinalBoss ? 'FINAL' : cfg.isBoss ? 'BOSS' : cfg.isChallenge ? 'CHAL' : 'PLAY'}
                      </span>
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pb-2 pr-0.5">
          {/* Credits Summary */}
          <div className="flex items-center justify-between border-b border-[#2b3460] pb-2 text-xs">
            <span className="text-[#9aa8d9]">Star Credits</span>
            <span className="font-mono font-bold tabular-nums text-[#ffd166]">
              {hud.totalCredits.toLocaleString()}
            </span>
          </div>

          {/* Ship Skin Selector */}
          <div>
            <div className="mb-1.5 text-[10px] tracking-wider text-[#9aa8d9]">SHIP HULL</div>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'default', label: 'Vanguard', unlocked: true, swatch: '#53d8ff' },
                  {
                    id: 'crimson',
                    label: 'Crimson',
                    unlocked: hud.unlockedRewards.includes('crimson_wing'),
                    swatch: '#ff6f5e',
                    req: 'Lv 80',
                  },
                  {
                    id: 'sovereign',
                    label: 'Sovereign',
                    unlocked: hud.unlockedRewards.includes('sovereign_ship'),
                    swatch: '#ffd166',
                    req: 'Lv 100',
                  },
                ] as const
              ).map((s) => {
                const active = hud.activeShipSkin === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    disabled={!s.unlocked}
                    onClick={() => s.unlocked && onSelectSkin(s.id)}
                    className={`flex flex-col items-center gap-1 rounded-sm border-2 py-2 px-1 text-[9px] font-bold ${
                      !s.unlocked
                        ? 'bg-[#101228] border-[#252b4f] text-[#505a87] cursor-not-allowed'
                        : active
                          ? 'bg-[#2a3366] border-[#ffd166] text-[#fff7e0] cursor-pointer'
                          : 'bg-[#181d3d] border-[#424f85] text-[#c2cef5] cursor-pointer'
                    }`}
                  >
                    <span
                      className="h-3 w-6 border border-[#0b0d1f]"
                      style={{ backgroundColor: s.unlocked ? s.swatch : '#2f3559' }}
                    />
                    <span>{s.label}</span>
                    {!s.unlocked && 'req' in s && <span className="text-[8px]">{s.req}</span>}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Permanent Milestone Perks */}
          <div className="flex flex-col gap-1.5">
            <div className="text-[10px] tracking-wider text-[#9aa8d9]">MILESTONE REWARDS</div>
            {MILESTONE_REWARDS.map((r) => {
              const unlocked = hud.unlockedRewards.includes(r.id);
              return (
                <div
                  key={r.id}
                  className={`flex items-start gap-2.5 rounded-sm border p-2.5 ${
                    unlocked
                      ? 'bg-[#182442] border-[#4ae3d1]/60 text-[#eef2ff]'
                      : 'bg-[#101228] border-[#252b4f] text-[#6d78a6]'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {unlocked ? (
                      <Shield className="h-3.5 w-3.5 text-[#4ae3d1]" />
                    ) : (
                      <Lock className="h-3.5 w-3.5 text-[#505a87]" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 text-[10px] font-bold">
                      <span className={unlocked ? 'text-[#ffe49c]' : ''}>{r.name}</span>
                      <span className="font-mono shrink-0">LVL {r.level}</span>
                    </div>
                    <p className="mt-0.5 font-mono text-[10px] leading-snug opacity-90">
                      {r.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
