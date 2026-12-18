import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import {
  Volume2,
  VolumeX,
  Pause,
  Play,
  ChevronLeft,
  ChevronRight,
  Crosshair,
  WifiOff,
  Star,
  Crown,
  Grid2x2,
} from 'lucide-react';
import { StarDriftEngine } from './game/engine';
import { CAMPAIGN_LIMITS, type ShipSkin } from './game/campaign';
import { GAME_CONSTANTS, type HudSnapshot } from './game/types';
import { PWAInstallButton } from './components/PWAInstallButton';
import { LevelSelectModal } from './components/LevelSelectModal';
import { useOnlineStatus } from './hooks/usePWAInstall';

function PixelHeart({ filled }: { filled: boolean }) {
  return (
    <svg
      width="20"
      height="18"
      viewBox="0 0 11 10"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={filled ? 'drop-shadow-[0_2px_0_rgba(12,10,24,0.85)]' : 'opacity-40'}
    >
      <path d="M2 0h2v1h1v1h1V1h1V0h2v1h1v1h1v3h-1v1H9v1H8v1H7v1H6v1H5V9H4V8H3V7H2V6H1V5H0V2h1V1h1V0z" fill="#181226" />
      {filled ? (
        <>
          <path d="M2 1h2v1h1v1h1V2h1V1h2v1h1v3H9v1H8v1H7v1H6v1H5V8H4V7H3V6H2V5H1V2h1V1z" fill="#ff5e6c" />
          <path d="M2 2h1v1H2V2zm1-1h1v1H3V1z" fill="#ffbec4" />
          <path d="M9 3h1v2H9V3zM8 5h1v1H8V5zM7 6h1v1H7V6zM6 7h1v1H6V7zM5 8h1v1H5V8z" fill="#c72c48" />
        </>
      ) : (
        <path d="M2 1h2v1h1v1h1V2h1V1h2v1h1v3H9v1H8v1H7v1H6v1H5V8H4V7H3V6H2V5H1V2h1V1z" fill="#3a3d61" />
      )}
    </svg>
  );
}

function PixelShieldIcon() {
  return (
    <svg width="16" height="18" viewBox="0 0 9 10" shapeRendering="crispEdges" aria-hidden="true">
      <path d="M1 0h7v1h1v5H8v1H7v1H6v1H5v1H4V9H3V8H2V7H1V6H0V1h1V0z" fill="#0d1b33" />
      <path d="M1 1h7v5H7v1H6v1H5v1H4V8H3V7H2V6H1V1z" fill="#3cb8ff" />
      <path d="M2 2h2v3H3V4H2V2z" fill="#bdf0ff" />
      <path d="M6 2h1v4H6V2zM5 6h1v2H5V6z" fill="#1b74bd" />
    </svg>
  );
}

function TitleLockup() {
  return (
    <div className="flex flex-col items-center px-2">
      <svg
        viewBox="0 0 340 108"
        className="w-[min(82vw,310px)] h-auto drop-shadow-[0_6px_0_rgba(10,8,24,0.92)]"
        role="img"
        aria-label="Star Drift"
      >
        <defs>
          <linearGradient id="starDriftGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fff7d6" />
            <stop offset="48%" stopColor="#ffd166" />
            <stop offset="100%" stopColor="#e8893a" />
          </linearGradient>
        </defs>

        <g shapeRendering="crispEdges">
          <rect x="28" y="14" width="4" height="16" fill="#7ef0ff" />
          <rect x="22" y="20" width="16" height="4" fill="#7ef0ff" />
          <rect x="28" y="20" width="4" height="4" fill="#ffffff" />

          <rect x="304" y="42" width="4" height="12" fill="#ffe078" />
          <rect x="300" y="46" width="12" height="4" fill="#ffe078" />
          <rect x="304" y="46" width="4" height="4" fill="#ffffff" />

          <rect x="56" y="8" width="3" height="3" fill="#ff9e80" />
          <rect x="282" y="14" width="3" height="3" fill="#a8e8ff" />
        </g>

        <text x="170" y="48" textAnchor="middle" fontFamily="Silkscreen, monospace" fontWeight="700" fontSize="44" letterSpacing="4" fill="#261b3a">
          STAR
        </text>
        <text x="170" y="43" textAnchor="middle" fontFamily="Silkscreen, monospace" fontWeight="700" fontSize="44" letterSpacing="4" fill="url(#starDriftGold)" stroke="#19132e" strokeWidth="2.5" paintOrder="stroke fill">
          STAR
        </text>

        <text x="170" y="88" textAnchor="middle" fontFamily="Silkscreen, monospace" fontWeight="700" fontSize="40" letterSpacing="4" fill="#261b3a">
          DRIFT
        </text>
        <text x="170" y="83" textAnchor="middle" fontFamily="Silkscreen, monospace" fontWeight="700" fontSize="40" letterSpacing="4" fill="url(#starDriftGold)" stroke="#19132e" strokeWidth="2.5" paintOrder="stroke fill">
          DRIFT
        </text>

        <g shapeRendering="crispEdges">
          <rect x="82" y="96" width="176" height="4" fill="#19132e" />
          <rect x="84" y="97" width="60" height="2" fill="#53d8ff" />
          <rect x="148" y="96" width="44" height="4" fill="#ff756b" />
          <rect x="152" y="97" width="36" height="2" fill="#ffe078" />
          <rect x="196" y="97" width="60" height="2" fill="#53d8ff" />
        </g>
      </svg>
    </div>
  );
}

const INITIAL_HUD: HudSnapshot = {
  phase: 'TITLE_MENU',
  score: 0,
  levelScore: 0,
  highScore: 0,
  isNewBest: false,
  lives: GAME_CONSTANTS.MAX_LIVES,
  maxLives: GAME_CONSTANTS.MAX_LIVES,
  level: 1,
  levelTitle: 'Dawn Belt 1',
  challengeLabel: null,
  isBossLevel: false,
  isFinalBossLevel: false,
  objectiveType: 'kills',
  objectiveProgress: 0,
  objectiveTarget: 6,
  enemiesDefeated: 0,
  combo: 1,
  shieldActive: false,
  weaponLevel: 0,
  activePowerUps: [],
  muted: false,
  autoFire: false,
  bossName: null,
  bossHpRatio: 0,
  earnedStars: 0,
  creditsEarnedThisLevel: 0,
  milestoneJustUnlocked: null,
  highestUnlockedLevel: 1,
  completedCount: 0,
  totalStars: 0,
  totalCredits: 0,
  completedLevels: {},
  unlockedRewards: [],
  activeShipSkin: 'default',
  finalBossAura: false,
};

function formatScore(value: number): string {
  return String(Math.max(0, Math.floor(value))).padStart(6, '0');
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<StarDriftEngine | null>(null);
  const movePadRef = useRef<HTMLDivElement | null>(null);
  const movePointerIdRef = useRef<number | null>(null);
  const firePointerIdRef = useRef<number | null>(null);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [touchDir, setTouchDir] = useState<'left' | 'right' | null>(null);
  const [touchFire, setTouchFire] = useState(false);
  const isOnline = useOnlineStatus();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new StarDriftEngine(canvas, (snapshot) => {
      setHud(snapshot);
    });
    engineRef.current = engine;
    engine.start();
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (hud.phase !== 'PLAYING') {
      setTouchDir(null);
      setTouchFire(false);
      movePointerIdRef.current = null;
      firePointerIdRef.current = null;
    }
  }, [hud.phase]);

  const handlePlayCurrent = () => engineRef.current?.startLevel(hud.highestUnlockedLevel);
  const handleSelectLevel = (lvl: number) => engineRef.current?.startLevel(lvl);
  const handleRetry = () => engineRef.current?.retryLevel();
  const handleNextLevel = () => engineRef.current?.nextLevel();
  const handleOpenLevelSelect = () => engineRef.current?.openLevelSelect();
  const handleReturnToTitle = () => engineRef.current?.returnToTitle();
  const handleTogglePause = () => engineRef.current?.togglePause();
  const handleToggleMute = () => engineRef.current?.toggleMute();
  const handleToggleAutoFire = () => engineRef.current?.toggleAutoFire();
  const handleSelectSkin = (skin: ShipSkin) => engineRef.current?.setShipSkin(skin);

  const updateMoveFromPointer = (clientX: number) => {
    const el = movePadRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const mid = rect.left + rect.width / 2;
    const dir: 'left' | 'right' = clientX < mid ? 'left' : 'right';
    setTouchDir(dir);
    engineRef.current?.setTouchControl('left', dir === 'left');
    engineRef.current?.setTouchControl('right', dir === 'right');
  };

  const onMovePadDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    movePointerIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    updateMoveFromPointer(e.clientX);
  };

  const onMovePadMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (movePointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    updateMoveFromPointer(e.clientX);
  };

  const onMovePadUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (movePointerIdRef.current !== e.pointerId) return;
    movePointerIdRef.current = null;
    setTouchDir(null);
    engineRef.current?.setTouchControl('left', false);
    engineRef.current?.setTouchControl('right', false);
  };

  const onFireDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    firePointerIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setTouchFire(true);
    engineRef.current?.setTouchControl('fire', true);
  };

  const onFireUp = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (firePointerIdRef.current !== e.pointerId) return;
    firePointerIdRef.current = null;
    setTouchFire(false);
    engineRef.current?.setTouchControl('fire', false);
  };

  const showHud = hud.phase === 'PLAYING' || hud.phase === 'PAUSED';
  const objPct = Math.max(0, Math.min(100, (hud.objectiveProgress / Math.max(1, hud.objectiveTarget)) * 100));
  const objectiveText =
    hud.objectiveType === 'boss'
      ? hud.isFinalBossLevel
        ? 'FINAL BOSS'
        : 'DEFEAT BOSS'
      : hud.objectiveType === 'kills'
        ? `${hud.objectiveProgress}/${hud.objectiveTarget} KILLS`
        : `${hud.objectiveProgress}/${hud.objectiveTarget} PTS`;

  return (
    <div className="fixed inset-0 flex items-center justify-center overflow-hidden bg-[#060714] font-pixel text-[#f5f3ea]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(46,52,112,0.22),transparent_65%)]"
      />

      {/* Responsive 9:16 Portrait Arcade Viewport */}
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#090a1a] sm:h-[min(100dvh,920px)] sm:w-auto sm:aspect-[9/16] sm:rounded-md sm:arcade-shell-frame">
        <canvas
          ref={canvasRef}
          className="pixel-canvas block h-full w-full"
          aria-label="Star Drift game field"
        />

        {/* Active Gameplay Perimeter HUD & Touch Deck */}
        {showHud && (
          <div className="pointer-events-none absolute inset-0 flex flex-col justify-between">
            <div className="safe-top flex flex-col gap-1.5 px-3.5">
              <div className="flex items-start justify-between gap-2">
                {/* Level, Objective & Score */}
                <div className="flex flex-col gap-0.5">
                  <div className="flex items-baseline gap-2">
                    <span className="text-[11px] font-bold tracking-wider text-[#ffd166] [text-shadow:0_2px_0_#0b0d1f]">
                      LVL {hud.level}
                    </span>
                    <span className="font-mono text-sm font-bold tabular-nums text-[#fff7e0] [text-shadow:0_2px_0_#0b0d1f]">
                      {formatScore(hud.score)}
                    </span>
                  </div>

                  {/* Objective progress indicator */}
                  <div className="flex items-center gap-1.5 text-[9px] text-[#c2cef5] [text-shadow:0_2px_0_#0b0d1f]">
                    <span>{objectiveText}</span>
                    {hud.combo > 1 && (
                      <>
                        <span aria-hidden="true" className="text-[#6978ad]">·</span>
                        <span className="text-[#ffd166] tabular-nums">×{hud.combo}</span>
                      </>
                    )}
                  </div>

                  {hud.objectiveType !== 'boss' && (
                    <div className="h-1.5 w-28 bg-[#141733] border border-[#3e487a]">
                      <div
                        className="h-full bg-[#4ae3d1] transition-[width] duration-150"
                        style={{ width: `${objPct}%` }}
                      />
                    </div>
                  )}

                  {/* Active temporary power-up timers */}
                  {hud.activePowerUps.length > 0 && (
                    <div className="mt-1 flex flex-col gap-1">
                      {hud.activePowerUps.map((pu) => {
                        const pct = Math.max(0, Math.min(100, (pu.remaining / pu.duration) * 100));
                        const isSpread = pu.type === 'spread';
                        return (
                          <div key={pu.type} className="flex items-center gap-1.5">
                            <span
                              className={`text-[8px] w-10 [text-shadow:0_2px_0_#0b0d1f] ${
                                isSpread ? 'text-[#ffd166]' : 'text-[#57f2a5]'
                              }`}
                            >
                              {isSpread ? '3-WAY' : 'RAPID'}
                            </span>
                            <div className="h-1.5 w-14 bg-[#141733] border border-[#3e487a]">
                              <div
                                className={`h-full transition-[width] duration-150 ${
                                  isSpread ? 'bg-[#ffd166]' : 'bg-[#57f2a5]'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Lives, Shield, Mute & Pause */}
                <div className="flex flex-col items-end gap-1.5">
                  <div className="flex items-center gap-1" aria-label={`Lives: ${hud.lives} of ${hud.maxLives}`}>
                    {hud.shieldActive && (
                      <span className="mr-0.5" title="Shield Active">
                        <PixelShieldIcon />
                      </span>
                    )}
                    {Array.from({ length: hud.maxLives }).map((_, i) => (
                      <PixelHeart key={i} filled={i < hud.lives} />
                    ))}
                  </div>
                  <div className="pointer-events-auto flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleToggleMute}
                      className="pixel-btn-secondary flex h-9 w-9 items-center justify-center rounded-sm text-[#e8eeff] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ffd166]"
                      aria-label={hud.muted ? 'Unmute audio' : 'Mute audio'}
                    >
                      {hud.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={handleTogglePause}
                      className="pixel-btn-secondary flex h-9 w-9 items-center justify-center rounded-sm text-[#e8eeff] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ffd166]"
                      aria-label={hud.phase === 'PAUSED' ? 'Resume game' : 'Pause game'}
                    >
                      {hud.phase === 'PAUSED' ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Boss Health Bar */}
              {hud.bossName && (
                <div className="flex flex-col items-center gap-1 pt-0.5">
                  <span
                    className={`text-[10px] tracking-wider [text-shadow:0_2px_0_#0b0d1f] ${
                      hud.isFinalBossLevel ? 'text-[#ffd166]' : 'text-[#ff9e96]'
                    }`}
                  >
                    {hud.bossName}
                  </span>
                  <div
                    className={`h-2.5 w-full max-w-[238px] bg-[#1a132b] border-2 shadow-[0_2px_0_#0b0d1f] ${
                      hud.isFinalBossLevel ? 'border-[#ffd166]' : 'border-[#6b466e]'
                    }`}
                  >
                    <div
                      className={`h-full transition-[width] duration-100 ${
                        hud.isFinalBossLevel ? 'bg-gradient-to-r from-[#ff4d6d] via-[#ff9a3d] to-[#ffe066]' : 'bg-[#ff6472]'
                      }`}
                      style={{ width: `${Math.round(hud.bossHpRatio * 100)}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Touch Controls */}
            {hud.phase === 'PLAYING' && (
              <div className="safe-bottom flex items-end justify-between px-4 pt-2">
                <div
                  ref={movePadRef}
                  onPointerDown={onMovePadDown}
                  onPointerMove={onMovePadMove}
                  onPointerUp={onMovePadUp}
                  onPointerCancel={onMovePadUp}
                  className="pointer-events-auto flex items-center gap-3 touch-none"
                  role="group"
                  aria-label="Movement controls"
                >
                  <button
                    type="button"
                    data-active={touchDir === 'left'}
                    tabIndex={-1}
                    aria-label="Move Left"
                    className="touch-btn-move pointer-events-none flex h-[64px] w-[64px] items-center justify-center rounded-md text-[#eef2ff]"
                  >
                    <ChevronLeft className="h-8 w-8" />
                  </button>
                  <button
                    type="button"
                    data-active={touchDir === 'right'}
                    tabIndex={-1}
                    aria-label="Move Right"
                    className="touch-btn-move pointer-events-none flex h-[64px] w-[64px] items-center justify-center rounded-md text-[#eef2ff]"
                  >
                    <ChevronRight className="h-8 w-8" />
                  </button>
                </div>

                <button
                  type="button"
                  data-active={touchFire}
                  onPointerDown={onFireDown}
                  onPointerUp={onFireUp}
                  onPointerCancel={onFireUp}
                  aria-label="Fire Lasers"
                  className="touch-btn-fire pointer-events-auto flex h-[76px] w-[76px] flex-col items-center justify-center rounded-full gap-0.5 cursor-pointer"
                >
                  <Crosshair className="h-7 w-7" />
                  <span className="text-[9px] font-bold tracking-wider">FIRE</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Title Screen */}
        {hud.phase === 'TITLE_MENU' && (
          <div className="safe-top safe-bottom absolute inset-0 flex flex-col items-center justify-between px-5">
            <div className="flex w-full items-center justify-between">
              {!isOnline ? (
                <div className="flex items-center gap-1.5 text-[10px] text-[#ffd166] [text-shadow:0_2px_0_#0b0d1f]">
                  <WifiOff className="h-3.5 w-3.5" />
                  <span>OFFLINE</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-[10px] text-[#c2cef5] [text-shadow:0_2px_0_#0b0d1f]">
                  {hud.completedCount >= CAMPAIGN_LIMITS.TOTAL_LEVELS && (
                    <Crown className="h-3.5 w-3.5 text-[#ffd166] fill-[#ffd166]" />
                  )}
                  <span className="font-mono tabular-nums">
                    {hud.completedCount}/100
                  </span>
                </div>
              )}
              <button
                type="button"
                onClick={handleToggleMute}
                className="pixel-btn-secondary flex h-10 w-10 items-center justify-center rounded-sm text-[#e8eeff] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ffd166]"
                aria-label={hud.muted ? 'Unmute audio' : 'Mute audio'}
              >
                {hud.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
            </div>

            <div className="flex flex-col items-center gap-4 -mt-6">
              <TitleLockup />

              <button
                type="button"
                onClick={handlePlayCurrent}
                className="pixel-btn-primary w-[228px] rounded-sm px-6 py-3.5 text-sm font-bold tracking-wider whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffd166]"
              >
                {hud.completedCount >= CAMPAIGN_LIMITS.TOTAL_LEVELS
                  ? 'PLAY LEVEL 100'
                  : `PLAY LEVEL ${hud.highestUnlockedLevel}`}
              </button>

              <button
                type="button"
                onClick={handleOpenLevelSelect}
                className="pixel-btn-secondary inline-flex w-[228px] items-center justify-center gap-2 rounded-sm px-5 py-2.5 text-xs font-bold tracking-wider cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ffd166]"
              >
                <Grid2x2 className="h-3.5 w-3.5" />
                <span>LEVEL SELECT</span>
              </button>

              <PWAInstallButton compact />

              {hud.highScore > 0 && (
                <div className="flex items-center gap-2 text-[11px] text-[#cfd8f8] [text-shadow:0_2px_0_#0b0d1f]">
                  <span>BEST</span>
                  <span className="font-mono font-bold tabular-nums text-[#ffd166]">
                    {formatScore(hud.highScore)}
                  </span>
                </div>
              )}
            </div>

            <div className="text-center text-[10px] leading-relaxed text-[#b7c3eb] tracking-wide [text-shadow:0_2px_0_#0b0d1f]">
              100-Level Campaign · Tap ◀ ▶ &amp; FIRE
            </div>
          </div>
        )}

        {/* Level Selection Menu (all 100 levels + upgrades/skins) */}
        {hud.phase === 'LEVEL_SELECT' && (
          <LevelSelectModal
            hud={hud}
            onSelectLevel={handleSelectLevel}
            onBack={handleReturnToTitle}
            onSelectSkin={handleSelectSkin}
          />
        )}

        {/* Pause Modal */}
        {hud.phase === 'PAUSED' && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#070817]/72 p-5">
            <div className="pixel-panel w-full max-w-[296px] rounded-sm p-6 text-center">
              <h2 className="text-xl font-bold tracking-wider text-[#ffe49c]">PAUSED</h2>
              <p className="mt-1.5 font-mono text-xs tabular-nums text-[#b7c3eb]">
                Level {hud.level} · {objectiveText}
              </p>
              <div className="mt-5 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={handleTogglePause}
                  className="pixel-btn-primary w-full rounded-sm px-6 py-3 text-xs font-bold tracking-wider cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ffd166]"
                >
                  RESUME
                </button>
                <button
                  type="button"
                  onClick={handleToggleAutoFire}
                  className="pixel-btn-secondary w-full rounded-sm px-6 py-2.5 text-xs tracking-wider cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ffd166]"
                >
                  {hud.autoFire ? 'AUTO-FIRE: ON' : 'AUTO-FIRE: OFF'}
                </button>
                <button
                  type="button"
                  onClick={handleToggleMute}
                  className="pixel-btn-secondary w-full rounded-sm px-6 py-2.5 text-xs tracking-wider cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ffd166]"
                >
                  {hud.muted ? 'SOUND: OFF' : 'SOUND: ON'}
                </button>
                <button
                  type="button"
                  onClick={handleRetry}
                  className="pixel-btn-secondary w-full rounded-sm px-6 py-2.5 text-xs tracking-wider cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ffd166]"
                >
                  RETRY LEVEL
                </button>
                <button
                  type="button"
                  onClick={handleOpenLevelSelect}
                  className="pixel-btn-secondary w-full rounded-sm px-6 py-2.5 text-xs tracking-wider cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ffd166]"
                >
                  LEVEL SELECT
                </button>
                <PWAInstallButton compact fullWidth />
              </div>
            </div>
          </div>
        )}

        {/* Level Completed Modal */}
        {hud.phase === 'LEVEL_COMPLETE' && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#070817]/74 p-5">
            <div className="pixel-panel w-full max-w-[310px] rounded-sm p-6 text-center">
              <div className="text-[10px] tracking-widest text-[#4ae3d1]">
                LEVEL {hud.level}
              </div>
              <h2 className="mt-1 text-xl font-bold tracking-wider text-[#ffe49c] [text-shadow:0_3px_0_#1a1426]">
                LEVEL COMPLETED!
              </h2>

              {/* Stars Earned */}
              <div className="mt-3 flex items-center justify-center gap-2">
                {[1, 2, 3].map((n) => (
                  <Star
                    key={n}
                    className={`h-7 w-7 ${
                      n <= hud.earnedStars
                        ? 'fill-[#ffd166] text-[#ffd166] drop-shadow-[0_2px_0_#1c1424]'
                        : 'text-[#394266]'
                    }`}
                  />
                ))}
              </div>

              {/* Score & Credit Rewards */}
              <div className="mt-4 grid grid-cols-2 gap-3 border-y border-[#2d3561] py-3.5 text-left">
                <div>
                  <div className="text-[9px] text-[#8d9bd1]">SCORE</div>
                  <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-[#fff7e0]">
                    {formatScore(hud.score)}
                  </div>
                </div>
                <div>
                  <div className="text-[9px] text-[#8d9bd1]">REWARD</div>
                  <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-[#ffd166]">
                    +{hud.creditsEarnedThisLevel} CR
                  </div>
                </div>
              </div>

              {/* Milestone Upgrade Unlocked */}
              {hud.milestoneJustUnlocked && (
                <div className="mt-3.5 rounded-sm border border-[#ffd166]/80 bg-[#2d2518] p-2.5 text-left">
                  <div className="text-[9px] font-bold tracking-wider text-[#ffd166]">
                    {hud.milestoneJustUnlocked.special ? 'SPECIAL REWARD UNLOCKED' : 'UPGRADE UNLOCKED'}
                  </div>
                  <div className="mt-0.5 text-xs font-bold text-[#fff7e0]">
                    {hud.milestoneJustUnlocked.name}
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] leading-snug text-[#f2dfaa]">
                    {hud.milestoneJustUnlocked.description}
                  </div>
                </div>
              )}

              <div className="mt-5 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={handleNextLevel}
                  className="pixel-btn-primary w-full rounded-sm px-6 py-3.5 text-sm font-bold tracking-wider cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ffd166]"
                >
                  NEXT LEVEL
                </button>
                <button
                  type="button"
                  onClick={handleOpenLevelSelect}
                  className="pixel-btn-secondary w-full rounded-sm px-6 py-2.5 text-xs tracking-wider cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ffd166]"
                >
                  LEVEL SELECT
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Final Victory Modal (Level 100 Completed!) */}
        {hud.phase === 'FINAL_VICTORY' && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#070817]/74 p-5">
            <div className="pixel-panel w-full max-w-[318px] rounded-sm p-6 text-center border-[#ffd166]">
              <Crown className="mx-auto h-10 w-10 text-[#ffd166] fill-[#ffd166] drop-shadow-[0_3px_0_#1a1224]" />
              <h2 className="mt-2 text-lg leading-snug font-bold tracking-wider text-[#ffe49c] [text-shadow:0_3px_0_#1a1224]">
                YOU COMPLETED ALL 100 LEVELS!
              </h2>

              <div className="mt-4 rounded-sm border border-[#ffd166] bg-[#302419] p-3 text-center">
                <div className="text-[9px] tracking-widest text-[#ffd166]">
                  EXCLUSIVE REWARD UNLOCKED
                </div>
                <div className="mt-1 text-xs font-bold text-[#fff8dc]">
                  SOVEREIGN STARSHIP
                </div>
                <div className="mt-0.5 font-mono text-[10px] text-[#f2dfaa]">
                  Golden Ace hull equipped &amp; saved forever
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 border-y border-[#3a3f66] py-3 text-left">
                <div>
                  <div className="text-[9px] text-[#9aa8d9]">FINAL SCORE</div>
                  <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-[#fff7e0]">
                    {formatScore(hud.score)}
                  </div>
                </div>
                <div>
                  <div className="text-[9px] text-[#9aa8d9]">TOTAL STARS</div>
                  <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-[#ffd166]">
                    {hud.totalStars}/300
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={handleOpenLevelSelect}
                  className="pixel-btn-primary w-full rounded-sm px-6 py-3.5 text-xs font-bold tracking-wider cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ffd166]"
                >
                  LEVEL SELECT
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectLevel(100)}
                  className="pixel-btn-secondary w-full rounded-sm px-6 py-2.5 text-xs tracking-wider cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ffd166]"
                >
                  REPLAY LEVEL 100
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Game Over Modal (preserves unlocked & completed progress!) */}
        {hud.phase === 'GAME_OVER' && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#070817]/74 p-5">
            <div className="pixel-panel w-full max-w-[306px] rounded-sm p-6 text-center">
              <div className="text-[10px] tracking-widest text-[#9aa8d9]">
                LEVEL {hud.level}
              </div>
              <h2 className="mt-1 text-2xl font-bold tracking-wider text-[#ff756b] [text-shadow:0_3px_0_#1a0f1f]">
                GAME OVER
              </h2>

              <div className="mt-5 grid grid-cols-2 gap-y-3 gap-x-4 border-y border-[#2d3561] py-4 text-left">
                <div>
                  <div className="text-[10px] text-[#8d9bd1]">SCORE</div>
                  <div className="mt-0.5 font-mono text-lg font-bold tabular-nums text-[#fff7e0]">
                    {formatScore(hud.score)}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-[#8d9bd1]">BEST</div>
                  <div className="mt-0.5 font-mono text-lg font-bold tabular-nums text-[#ffd166]">
                    {formatScore(hud.highScore)}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-[#8d9bd1]">OBJECTIVE</div>
                  <div className="mt-0.5 font-mono text-xs font-bold tabular-nums text-[#d8e1ff]">
                    {objectiveText}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] text-[#8d9bd1]">PROGRESS</div>
                  <div className="mt-0.5 font-mono text-xs font-bold tabular-nums text-[#4ae3d1]">
                    {hud.completedCount}/100
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={handleRetry}
                  className="pixel-btn-primary w-full rounded-sm px-6 py-3.5 text-sm font-bold tracking-wider cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ffd166]"
                >
                  RETRY
                </button>
                <button
                  type="button"
                  onClick={handleOpenLevelSelect}
                  className="pixel-btn-secondary w-full rounded-sm px-6 py-2.5 text-xs tracking-wider cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ffd166]"
                >
                  LEVEL SELECT
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {!isOnline && hud.phase === 'PLAYING' && (
        <div className="pointer-events-none fixed left-3 top-3 z-40 flex items-center gap-1.5 rounded-sm bg-[#261d12]/90 border border-[#ffd166]/60 px-2.5 py-1 text-[9px] text-[#ffd166] sm:left-4 sm:top-4">
          <WifiOff className="h-3 w-3" />
          <span>Offline</span>
        </div>
      )}
    </div>
  );
}
